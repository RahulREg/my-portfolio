/**
 * Decorative animated background of glowing blue light trails, for the hero.
 *
 * - Each trail is a fixed SVG path running left to right. The paths start and
 *   end outside the 1600x600 box, so the trails run off both screen edges.
 * - A "comet" (a bright dash) travels along a trail by animating
 *   stroke-dashoffset. Paths are normalised to pathLength=1000 and the offset
 *   moves by exactly 1000, so the loop is seamless. Each comet is three dashes
 *   (faint halo, tail, bright head) sharing one animation.
 * - The glow is a blurred, static copy of the lines on its own layer.
 *
 * It is purely visual: hidden from assistive tech, ignores pointer events, and
 * pauses when scrolled out of view. See the CSS for reduced motion.
 */
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import styles from "./LightTrails.module.css";

interface Trail {
  d: string; // path
  w: number; // stroke width
  o: number; // opacity
  comet?: [seconds: number, startOffset: number]; // seconds per pass, head's head start in seconds
}

// Thin, dim supporting lines behind the main ones.
const BACK: Trail[] = [
  { w: 1.05, o: 0.52, d: "M-96 104 C-48 113 96 140 192 159 C288 179 384 204 480 222 C576 239 672 259 768 263 C864 267 960 263 1056 245 C1152 227 1237 190 1344 156 C1451 122 1637 61 1696 42" },
  { w: 1.2, o: 0.58, d: "M-96 122 C-48 130 96 154 192 171 C288 189 384 211 480 228 C576 244 672 263 768 267 C864 272 960 269 1056 253 C1152 238 1237 203 1344 172 C1451 140 1637 83 1696 65" },
  { w: 1.5, o: 0.69, comet: [26, 9], d: "M-96 137 C-48 144 96 164 192 180 C288 196 384 218 480 233 C576 249 672 269 768 274 C864 279 960 279 1056 265 C1152 251 1237 219 1344 189 C1451 159 1637 102 1696 85" },
  { w: 1.65, o: 0.69, d: "M-96 147 C-48 154 96 175 192 191 C288 208 384 230 480 246 C576 262 672 282 768 287 C864 292 960 291 1056 276 C1152 261 1237 228 1344 199 C1451 169 1637 116 1696 99" },
  { w: 1.65, o: 0.69, d: "M-96 184 C-48 192 96 212 192 227 C288 242 384 261 480 275 C576 288 672 304 768 307 C864 310 960 308 1056 294 C1152 280 1237 250 1344 225 C1451 200 1637 159 1696 145" },
  { w: 1.5, o: 0.63, comet: [22, 3], d: "M-96 220 C-48 226 96 246 192 259 C288 271 384 286 480 295 C576 305 672 317 768 318 C864 320 960 316 1056 304 C1152 292 1237 266 1344 247 C1451 228 1637 198 1696 188" },
  // The lone hairline below the bundle.
  { w: 0.9, o: 0.58, d: "M-96 310 C-48 315 96 329 192 339 C288 349 384 359 480 367 C576 375 672 385 768 387 C864 389 960 388 1056 379 C1152 370 1237 349 1344 334 C1451 319 1637 298 1696 291" },
];

// The prominent trails in front. The last is the thick, bright lower edge.
const FRONT: Trail[] = [
  { w: 2.25, o: 0.98, comet: [20, 12], d: "M-96 171 C-48 178 96 198 192 213 C288 227 384 246 480 259 C576 272 672 288 768 292 C864 295 960 294 1056 281 C1152 267 1237 238 1344 212 C1451 187 1637 142 1696 127" },
  { w: 3, o: 1, comet: [17, 5], d: "M-96 202 C-48 208 96 226 192 239 C288 252 384 268 480 280 C576 293 672 308 768 312 C864 315 960 314 1056 302 C1152 291 1237 263 1344 241 C1451 219 1637 180 1696 168" },
  { w: 2.4, o: 0.98, comet: [23, 17], d: "M-96 231 C-48 237 96 255 192 267 C288 279 384 293 480 304 C576 314 672 327 768 329 C864 331 960 329 1056 318 C1152 306 1237 281 1344 262 C1451 243 1637 214 1696 204" },
  { w: 5.1, o: 1, comet: [15, 8], d: "M-96 264 C-48 269 96 286 192 296 C288 306 384 316 480 324 C576 332 672 341 768 342 C864 343 960 340 1056 331 C1152 321 1237 299 1344 285 C1451 270 1637 251 1696 245" },
];

const UNITS = 1000; // every comet path is normalised to this length
const GRADIENT = "light-trail-line";
const SVG = {
  viewBox: "0 0 1600 600",
  preserveAspectRatio: "xMidYMid slice",
  focusable: "false",
} as const;

// One comet = three dashes: `len` is the dash length, `grow` scales the width.
const COMET = [
  { name: "halo", len: 220, grow: 5, opacity: 0.14 },
  { name: "tail", len: 190, grow: 1.15, opacity: 0.6 },
  { name: "head", len: 70, grow: 1.35, opacity: 1 },
] as const;

const line = (t: Trail, i: number, grow: number) => (
  <path
    key={i}
    d={t.d}
    fill="none"
    stroke={`url(#${GRADIENT})`}
    strokeWidth={t.w * grow}
    strokeOpacity={t.o}
    strokeLinecap="round"
  />
);

function Bundle({ trails, className }: { trails: Trail[]; className: string }) {
  return (
    <div className={`${styles.bundle} ${className}`}>
      {/* Blurred copy of the lines. Static, so it is rasterised once. */}
      <svg className={`${styles.layer} ${styles.glow}`} {...SVG}>
        {trails.map((t, i) => line(t, i, 3.5))}
      </svg>

      <svg className={styles.layer} {...SVG}>
        {trails.map((t, i) => line(t, i, 1))}
        {trails.flatMap((t, i) => {
          if (!t.comet) return [];
          const [dur, offset] = t.comet;
          // Where the head sits on load; also its resting spot when motion is reduced.
          const at = ((offset % dur) / dur) * UNITS;
          return COMET.map((c) => (
            <path
              key={`${i}-${c.name}`}
              className={`${styles.comet} ${styles[c.name]}`}
              d={t.d}
              fill="none"
              pathLength={UNITS}
              strokeLinecap="round"
              strokeWidth={t.w * c.grow}
              strokeOpacity={c.opacity * t.o}
              strokeDasharray={`${c.len} ${UNITS - c.len}`}
              style={
                {
                  "--len": `${c.len}px`,
                  "--at": `${at}px`,
                  "--dur": `${dur}s`,
                  "--delay": `-${offset}s`,
                } as CSSProperties
              }
            />
          ));
        })}
      </svg>
    </div>
  );
}

export default function LightTrails() {
  const rootRef = useRef<HTMLDivElement>(null);

  // Pause every animation while the hero is scrolled out of view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      el.dataset.paused = entry.isIntersecting ? "false" : "true";
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      {/* Shared gradient, in a 0x0 svg (display:none would stop it resolving). */}
      <svg className={styles.defs} width="0" height="0" focusable="false">
        <defs>
          <linearGradient id={GRADIENT} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">
            <stop offset="0" className={styles.stopCore} />
            <stop offset="0.6" className={styles.stopCore} />
            <stop offset="1" className={styles.stopBright} />
          </linearGradient>
        </defs>
      </svg>

      <Bundle trails={BACK} className={styles.back} />
      <Bundle trails={FRONT} className={styles.front} />

      {/* Fades the edges into the page and dims the area behind the headline. */}
      <div className={styles.fade} />
    </div>
  );
}
