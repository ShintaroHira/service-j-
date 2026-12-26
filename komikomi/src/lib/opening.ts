/*
 * The opening's state, on <html data-opening>:
 *
 *   full, short   the page has come in under the closed stage (set before the
 *                 first paint by OPENING_SCRIPT); `short` from the second time
 *                 of a visit
 *   playing       the script runs (components/home/Opening.tsx)
 *   open          the stage is opening, the page makes its entrance
 *   (none)        no opening, or it is over
 *
 * Whatever should begin with the page's entrance waits with `onOpened`.
 */
const EVENT = "komikomi:opened";
const SEEN = "komikomi:opening";
/** The page does not wait longer for the script than this (ms). */
const PATIENCE = 5000;

/*
 * Only when the home page itself is loaded: not on the way back to it, not with
 * "reduce motion", high contrast or data saving. Until the script runs, this one
 * ends the opening: at a click, a key or scrolling, or when it takes too long.
 */
export const OPENING_SCRIPT = `(function(d,w){
if(location.pathname!=="/")return;
var n=performance.getEntriesByType("navigation")[0],c=navigator.connection,s,e=["click","keydown","wheel","touchmove"];
if(n&&n.type==="back_forward"||c&&c.saveData||matchMedia("(prefers-reduced-motion:reduce),(forced-colors:active)").matches)return;
try{s=sessionStorage.getItem("${SEEN}");sessionStorage.setItem("${SEEN}","1")}catch(x){}
d.dataset.opening=s?"short":"full";
function end(){
e.forEach(function(t){w.removeEventListener(t,end)});
if(/full|short/.test(d.dataset.opening)){d.removeAttribute("data-opening");document.dispatchEvent(new Event("${EVENT}"))}
}
e.forEach(function(t){w.addEventListener(t,end,{passive:true})});
setTimeout(end,${PATIENCE})
})(document.documentElement,window)`.replaceAll("\n", "");

export type OpeningState = "full" | "short" | "playing" | "open";

export const openingState = () => document.documentElement.dataset.opening as OpeningState | undefined;

export function setOpeningState(state: "playing" | "open" | undefined) {
  if (state) document.documentElement.dataset.opening = state;
  else delete document.documentElement.dataset.opening;
  if (state !== "playing") document.dispatchEvent(new Event(EVENT));
}

/** Whether the closed stage covers the page. */
export const isCovered = () => ![undefined, "open"].includes(openingState());

/** Calls back `after` ms from when the stage opens, or at once when there is none; returns a cleanup function. */
export function onOpened(callback: () => void, after = 0): () => void {
  if (!isCovered()) {
    callback();
    return () => {};
  }
  let timer: number | undefined;
  const opened = () => {
    timer = window.setTimeout(callback, after);
  };
  document.addEventListener(EVENT, opened, { once: true });
  return () => {
    document.removeEventListener(EVENT, opened);
    clearTimeout(timer);
  };
}
