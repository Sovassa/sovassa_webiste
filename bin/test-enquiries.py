#!/usr/bin/env python3
"""Checks that no enquiry gets lost. Needs the local site: SOVASSA_THEME=sovassa-next docker compose up -d
Run: python3 bin/test-enquiries.py   It only talks to localhost, sends no real email, and deletes what it creates."""
import json, re, subprocess, sys, urllib.error, urllib.parse, urllib.request, uuid

SITE = "http://localhost:8090"
RUN = uuid.uuid4().hex[:8]
MAILER = "/var/www/html/wp-content/mu-plugins/sovassa-test-mail.php"
FAKE_MAILER = r"""<?php
// Test only: records mail instead of sending it. Removed when the test ends.
add_filter('pre_wp_mail', function ($null, $mail) {
	global $wpdb;
	$log = get_option('sovassa_test_mail', array()); $log[] = $mail; update_option('sovassa_test_mail', $log, false);
	if (get_option('sovassa_test_mail_fail')) { do_action('wp_mail_failed', new WP_Error('wp_mail_failed', 'SMTP connect() failed.')); return false; }
	return true;
}, 10, 2);
"""
results = []


def box(args, stdin=""):
    return subprocess.run(["docker", "compose", "exec", "-T", "wordpress", *args], input=stdin, capture_output=True, text=True, check=True).stdout


def php(code):
    out = box(["php"], "<?php $_SERVER['HTTP_HOST']='localhost:8090'; require '/var/www/html/wp-load.php';" + code)
    return json.loads(out[out.index("@@") + 2:])


def saved(mark):
    return php("$r=array(); foreach (get_posts(array('post_type'=>'sovassa_enquiry','post_status'=>'any','numberposts'=>-1,'s'=>'%s')) as $p) "
               "{ $m=array(); foreach (get_post_meta($p->ID) as $k=>$v) $m[$k]=$v[0]; $r[]=array('id'=>$p->ID,'title'=>$p->post_title,'text'=>$p->post_content,'meta'=>$m); } echo '@@'.json_encode($r);" % mark)


def mails(fail=False):
    """Mail recorded since the last call; also sets whether the next mails fail."""
    return php("$l=get_option('sovassa_test_mail',array()); delete_option('sovassa_test_mail'); update_option('sovassa_test_mail_fail',%d); echo '@@'.json_encode($l);" % int(fail))


class Stay(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None


def send(ip=None, headers=None, **fields):
    data = {"action": "sovassa_enquiry", "enquiry_type": "contact", "name": "Test Person", "email": f"{uuid.uuid4().hex[:10]}@example.org",
            "message": f"mark{RUN}", "consent": "1", "sovassa_company_website": ""}
    data.update(fields)
    head = {"Origin": SITE, "Referer": SITE + "/contact/", "X-Forwarded-For": ip or "10.9." + ".".join(str(b) for b in uuid.uuid4().bytes[:2])}
    head.update(headers or {})
    req = urllib.request.Request(SITE + "/wp-admin/admin-post.php", urllib.parse.urlencode(data, doseq=True).encode(), {k: v for k, v in head.items() if v is not None})
    try:
        return urllib.request.build_opener(Stay).open(req).headers.get("Location", "")
    except urllib.error.HTTPError as e:
        return e.headers.get("Location", "") or str(e.code)


def check(name, ok, note=""):
    results.append(ok)
    print(("PASS  " if ok else "FAIL  ") + name + ("" if ok else f"   {note}"))


def main():
    mails()
    for kind, extra in {"contact": {}, "quote": {"objective": "Build an app"}, "application": {"service": "Design"}, "newsletter": {"name": ""}, "audit": {}}.items():
        mark = f"{kind}{RUN}"
        to = send(enquiry_type=kind, message=mark, sovassa_enquiry_nonce="0123456789", **extra)
        check(f"{kind}: saved although the page's code has expired", len(saved(mark)) == 1 and f"sent={kind}" in to, to)
    mails()

    mark = f"call{RUN}"
    send(enquiry_type="audit", message=mark, service="15-minute Google Meet call", call_date="2027-07-15", call_time="16:30", call_zone="America/New_York")
    text = saved(mark)[0]["text"]
    check("call: time shown for the visitor and for India", "4:30 PM (America/New_York)" in text and "Friday 16 July, 2:00 AM in India" in text, text)
    check("call: Google Calendar invite is ready to send", "dates=20270715T203000Z%2F20270715T204500Z" in text and "add=" in text, text)
    check("call: the invite link reaches the inbox", any("calendar.google.com/calendar/render" in m["message"] for m in mails()))
    mark = f"nozone{RUN}"
    send(enquiry_type="audit", message=mark, call_date="2027-07-15", call_time="16:30")
    check("call: without script the time is kept and flagged", "time zone not known" in saved(mark)[0]["text"])
    mark = f"badcall{RUN}"
    send(enquiry_type="audit", message=mark, call_date="2027-02-31", call_time="99:99", call_zone="Moon/Base")
    check("call: a broken date still saves the enquiry", len(saved(mark)) == 1 and "calendar.google" not in saved(mark)[0]["text"])
    mails()

    def ask(site, ip="10.7." + ".".join(str(b) for b in uuid.uuid4().bytes[:2]), origin=SITE):
        req = urllib.request.Request(SITE + "/wp-admin/admin-post.php", urllib.parse.urlencode({"action": "sovassa_check", "address": site}).encode(), {"Origin": origin, "X-Forwarded-For": ip})
        try:
            return urllib.request.build_opener(Stay).open(req).headers.get("Location", "")
        except urllib.error.HTTPError as e:
            return e.headers.get("Location", "")
    key = re.search(r"result=([a-f0-9]{32})", ask("example.com"))
    mark = f"check{RUN}"
    send(enquiry_type="audit", message=mark, website="https://example.com/", service="Website check", sovassa_check=key.group(1) if key else "")
    check("website check: the findings reach the inbox", any(mark in m["message"] and "Website check of https://example.com/" in m["message"] and "- To fix:" in m["message"] for m in mails()))
    mark = f"oldcheck{RUN}"
    send(enquiry_type="audit", message=mark, sovassa_check="f" * 32)
    check("website check: an old result still saves the enquiry", len(saved(mark)) == 1)
    check("website check: another website cannot use it", "check_error=invalid" in ask("example.com", origin="https://evil.example"))
    check("website check: private addresses are refused", all("check_error=address" in ask(s) for s in ("localhost", "127.0.0.1", "http://wordpress/", "localtest.me")))
    many = [ask(f"no-such-{RUN}-{i}.com", ip="10.7.7." + str(int(RUN[:2], 16))) for i in range(11)]
    check("website check: ten an hour for each visitor", "check_error=address" in many[9] and "check_error=many" in many[10], many[-2:])
    mails()

    m = f"ok{RUN}"; send(message=m, email="client@example.org"); box_ = mails(); row = saved(m)
    check("alert goes to the company", any("sovassa.com" in str(x["to"]) and m in x["message"] for x in box_), box_)
    reply = [x for x in box_ if "client@example.org" in str(x["to"])]
    check("visitor gets one automatic reply", len(reply) == 1, box_)
    check("automatic reply repeats nothing the visitor typed", bool(reply) and m not in reply[0]["message"] and "Test Person" not in reply[0]["message"] + reply[0]["subject"])
    check("enquiry says the alert was sent", bool(row) and row[0]["meta"].get("_sovassa_alert") == "sent", row)
    send(message=m + "b", email="client@example.org")
    check("same address is not mailed twice in a day", not [x for x in mails(fail=True) if "client@example.org" in str(x["to"])])

    m = f"down{RUN}"; to = send(message=m); row = saved(m); mails()
    check("email down: still saved, visitor still thanked", len(row) == 1 and "sent=contact" in to, to)
    check("email down: failure and reason recorded", bool(row) and row[0]["meta"].get("_sovassa_alert") == "failed" and "SMTP" in row[0]["meta"].get("_sovassa_alert_error", ""), row)

    m = f"trap{RUN}"; send(message=m, sovassa_company_website="https://x.example"); row = saved(m)
    check("hidden field filled: kept and flagged, no mail", len(row) == 1 and row[0]["meta"].get("_sovassa_suspect") == "trap" and not mails(), row)
    m = f"fast{RUN}"; send(message=m, sovassa_seconds="1"); row = saved(m)
    check("sent within 3 seconds: kept and flagged, no mail", len(row) == 1 and row[0]["meta"].get("_sovassa_suspect") == "fast" and not mails(), row)
    m = f"flood{RUN}"
    for _ in range(7):
        send(ip="10.8.8.8", message=m)
    flags = [r["meta"].get("_sovassa_suspect") for r in saved(m)]
    check("repeated sends: all kept, only the first five trusted", len(flags) == 7 and flags.count("many") == 2, flags)
    mails()

    m = f"other{RUN}"; to = send(message=m, headers={"Origin": "https://evil.example", "Referer": "https://evil.example/"})
    check("another website cannot post here", not saved(m) and "form_error" in to and "evil" not in to, to)
    m = f"quiet{RUN}"; send(message=m, headers={"Origin": None, "Referer": None})
    check("browser that hides where it came from is accepted", len(saved(m)) == 1)
    m = f"from{RUN}"; send(message=m, sovassa_campaign="utm_source=google&utm_campaign=apps", headers={"Referer": SITE + "/seo/"}); row = saved(m)
    check("page and campaign recorded", bool(row) and row[0]["meta"].get("_sovassa_page") == "/seo/" and "utm_campaign=apps" in row[0]["meta"].get("_sovassa_campaign", ""), row)
    if php("echo '@@'.json_encode(!!sovassa_season());"):
        m = f"offer{RUN}"; mails(); send(message=m, sovassa_offer="new-year-2027"); row = saved(m); mail = mails()
        check("offer: named in the saved enquiry and the email", bool(row) and "Offer asked for: New Year 2027" in row[0]["text"] and any("Offer asked for: New Year 2027" in x["message"] for x in mail), row)
        m = f"fake{RUN}"; send(message=m, sovassa_offer="99-percent-off"); row = saved(m)
        check("offer: made-up offers are ignored", bool(row) and "Offer" not in row[0]["text"] and "99-percent" not in row[0]["text"], row)
    m = f"slash{RUN}"; send(message=m + r" C:\new \"quoted\" <b>x</b>"); row = saved(m)
    check("backslashes and quotes survive", bool(row) and r'C:\new' in row[0]["text"], row)
    for field, code in (("email", "email"), ("name", "name"), ("message", "message"), ("consent", "consent")):
        to = send(**{field: ""})
        check(f"missing {field} is explained", f"form_error={code}" in to, to)

    for path in ("/", "/contact/", "/get-a-quote/", "/careers/", "/insights/"):
        page = urllib.request.urlopen(SITE + path).read().decode()
        boxes = re.findall(r'<input[^>]*name="consent"[^>]*>', page)
        check(f"{path}: consent starts unticked, no expiring code", bool(boxes) and not any("checked" in b for b in boxes) and "sovassa_enquiry_nonce" not in page)


box(["mkdir", "-p", "/var/www/html/wp-content/mu-plugins"])
box(["sh", "-c", f"cat > {MAILER}"], FAKE_MAILER)
try:
    main()
finally:
    php("foreach (get_posts(array('post_type'=>'sovassa_enquiry','post_status'=>'any','numberposts'=>-1,'s'=>'%s')) as $p) wp_delete_post($p->ID,true); "
        "delete_option('sovassa_test_mail'); delete_option('sovassa_test_mail_fail'); global $wpdb; "
        "$wpdb->query(\"DELETE FROM $wpdb->options WHERE option_name LIKE '%%transient%%sovassa_enq%%'\"); echo '@@1';" % RUN)
    box(["rm", "-f", MAILER])
print(f"\n{sum(results)} of {len(results)} passed")
sys.exit(0 if all(results) else 1)
