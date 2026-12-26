import { createLettering, type Lettering } from "./footer-lettering";
import { WRITING } from "./logo-strokes";

/*
 * The footer's lights. A slanted band of light sweeps over a field of dots;
 * where it meets KOMIKOMI, light writes the word in the logo's brush letters
 * (footer-lettering.ts), and a later sweep puts it out again. The dots near the
 * mouse light up, too.
 *
 * Drawn on a canvas behind the footer's content: `stage` is the empty box that
 * the word fills. It only runs while the footer is on screen. With "reduce
 * motion" there is one still picture with the word lit.
 */
const PITCH = 9.6; // px from dot to dot
const FPS = 30;
const CALM_FPS = 15; // while the band and the mouse are away
const SLANT = 0.35; // the band leans: a dot's place on its way is x + SLANT · y
const FRONT = 46; // px, the band's short bright front …
const TAIL = 170; // … and its long soft tail
const HOLD = 6.5; // seconds the word stays lit
const PAUSE = 0.7; // seconds until it is written again
const REACH = 130; // px around the mouse
const LEVELS = 20; // steps of brightness
const PIXELS = 4.5e6; // the canvas has no more, also on very large sharp screens

type Dot = {
  x: number;
  y: number;
  /** Its place on the band's way. */
  way: number;
  /** Less light behind the footer's text. */
  strength: number;
  phase: number;
  /** How fast it glints now and then; 0 for most dots. */
  glint: number;
};

/** `logo`: the address of the logo in white (assets/images/logo-white.webp). */
export function startFooterLights(
  canvas: HTMLCanvasElement,
  footer: HTMLElement,
  stage: HTMLElement,
  logo: string,
): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const field = document.createElement("canvas"); // the unlit dots
  const image = new Image();
  let lettering: Lettering | undefined; // once the image is there

  let [width, height, ratio] = [0, 0, 1];
  let dots: Dot[] = [];
  let word = { left: 0, top: 0, width: 0, height: 0 };
  let [way, speed] = [1, 1];
  let [clock, last, frame] = [0, 0, 0];
  let onScreen = false;
  let begun = false; // once the word is there and has come into view
  let inView = false;
  let calm = false;
  const mouse = { x: 0, y: 0, toX: 0, toY: 0, light: 0, toLight: 0 };

  /** Where the footer's words and thin rules are, seen from the canvas. */
  function quietPlaces(box: DOMRect) {
    const boxes: { left: number; top: number; right: number; bottom: number }[] = [];
    const add = (rects: Iterable<DOMRect>) => {
      for (const rect of rects) {
        boxes.push({
          left: rect.left - box.left - 5,
          top: rect.top - box.top - 3,
          right: rect.right - box.left + 5,
          bottom: rect.bottom - box.top + 3,
        });
      }
    };
    const texts = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (texts.nextNode()) {
      range.selectNodeContents(texts.currentNode);
      add(range.getClientRects());
    }
    footer.querySelectorAll("img").forEach((image) => add([image.getBoundingClientRect()]));
    footer.querySelectorAll("div, nav").forEach((element) => {
      const { borderTopWidth, borderLeftWidth } = getComputedStyle(element);
      const { left, top, width: w, height: h } = element.getBoundingClientRect();
      if (parseFloat(borderTopWidth) > 0) add([new DOMRect(left, top, w, 1)]);
      if (parseFloat(borderLeftWidth) > 0) add([new DOMRect(left, top, 1, h)]);
    });
    return boxes;
  }

  function measure() {
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(PIXELS / (width * height || 1)));
    for (const each of [canvas, field]) {
      each.width = Math.round(width * ratio);
      each.height = Math.round(height * ratio);
    }
    const box = canvas.getBoundingClientRect();
    const place = stage.getBoundingClientRect();
    word = { left: place.left - box.left, top: place.top - box.top, width: place.width, height: place.height };
    lettering?.fit(word.width, ratio);
    way = width + SLANT * height;
    speed = Math.max(300, width * 0.42);

    // Even rows, the same to the left and to the right. None behind the letters.
    const [fromX, fromY] = [(width / 2) % PITCH, PITCH / 2];
    const texts = quietPlaces(box);
    dots = [];
    for (let y = fromY; y < height; y += PITCH) {
      const near = texts.filter((text) => y > text.top && y < text.bottom);
      for (let x = fromX; x < width; x += PITCH) {
        if (lettering?.covers(x - word.left, y - word.top)) continue;
        const behindText = near.some((text) => x > text.left && x < text.right);
        dots.push({
          x,
          y,
          way: x + SLANT * y,
          strength: behindText ? 0.15 : 1,
          phase: Math.random() * Math.PI * 2,
          glint: Math.random() < 0.03 ? 0.5 + Math.random() : 0,
        });
      }
    }
    const pen = field.getContext("2d")!;
    pen.scale(ratio, ratio);
    pen.fillStyle = "rgb(255 255 255 / 0.55)";
    pen.beginPath();
    for (const dot of dots) if (dot.strength === 1) circle(pen, dot.x, dot.y, 1);
    pen.fill();
  }

  const circle = (path: CanvasPath, x: number, y: number, radius: number) => {
    path.moveTo(x + radius, y);
    path.arc(x, y, radius, 0, Math.PI * 2);
  };

  /** `seconds` since the last picture; null for the still one. */
  function draw(seconds: number | null) {
    if (!dots.length) return;
    const pen = context!;
    if (begun) clock += seconds ?? 0;

    // Where the band is, and whether the word is written or put out. The brush
    // touches down when the band's front is at the word.
    const sweep = (way + 3 * FRONT + 3 * TAIL) / speed;
    const touch = (word.left + SLANT * (word.top + word.height / 2) + 3 * FRONT) / speed;
    const first = Math.max(sweep, touch + WRITING) + HOLD;
    const time = clock % (first + sweep + PAUSE);
    const writes = time < first;
    const band = speed * Math.min(sweep, writes ? time : time - first) - 3 * FRONT;

    if (seconds !== null) {
      const follow = 1 - Math.exp(-seconds * 12);
      mouse.x += (mouse.toX - mouse.x) * follow;
      mouse.y += (mouse.toY - mouse.y) * follow;
      mouse.light += (mouse.toLight - mouse.light) * (1 - Math.exp(-seconds * 6));
    }

    calm = band > way + 2.4 * TAIL && (!writes || time > touch + WRITING) && mouse.light < 0.01 && !mouse.toLight;

    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "copy"; // instead of clearing first
    pen.drawImage(field, 0, 0);
    pen.globalCompositeOperation = "source-over";

    pen.scale(ratio, ratio);
    pen.fillStyle = "#fff";

    // The band's haze.
    if (seconds !== null && band < way + 2 * TAIL) {
      const back = (band - 2 * TAIL) / (1 + SLANT * SLANT);
      const ahead = (band + 2 * FRONT) / (1 + SLANT * SLANT);
      const haze = pen.createLinearGradient(back, back * SLANT, ahead, ahead * SLANT);
      haze.addColorStop(0, "rgb(255 255 255 / 0)");
      haze.addColorStop(0.72, "rgb(255 255 255 / 0.34)");
      haze.addColorStop(1, "rgb(255 255 255 / 0)");
      pen.globalAlpha = 1;
      pen.fillStyle = haze;
      pen.fillRect(0, 0, width, height);
      pen.fillStyle = "#fff";
    }

    // The dots, sorted by brightness: one path for each step.
    const paths: (Path2D | undefined)[] = [];
    for (const dot of dots) {
      let light = 0;
      if (seconds !== null) {
        const ahead = dot.way - band;
        const size = ahead >= 0 ? FRONT : TAIL;
        if (Math.abs(ahead) < 2.4 * size) light = 0.78 * Math.exp(-(ahead * ahead) / (size * size));
        if (dot.glint) light = Math.max(light, 0.6 * Math.max(0, Math.sin(clock * dot.glint + dot.phase)) ** 10);
        if (mouse.light > 0.01) {
          const [x, y] = [dot.x - mouse.x, dot.y - mouse.y];
          const far = (x * x + y * y) / (REACH * REACH);
          if (far < 1) light = Math.max(light, 0.85 * mouse.light * (1 - far) ** 2);
        }
      }
      light *= dot.strength;
      const level = Math.round(light * LEVELS);
      if (level) circle((paths[level] ??= new Path2D()), dot.x, dot.y, 1 + 1.2 * light);
    }
    paths.forEach((path, level) => {
      if (!path) return;
      pen.globalAlpha = level / LEVELS;
      pen.fill(path);
    });

    if (!lettering) return;
    if (seconds === null) lettering.show({ written: WRITING });
    else if (writes) lettering.show({ written: time - touch });
    else lettering.show({ band: band - word.left - SLANT * word.top, slant: SLANT, edge: 110 });
    lettering.draw(pen, word.left, word.top);
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (last && now - last < 1000 / (calm ? CALM_FPS : FPS) - 2) return;
    draw(last ? Math.min(0.1, (now - last) / 1000) : 0);
    last = now;
  };

  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (still.matches) draw(null);
    else if (onScreen) frame = requestAnimationFrame(tick);
  };

  const refit = () => {
    if (!canvas.offsetWidth || !stage.offsetWidth) return; // hidden: forced colours, paper
    measure();
    draw(still.matches ? null : 0);
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    mouse.toX = event.clientX - box.left;
    mouse.toY = event.clientY - box.top;
    if (mouse.light < 0.02) [mouse.x, mouse.y] = [mouse.toX, mouse.toY];
    mouse.toLight = 1;
  };
  const leave = () => {
    mouse.toLight = 0;
  };

  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (target === stage) inView = isIntersecting;
      else onScreen = isIntersecting;
    }
    if (onScreen && !image.src) image.src = logo;
    begun ||= inView && !!lettering;
    run();
  });
  // Its first call comes at once, later ones when the footer or the word change their size (window, fonts).
  const sized = new ResizeObserver(refit);
  seen.observe(canvas);
  seen.observe(stage);
  sized.observe(canvas);
  sized.observe(stage);
  let stopped = false;
  image.onload = () => {
    if (stopped) return;
    lettering = createLettering(image);
    begun ||= inView;
    refit();
  };
  void document.fonts.ready.then(() => {
    if (!stopped) refit(); // the words stand elsewhere in the web font
  });
  footer.addEventListener("pointermove", move, { passive: true });
  footer.addEventListener("pointerleave", leave);
  still.addEventListener("change", run);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    seen.disconnect();
    sized.disconnect();
    footer.removeEventListener("pointermove", move);
    footer.removeEventListener("pointerleave", leave);
    still.removeEventListener("change", run);
  };
}
