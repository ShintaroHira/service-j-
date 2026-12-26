/*
 * The footer's board of lights. A slanted band of light sweeps over a field of
 * dots; it writes KOMIKOMI in lights as it passes, and a later sweep puts them
 * out again. The dots near the mouse light up, too.
 *
 * Drawn on a canvas behind the footer's content: `stage` is the empty box that
 * the word fills. It only runs while the footer is on screen. With "reduce
 * motion" there is one still picture with the word lit.
 */

/*
 * The word, measured in dots, so that every stem is a whole number of them.
 * SiteFooter.module.css gives the stage the same proportions.
 */
type Design = { height: number; stem: number; space: number; K: number; O: number; M: number; I: number };

const WORD = ["K", "O", "M", "I", "K", "O", "M", "I"] as const;
const LARGE: Design = { height: 16, stem: 3, space: 3, K: 13, O: 16, M: 17, I: 3 }; // 119 dots wide
const SMALL: Design = { height: 10, stem: 2, space: 2, K: 8, O: 10, M: 11, I: 2 }; // 76 dots wide

const widthOf = (design: Design) =>
  WORD.reduce((sum, letter) => sum + design[letter], 0) + design.space * (WORD.length - 1);

/** The distance to the line from (ax, ay) to (bx, by). */
function toLine(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const [px, py, qx, qy] = [x - ax, y - ay, bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, (px * qx + py * qy) / (qx * qx + qy * qy)));
  return Math.hypot(px - qx * t, py - qy * t);
}

/** The distance from (x, y) to a letter's outline, negative inside. */
function outline(letter: (typeof WORD)[number], design: Design, x: number, y: number) {
  const { height, stem } = design;
  const width = design[letter];
  const half = stem / 2;
  const upright = (left: number) => Math.max(left - x, x - left - stem);
  let distance: number;
  if (letter === "I") distance = upright(0);
  else if (letter === "O") distance = Math.abs(Math.hypot(x - width / 2, y - height / 2) - height / 2 + half) - half;
  else if (letter === "K") {
    const upper = toLine(x, y, half, height * 0.64, width - half * 1.1, -height * 0.06);
    const lower = toLine(x, y, width * 0.36, height * 0.42, width - half * 0.9, height * 1.06);
    distance = Math.min(upright(0), upper - half, lower - half);
  } else {
    const valley = Math.min(
      toLine(x, y, half, -height * 0.04, width / 2, height * 0.79),
      toLine(x, y, width - half, -height * 0.04, width / 2, height * 0.79),
    );
    distance = Math.min(upright(0), upright(width - stem), valley - half * 0.94);
  }
  return Math.max(distance, -y, y - height);
}

/** How much of the dot at (x, y) the word covers: 0 to 1. */
function coverage(design: Design, x: number, y: number) {
  let left = 0;
  for (const letter of WORD) {
    if (x < left) return 0;
    if (x < left + design[letter]) {
      const share = 0.5 - outline(letter, design, x - left, y);
      return share > 0.2 ? Math.min(1, share) : 0;
    }
    left += design[letter] + design.space;
  }
  return 0;
}

const FPS = 30;
const CALM_FPS = 15; // while the band and the mouse are away
const SLANT = 0.35; // the band leans: a dot's place on its way is x + SLANT · y
const FRONT = 46; // px, the band's short bright front …
const TAIL = 170; // … and its long soft tail
const HOLD = 6.5; // seconds the word stays lit
const PAUSE = 0.7; // seconds until it is written again
const REACH = 130; // px around the mouse
const LEVELS = 20; // steps of brightness

/** 0 to 1, slow at both ends. */
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

type Dot = {
  x: number;
  y: number;
  /** Its place on the band's way. */
  way: number;
  /** How large it is in the word; 0 outside. */
  word: number;
  /** Less light behind the footer's text. */
  strength: number;
  phase: number;
  /** How fast it glints now and then; 0 for most dots. */
  glint: number;
};

export function startFooterLights(canvas: HTMLCanvasElement, footer: HTMLElement, stage: HTMLElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const field = document.createElement("canvas"); // the unlit dots
  const glow = document.createElement("canvas"); // the light around the word

  let [width, height, ratio, pitch] = [0, 0, 1, 10];
  let dots: Dot[] = [];
  let word = { left: 0, top: 0, width: 0, height: 0 };
  let [way, speed] = [1, 1];
  let [clock, last, frame] = [0, 0, 0];
  let onScreen = false;
  let begun = false; // once the word has come into view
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
    ratio = Math.min(width > 900 ? 1.5 : 2, window.devicePixelRatio || 1);
    for (const each of [canvas, field, glow]) {
      each.width = Math.round(width * ratio);
      each.height = Math.round(height * ratio);
    }
    const box = canvas.getBoundingClientRect();
    const place = stage.getBoundingClientRect();
    const design = place.width < 550 ? SMALL : LARGE;
    pitch = place.width / widthOf(design);
    const tall = design.height * pitch;
    word = {
      left: place.left - box.left,
      top: place.top - box.top + (place.height - tall) / 2,
      width: place.width,
      height: tall,
    };
    way = width + SLANT * height;
    speed = Math.max(300, width * 0.42);

    // The dots stand in rows that begin exactly at the word's edges.
    const fromX = (word.left + pitch / 2) % pitch;
    const fromY = (word.top + pitch / 2) % pitch;
    const firstColumn = Math.round((word.left + pitch / 2 - fromX) / pitch);
    // Small dots are close together: outside the word every second one is enough.
    const every = pitch < 7.5 ? 2 : 1;
    const texts = quietPlaces(box);
    dots = [];
    for (let row = 0, y = fromY; y < height; row++, y = fromY + row * pitch) {
      const near = texts.filter((text) => y > text.top && y < text.bottom);
      const inWord = y > word.top - pitch && y < word.top + word.height + pitch;
      for (let column = 0, x = fromX; x < width; column++, x = fromX + column * pitch) {
        const share = inWord ? coverage(design, (x - word.left) / pitch, (y - word.top) / pitch) : 0;
        if (!share && (row % every || (column - firstColumn) % every)) continue;
        const behindText = near.some((text) => x > text.left && x < text.right);
        dots.push({
          x,
          y,
          way: x + SLANT * y,
          word: Math.sqrt(share),
          strength: behindText ? 0.15 : 1,
          phase: Math.random() * Math.PI * 2,
          glint: Math.random() < 0.03 ? 0.5 + Math.random() : 0,
        });
      }
    }
    drawField();
    drawGlow();
  }

  const circle = (path: CanvasPath, x: number, y: number, radius: number) => {
    path.moveTo(x + radius, y);
    path.arc(x, y, radius, 0, Math.PI * 2);
  };

  function drawField() {
    const pen = field.getContext("2d")!;
    pen.scale(ratio, ratio);
    pen.fillStyle = "rgb(255 255 255 / 0.55)";
    pen.beginPath();
    for (const dot of dots) if (!dot.word && dot.strength === 1) circle(pen, dot.x, dot.y, Math.min(1, pitch * 0.11));
    pen.fill();
    pen.fillStyle = "rgb(255 255 255 / 0.3)";
    pen.beginPath();
    for (const dot of dots) if (dot.word) circle(pen, dot.x, dot.y, pitch * 0.3 * dot.word);
    pen.fill();
  }

  /** The word as a soft light: only the shadow of its dots, which are drawn outside the canvas. */
  function drawGlow() {
    const pen = glow.getContext("2d")!;
    pen.shadowColor = "rgb(255 255 255 / 0.62)";
    pen.shadowBlur = pitch * 2.1 * ratio;
    pen.shadowOffsetX = glow.width;
    pen.scale(ratio, ratio);
    pen.beginPath();
    for (const dot of dots) {
      if (dot.word > 0.6) pen.rect(dot.x - pitch / 2 - glow.width / ratio, dot.y - pitch / 2, pitch, pitch);
    }
    pen.fill();
  }

  /** `seconds` since the last picture; null for the still one. */
  function draw(seconds: number | null) {
    if (!dots.length) return;
    const pen = context!;
    if (begun) clock += seconds ?? 0;

    // Where the band is, and whether it writes the word or puts it out.
    const sweep = (way + 3 * FRONT + 3 * TAIL) / speed;
    const time = clock % (2 * sweep + HOLD + PAUSE);
    const writes = time < sweep + HOLD;
    const band = speed * Math.min(sweep, writes ? time : time - sweep - HOLD) - 3 * FRONT;
    /** How far the light at this place is on, 0 to 1. */
    const lit = (place: number) => {
      if (seconds === null) return 1;
      return writes ? ease((band - place) / 90) : 1 - ease((band - place) / 110);
    };

    if (seconds !== null) {
      const follow = 1 - Math.exp(-seconds * 12);
      mouse.x += (mouse.toX - mouse.x) * follow;
      mouse.y += (mouse.toY - mouse.y) * follow;
      mouse.light += (mouse.toLight - mouse.light) * (1 - Math.exp(-seconds * 6));
    }

    calm = band > way + 2.4 * TAIL && mouse.light < 0.01 && !mouse.toLight;

    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "copy"; // instead of clearing first
    pen.drawImage(field, 0, 0);
    pen.globalCompositeOperation = "source-over";

    // The word's glow comes and goes with its dots, strip by strip.
    const margin = pitch * 3;
    const middle = SLANT * (word.top + word.height / 2);
    const top = (word.top - margin) * ratio;
    const tall = Math.min((word.height + 2 * margin) * ratio, glow.height - top);
    const strip = Math.max(1, Math.round(pitch * ratio));
    const [first, end] = [Math.max(0, Math.floor((word.left - margin) * ratio)), (word.left + word.width + margin) * ratio];
    for (let from = first; from < end; ) {
      const on = lit((from + strip / 2) / ratio + middle);
      let to = from + strip;
      while (to < end && lit((to + strip / 2) / ratio + middle) === on) to += strip;
      to = Math.min(to, glow.width);
      if (to <= from) break;
      if (on > 0) {
        pen.globalAlpha = on;
        pen.drawImage(glow, from, top, to - from, tall, from, top, to - from, tall);
      }
      from = to;
    }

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
      let radius: number;
      if (dot.word) {
        const on = lit(dot.way);
        radius = pitch * (0.3 + 0.08 * on + 0.11 * light) * dot.word;
        light = Math.max(light, on * (0.92 + 0.08 * Math.sin(clock * 1.6 + dot.phase)));
      } else {
        light *= dot.strength;
        radius = pitch * (0.1 + 0.12 * light);
      }
      const level = Math.round(light * LEVELS);
      if (level) circle((paths[level] ??= new Path2D()), dot.x, dot.y, radius);
    }
    paths.forEach((path, level) => {
      if (!path) return;
      pen.globalAlpha = level / LEVELS;
      pen.fill(path);
    });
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
      if (target === stage) begun ||= isIntersecting;
      else onScreen = isIntersecting;
    }
    run();
  });
  // Its first call comes at once, later ones when the footer or the word change their size (window, fonts).
  const sized = new ResizeObserver(refit);
  seen.observe(canvas);
  seen.observe(stage);
  sized.observe(canvas);
  sized.observe(stage);
  let stopped = false;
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
