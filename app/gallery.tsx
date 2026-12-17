"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ProjectImage } from "@/lib/projects";
import Arrow from "./arrow";

type GalleryProps = {
    images: ProjectImage[];
    index: number;
    // Steps the gallery by +/-1; the caller decides what happens at the ends
    // (e.g. auto-advancing into the neighboring project).
    onStep: (delta: number) => void;
    className?: string;
};

type Cursor = { x: number; y: number; direction: "left" | "right" };

export default function Gallery({
    images,
    index,
    onStep,
    className = "",
}: GalleryProps) {
    const frameRef = useRef<HTMLDivElement>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const didSwipeRef = useRef(false);
    const [cursor, setCursor] = useState<Cursor | null>(null);

    // Slides that have already been shown stay mounted so going back is instant;
    // they're in the browser cache by then, so keeping them costs nothing.
    const [seen, setSeen] = useState<number[]>([index]);
    // The next slide is only fetched once the current one has arrived, so the
    // first paint never competes with a prefetch.
    const [warm, setWarm] = useState(false);

    if (!seen.includes(index)) setSeen([...seen, index]);

    const upcoming = (index + 1) % images.length;

    /**
     * Hovering the frame replaces the pointer with a circular arrow button; which
     * half of the image you're over decides the direction, and a click follows it.
     */
    function trackCursor(event: React.PointerEvent<HTMLDivElement>) {
        if (event.pointerType !== "mouse") return;

        const frame = frameRef.current;
        if (!frame) return;

        const bounds = frame.getBoundingClientRect();
        const x = event.clientX - bounds.left;

        setCursor({
            x,
            y: event.clientY - bounds.top,
            direction: x < bounds.width / 2 ? "left" : "right",
        });
    }

    function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
        if (event.touches.length !== 1) return;
        didSwipeRef.current = false;
        touchStartRef.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
        };
    }

    function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!start || event.changedTouches.length !== 1) return;

        const dx = event.changedTouches[0].clientX - start.x;
        const dy = event.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            didSwipeRef.current = true;
            onStep(dx < 0 ? 1 : -1);
        }
    }

    function handleClick(event: React.MouseEvent<HTMLDivElement>) {
        if (didSwipeRef.current) {
            didSwipeRef.current = false;
            return;
        }

        if (cursor) {
            onStep(cursor.direction === "left" ? -1 : 1);
            return;
        }

        const frame = frameRef.current;
        if (!frame) {
            onStep(1);
            return;
        }

        const bounds = frame.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        onStep(x < bounds.width / 2 ? -1 : 1);
    }

    return (
        <section
            className={`gallery flex w-full flex-col md:w-auto ${className}`}
        >
            <div
                ref={frameRef}
                onPointerMove={trackCursor}
                onPointerLeave={() => setCursor(null)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onClick={handleClick}
                className={`gallery-frame relative w-full touch-pan-y overflow-hidden bg-pane select-none ${
                    cursor ? "gallery-frame--cursor-nav" : ""
                }`}
            >
                {images.map((image, i) => {
                    // Slides outside this window are never put in the DOM, so the other
                    // pieces  and every other project  are never requested at all.
                    const mounted =
                        i === index ||
                        seen.includes(i) ||
                        (warm && i === upcoming);
                    if (!mounted) return null;

                    return (
                        <Image
                            key={image.src}
                            src={image.src}
                            alt={image.alt}
                            fill
                            // Matches the `.gallery` width in globals.css.
                            sizes="(min-width: 768px) min(73vh, 47vw), 100vw"
                            // The opening slide is the LCP element; the rest are prefetches.
                            priority={i === 0}
                            loading={i === 0 ? undefined : "eager"}
                            // Animated formats break when resized, so pass them through.
                            unoptimized={image.animated}
                            onLoad={() => setWarm(true)}
                            aria-hidden={i !== index}
                            className={`object-cover transition-opacity duration-500 ease-out ${
                                i === index ? "opacity-100" : "opacity-0"
                            }`}
                        />
                    );
                })}

                {cursor && (
                    <div
                        style={{ left: cursor.x, top: cursor.y }}
                        className="pointer-events-none absolute z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/30 bg-white/60 text-foreground backdrop-blur-[2px]"
                    >
                        <Arrow
                            direction={cursor.direction}
                            className="w-[13px]"
                        />
                    </div>
                )}
            </div>

            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[12px] text-meta md:mt-0 md:h-[clamp(2rem,4.5dvh,3rem)] md:text-[clamp(10px,1.35dvh,12px)]">
                <span aria-live="polite" className="justify-self-start tabular-nums">
                    {index + 1}/{images.length}
                </span>

                <div className="flex items-center justify-self-center">
                    <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => onStep(-1)}
                        className="px-3 py-2 transition-colors hover:text-foreground"
                    >
                        <Arrow direction="left" className="w-[15px]" />
                    </button>
                    <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => onStep(1)}
                        className="px-3 py-2 transition-colors hover:text-foreground"
                    >
                        <Arrow direction="right" className="w-[15px]" />
                    </button>
                </div>

                <span className="justify-self-end whitespace-nowrap md:hidden">
                    Swipe or tap
                </span>
                <span className="hidden justify-self-end whitespace-nowrap md:block">
                    Use arrow keys to navigate
                </span>
            </div>
        </section>
    );
}
