/** The 3D for every page. Each page downloads only the scenes it shows. Built by ../build-stage.sh into assets/js/stage/. */
import { open } from "./core.js";
const part = (load, name = "default") => () => load().then((m) => m[name]);
open({
  show: part(() => import("./show.js")),
  street: part(() => import("./street.js")),
  trades: part(() => import("./trades.js")),
  make: part(() => import("./make.js")),
  desk: part(() => import("./desk.js")),
  place: part(() => import("./place.js")),
  table: part(() => import("./table.js"))
}, "show");
