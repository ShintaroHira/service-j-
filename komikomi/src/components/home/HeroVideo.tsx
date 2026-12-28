"use client";

import { getImageProps, type StaticImageData } from "next/image";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { isCovered, onOpened } from "@/lib/opening";
import styles from "./HeroVideo.module.css";

/** The files of one film, the browser takes the first it can play; and its first frame. */
export type HeroFilm = { sources: readonly { src: string; type: string }[]; poster: StaticImageData };
type HeroFilms = Record<"wide" | "phone", HeroFilm>;

/**
 * Where the upright film for phones is shown: wherever the phone layout is (up to
 * 767px), except on a phone lying on its side, which is too low for it: the copy
 * would cover the faces. Hero.module.css and HeroVideo.module.css lay it out
 * under the same condition.
 */
const PHONE_FILM = "(max-width: 540px), (max-width: 767px) and (min-height: 520px)";
/** Everywhere else. */
const WIDE_FILM = "(min-width: 768px), (min-width: 541px) and (max-height: 519.98px)";
const onFilmChange = (callback: () => void) => {
  const query = window.matchMedia(PHONE_FILM);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const getFilm = () => (window.matchMedia(PHONE_FILM).matches ? "phone" : "wide");

/*
 * The hero's background video.
 *
 * Two films
 * - The browser only gets the film for its screen, and the same goes for the
 *   first frame. The film is chosen here, not with <source media>, which older
 *   browsers ignore in a <video>.
 * - When a phone is turned, or a window made narrow, the other film takes over.
 *
 * Playback
 * - It plays, looped, while the hero fills at least half of the window (the
 *   hero's bottom edge is below the middle of the window). Once the next
 *   sections take over, it pauses, and its sound with it. It also pauses while
 *   the tab is hidden and when the visitor leaves the page: Next keeps a page
 *   the visitor left in the DOM, hidden by React's <Activity>, and the
 *   layout-effect cleanup below runs before it is hidden.
 * - Under the opening (Opening.tsx) it only loads; it starts once the stage is open.
 * - The pause button stops it for good (WCAG 2.2.2). Visitors who prefer
 *   reduced motion see the first frame until they press play.
 * - Until the video plays, its first frame is shown as an optimised image.
 *
 * Sound
 * - Browsers do not let a page start sound before the visitor has clicked,
 *   tapped or pressed a key on it. So the video first tries to play with
 *   sound. If the browser refuses, it plays muted and turns the sound on at the
 *   visitor's first click, tap or key press anywhere on the page.
 * - The SOUND button turns the sound off and back on. Turning it off is
 *   remembered for the rest of the visit.
 * - The sound fades in when the video starts and fades out when it pauses
 *   because the visitor scrolled away. (iOS ignores the volume, so there it
 *   simply starts and stops.)
 */

type Choice = "auto" | "paused" | "playing";
type Phase = "stopped" | "playing" | "stopping";
type View = {
  /** Controls are live (after hydration). */
  ready: boolean;
  /** The video has played at least once, so it is shown instead of the image. */
  shown: boolean;
  /** The pause button shows "pause". */
  playing: boolean;
  /** The SOUND button is pressed. */
  soundOn: boolean;
};

const SOUND_KEY = "komikomi:hero-sound";
/** The opening's stage needs the browser's full attention: the film starts when it is out of the way. */
const STAGE_MS = 1300;
const FADE_IN_MS = 800;
const FADE_OUT_MS = 300;
/*
 * Fades start just above silence: Chrome counts volume 0 as muted, lets such
 * a video start without permission and then pauses it when the fade makes it
 * audible. From 0.01 the browser decides about sound when play() is called.
 */
const FADE_FLOOR = 0.01;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/* Events that can carry the visitor's permission to start sound. */
const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;

type AutoplayNavigator = Navigator & {
  /** Firefox only: tells in advance whether sound would be refused. */
  getAutoplayPolicy?: (element: HTMLMediaElement) => "allowed" | "allowed-muted" | "disallowed";
  userActivation?: { isActive: boolean };
};

function soundTurnedOff() {
  try {
    return sessionStorage.getItem(SOUND_KEY) === "off";
  } catch {
    return false;
  }
}

function rememberSound(value: "on" | "off") {
  try {
    sessionStorage.setItem(SOUND_KEY, value);
  } catch {
    /* Storage unavailable (private mode, blocked cookies): not remembered. */
  }
}

export function HeroVideo({ films }: { films: HeroFilms }) {
  /** Not known on the server. */
  const film = useSyncExternalStore(onFilmChange, getFilm, () => undefined);
  const areaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /* These survive the page being hidden and shown again, and a change of film. */
  const choice = useRef<Choice>("auto");
  const shown = useRef(false);
  const loaded = useRef<typeof film>(undefined);
  const actions = useRef<{ togglePlay: () => void; toggleSound: () => void } | null>(null);
  const [view, setView] = useState<View>({ ready: false, shown: false, playing: false, soundOn: false });

  useLayoutEffect(() => {
    const area = areaRef.current;
    const video = videoRef.current;
    if (!area || !video || !film) return;

    // The <source>s are those of `film` by now. Its first frame shows until it plays.
    if (loaded.current !== film) {
      loaded.current = film;
      shown.current = false;
      video.load();
    }

    const nav = navigator as AutoplayNavigator;
    const motion = window.matchMedia(REDUCED_MOTION);
    let covered = isCovered();
    let inView = false;
    let pageShown = document.visibilityState === "visible";
    let soundOff = soundTurnedOff();
    let phase: Phase = "stopped";
    /* The browser refused to play even muted (e.g. iOS Low Power Mode): the button offers play. */
    let refused = false;
    /* Bumped by every start and stop, so a step left over from an earlier one does nothing. */
    let run = 0;
    let fadeFrame = 0;

    const wanted = () => choice.current === "playing" || (choice.current === "auto" && !motion.matches);
    const shouldPlay = () => wanted() && !covered && inView && pageShown;

    const render = () =>
      setView({ ready: true, shown: shown.current, playing: wanted() && !refused, soundOn: !soundOff && !video.muted });

    const cancelFade = () => {
      cancelAnimationFrame(fadeFrame);
      fadeFrame = 0;
    };

    const fadeTo = (target: number, ms: number, done?: () => void) => {
      cancelFade();
      const from = video.volume;
      const begin = performance.now();
      const step = (now: number) => {
        // A frame's timestamp can be slightly earlier than `begin`.
        const t = Math.min(1, Math.max(0, (now - begin) / ms));
        video.volume = Math.min(1, Math.max(0, from + (target - from) * t));
        if (t < 1) {
          fadeFrame = requestAnimationFrame(step);
        } else {
          fadeFrame = 0;
          done?.();
        }
      };
      fadeFrame = requestAnimationFrame(step);
    };

    const start = async () => {
      if (phase === "playing") return;
      if (phase === "stopping") {
        // Scrolled back before the fade-out finished: fade back in.
        run++;
        phase = "playing";
        fadeTo(1, FADE_IN_MS);
        return;
      }
      const id = ++run;
      phase = "playing";
      refused = false;
      cancelFade();
      const policy = nav.getAutoplayPolicy?.(video);
      if (!soundOff && (policy === undefined || policy === "allowed")) {
        video.volume = FADE_FLOOR;
        video.muted = false;
        try {
          await video.play();
          if (id === run) fadeTo(1, FADE_IN_MS);
          return;
        } catch {
          // Sound refused (NotAllowedError) or stopped meanwhile (AbortError).
          if (id !== run) return;
        }
      }
      video.muted = true;
      video.volume = 1;
      try {
        await video.play();
      } catch {
        if (id !== run) return;
        phase = "stopped";
        refused = true;
        render();
      }
    };

    const stop = (now: boolean) => {
      if (phase === "stopped") return;
      const id = ++run;
      if (now || video.muted || video.paused) {
        cancelFade();
        video.pause();
        phase = "stopped";
        return;
      }
      phase = "stopping";
      fadeTo(0, FADE_OUT_MS, () => {
        if (id !== run) return;
        video.pause();
        phase = "stopped";
      });
    };

    const update = (now = false) => {
      if (shouldPlay()) void start();
      else stop(now);
      render();
    };

    /* Turns the sound on while the video plays. Only call it with the visitor's permission. */
    const unmute = () => {
      cancelFade();
      video.volume = FADE_FLOOR;
      video.muted = false;
      if (video.paused) {
        // The browser refused and paused the video: carry on without sound.
        video.muted = true;
        video.volume = 1;
        video.play().catch(() => {});
        return;
      }
      fadeTo(1, FADE_IN_MS);
    };

    const onGesture = (event: Event) => {
      if (soundOff || !video.muted || phase !== "playing" || video.paused) return;
      // The controls handle their own clicks.
      if (event.target instanceof Element && event.target.closest("[data-hero-video-control]")) return;
      if (nav.userActivation && !nav.userActivation.isActive) return;
      unmute();
      render();
    };

    const onPause = () => {
      // Paused by the browser or the system (sound refused, headphones unplugged, a call…), not by us.
      if (phase !== "playing" || !video.paused) return;
      if (!video.muted) {
        video.muted = true;
        video.volume = 1;
        video.play().catch(() => {
          phase = "stopped";
          refused = true;
          render();
        });
      } else {
        phase = "stopped";
        refused = true;
      }
      render();
    };

    const onPlaying = () => {
      shown.current = true;
      render();
    };

    const setChoice = (play: boolean) => {
      choice.current = play ? "playing" : "paused";
      // Synchronous up to video.play(), so the click still counts as permission for sound.
      update();
    };

    actions.current = {
      togglePlay: () => setChoice(!(wanted() && !refused)),
      toggleSound: () => {
        if (!soundOff && !video.muted) {
          soundOff = true;
          rememberSound("off");
          cancelFade();
          video.muted = true;
          video.volume = 1;
        } else {
          soundOff = false;
          rememberSound("on");
          if (phase === "playing" && !video.paused) unmute();
          else video.muted = false;
        }
        render();
      },
    };

    const onVisibility = () => {
      pageShown = document.visibilityState === "visible";
      // No fade while hidden: animation frames do not run in a background tab.
      update(!pageShown);
    };
    const onMotion = () => update();
    const onVolume = () => render();

    // The hero counts as on screen while it reaches the middle of the window
    // (a strip 1% high just above it, so the root never has zero height).
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { rootMargin: "-49% 0px -50% 0px" },
    );
    observer.observe(area);

    if (covered) video.preload = "auto";
    const forget = onOpened(() => {
      covered = false;
      update();
    }, STAGE_MS);

    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);
    for (const type of GESTURES) document.addEventListener(type, onGesture, { capture: true, passive: true });
    video.addEventListener("pause", onPause);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("volumechange", onVolume);

    // Media keys and the phone's media notification go through the same rules.
    const session = "mediaSession" in navigator ? navigator.mediaSession : null;
    const setHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        session?.setActionHandler(action, handler);
      } catch {
        /* Action not supported by this browser. */
      }
    };
    setHandler("play", () => setChoice(true));
    setHandler("pause", () => setChoice(false));

    render();

    return () => {
      observer.disconnect();
      forget();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      for (const type of GESTURES) document.removeEventListener(type, onGesture, { capture: true });
      video.removeEventListener("pause", onPause);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("volumechange", onVolume);
      setHandler("play", null);
      setHandler("pause", null);
      actions.current = null;
      // Leaving the page (or React hiding it), or the other film's turn: silence at once.
      run++;
      cancelFade();
      video.pause();
      video.volume = 1;
    };
  }, [film]);

  return (
    <>
      <div ref={areaRef} className={styles.area} aria-hidden="true">
        <div className={styles.media}>
          <Poster films={films} />
          <video
            ref={videoRef}
            className={`${styles.video} ${view.shown ? styles.shown : ""}`}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
          >
            {film && films[film].sources.map((source) => <source key={source.src} src={source.src} type={source.type} />)}
          </video>
        </div>
      </div>
      <div className={`${styles.controls} ${view.ready ? styles.ready : ""}`} data-hero-video-control="">
        <button
          type="button"
          className={styles.control}
          aria-label={view.playing ? "動画を一時停止" : "動画を再生"}
          onClick={() => actions.current?.togglePlay()}
        >
          <svg viewBox="0 0 16 16" className={styles.icon} aria-hidden="true">
            {view.playing ? (
              <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
            ) : (
              <path d="M5 2.8v10.4a.6.6 0 0 0 .92.5l8.1-5.2a.6.6 0 0 0 0-1L5.92 2.3a.6.6 0 0 0-.92.5z" />
            )}
          </svg>
        </button>
        <button
          type="button"
          className={`${styles.control} ${styles.sound}`}
          aria-pressed={view.soundOn}
          onClick={() => actions.current?.toggleSound()}
        >
          <svg viewBox="0 0 20 16" className={styles.soundIcon} aria-hidden="true">
            <path className={styles.speaker} d="M2 5.5h3l4-3.3v11.6l-4-3.3H2z" />
            {view.soundOn ? (
              <path d="M12 5.2a3.6 3.6 0 0 1 0 5.6M14.4 2.9a6.8 6.8 0 0 1 0 10.2" />
            ) : (
              <path d="M12.4 5.6l4.8 4.8M17.2 5.6l-4.8 4.8" />
            )}
          </svg>
          <span className={styles.soundLabel}>SOUND</span>
          <span className={styles.soundState} aria-hidden="true">
            {view.soundOn ? "ON" : "OFF"}
          </span>
        </button>
      </div>
    </>
  );
}

/** The first frame of the film for this screen, needed at once. (React preloads such an image itself, but not in a <picture>.) */
function Poster({ films }: { films: HeroFilms }) {
  const common = { alt: "", fill: true, loading: "eager", fetchPriority: "high", className: styles.poster } as const;
  const phone = getImageProps({ ...common, src: films.phone.poster, sizes: "116vw" }).props;
  const wide = getImageProps({ ...common, src: films.wide.poster, sizes: "(max-width: 900px) 135vw, 100vw" }).props;

  const preloadFor = (media: string, { src, srcSet, sizes }: typeof wide) =>
    preload(src, { as: "image", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high", media });
  preloadFor(PHONE_FILM, phone);
  preloadFor(WIDE_FILM, wide);

  return (
    <picture>
      <source media={PHONE_FILM} srcSet={phone.srcSet} sizes={phone.sizes} />
      <img {...wide} alt="" />
    </picture>
  );
}
