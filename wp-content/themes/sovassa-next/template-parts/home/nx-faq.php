<?php
/**
 * FAQ. The same items feed the FAQPage structured data in the parent inc/seo.php, so the wording stays there.
 *
 * @package SovassaNext
 *
 * @var array<string, mixed> $args
 */

?>
<section class="nx-asks nx-asks--page" id="faq" aria-labelledby="nx-faq-title">
	<div class="nx-wrap nx-asks__grid">
		<div class="nx-asks__side">
			<div>
				<h2 id="nx-faq-title"><?php echo esc_html($args['copy']['title']); ?></h2>
				<p class="nx-asks__text"><?php echo esc_html($args['copy']['text']); ?></p>
				<div class="nx-actions">
					<a class="btn nx-btn" href="<?php echo esc_url(sovassa_whatsapp_url()); ?>" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
					<a class="nx-link" href="<?php echo esc_url(home_url('/contact/')); ?>">Send a message</a>
				</div>
			</div>
		</div>
		<div class="nx-asks__list">
			<?php foreach ($args['page']['faq'] as $i => $item) : ?>
				<details name="nx-faq"<?php echo 0 === $i ? ' open' : ''; ?>>
					<summary><?php echo esc_html($item['q']); ?></summary>
					<p><?php echo esc_html($item['a']); ?></p>
				</details>
			<?php endforeach; ?>
		</div>
	</div>
</section>
