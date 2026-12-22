"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { observeAppear } from "@/lib/appear";
import styles from "./HeroCarousel.module.css";

export type HeroSlide = { image: StaticImageData; alt: string };

/*
 * Behaviour of the original carousel:
 * - Seven slides are stacked on top of each other; the last one is visible.
 * - Every 3 s a new copy of the next slide is added on top (and the bottom
 *   one dropped). It fades in over 1.4 s while zooming 1.1 → 1.05 over 6 s,
 *   so it cross-fades over the previous image.
 * - Swiping more than 50 px goes to the next / previous slide; going back
 *   drops the top slide and adds a copy at the bottom (an instant cut).
 * - The entrance animations start once the carousel is on screen.
 */
const STACK_SIZE = 7;
const INTERVAL_MS = 3000;
const SWIPE_THRESHOLD_PX = 50;
const CENTER = Math.floor(STACK_SIZE / 2);

type StackEntry = { key: number; slide: number };

const wrap = (index: number, length: number) => ((index % length) + length) % length;

function initialStack(length: number): StackEntry[] {
  return Array.from({ length: STACK_SIZE }, (_, i) => ({
    key: i,
    slide: wrap(i - CENTER, length),
  }));
}

/** Copies of a slide other than the one nearest the centre are hidden from assistive tech. */
function hiddenEntries(stack: StackEntry[]) {
  const nearest = new Map<number, number>();
  stack.forEach(({ slide }, position) => {
    const current = nearest.get(slide);
    if (current === undefined || Math.abs(position - CENTER) <= Math.abs(current - CENTER)) {
      nearest.set(slide, position);
    }
  });
  return (position: number) => nearest.get(stack[position].slide) !== position;
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [stack, setStack] = useState(() => initialStack(slides.length));
  const current = useRef(0);
  const nextKey = useRef(STACK_SIZE);
  const touchStartX = useRef(0);

  const go = useCallback(
    (direction: "next" | "prev") => {
      current.current = wrap(current.current + (direction === "next" ? 1 : -1), slides.length);
      const entry = {
        key: nextKey.current++,
        slide: wrap(current.current + (direction === "next" ? CENTER : -CENTER), slides.length),
      };
      setStack((previous) =>
        direction === "next" ? [...previous.slice(1), entry] : [entry, ...previous.slice(0, -1)],
      );
    },
    [slides.length],
  );

  useEffect(() => {
    const timer = window.setInterval(() => go("next"), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [go]);

  const onTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const distance = touchStartX.current - event.changedTouches[0].clientX;
    if (Math.abs(distance) > SWIPE_THRESHOLD_PX) go(distance > 0 ? "next" : "prev");
  };

  const isHidden = hiddenEntries(stack);

  return (
    <div
      className={`box ${styles.carousel}`}
      aria-live="off"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {stack.map((entry, position) => (
        <Slide
          key={entry.key}
          slide={slides[entry.slide]}
          hidden={isHidden(position)}
          priority={entry.key === STACK_SIZE - 1}
        />
      ))}
    </div>
  );
}

function Slide({ slide, hidden, priority }: { slide: HeroSlide; hidden: boolean; priority: boolean }) {
  const fadeRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanups = [fadeRef.current, zoomRef.current].map((element) =>
      element ? observeAppear(element) : () => {},
    );
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return (
    <div className={`box ${styles.slide}`} aria-hidden={hidden || undefined}>
      <div ref={fadeRef} className={`box ${styles.fade} appear`}>
        <div ref={zoomRef} className={`box ${styles.zoom} appear`}>
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            sizes="(max-width: 540px) 90vw, (max-width: 900px) 80vw, (max-width: 1140px) 50vw, 560px"
            loading="eager"
            fetchPriority={priority ? "high" : undefined}
            className={styles.image}
          />
        </div>
      </div>
    </div>
  );
}
