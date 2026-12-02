import { S } from "./state.js";
import { frame } from "./ui/board.js";
import "./ui/drag.js";
import { goLevel } from "./ui/level.js";

if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
goLevel(S.li);
requestAnimationFrame(frame);
