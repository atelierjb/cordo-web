"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatedMark } from "./animated-mark";
import { onIntro, prefersReducedMotion } from "./intro";
import { brand } from "@/content/site";

// The nav, after React Bits' PillNav (split layout, plain items, glide hover, pill indicator, small),
// in Cordo's colours: it floats at the top of the page, fixed, centred — the logo in a round glass
// button, the links in a glass bar beside it. One light pill glides to the link under the pointer
// (a spring whose leading edge runs ahead and trailing edge catches up, settling with a little
// bounce), and otherwise rests on the section in view (on the landing page), the label on it in ink.
// The logo plays the app's assembling mark when hovered (animated-mark.tsx). It comes in at the
// intro moment (intro.ts): the logo pops, the bar unrolls, the links slide in. On every screen,
// phones too (a touch tighter below 420px, smaller type below 380px, to fit a narrow phone). Reduce Motion: the pill jumps rather than glides, and there's no intro.

// "Try it" leads to the hero phone, landed (#demo: hero-scroll.tsx); the pill rests on it while that
// phone takes taps and the hero fills the middle of the viewport. Four don't fit a phone: below
// 440px "What you get" steps out (`wide`: only from there up).
const sections = [
  { id: "demo", label: "Try it" },
  { id: "how-it-works", label: "How it works" },
  { id: "what-you-get", label: "What you get", wide: true },
  { id: "why-it-works", label: "Why it works" },
];

/** How much the pill overshoots as it settles (0–1), and how far it stretches ahead (0–1). */
const bounce = 0.3;
const stretch = 0.5;
const easeOut = "cubic-bezier(0.22, 1, 0.36, 1)";

export function PillNav({ home }: { home: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLLIElement | null)[]>([]);
  /** The section in view (landing page only); -1 for none. */
  const [inView, setInView] = useState(-1);
  /** The ground under the nav: night on the landing page's hero (and its end), pale elsewhere. */
  const [tone, setTone] = useState<"dark" | "light">(home ? "dark" : "light");

  // Light mode where the ground is pale: hero-backdrop.tsx announces how dark it is (0 pale … 1
  // night) each time it repaints it; past halfway, the nav's dark. Read once too, after the page has
  // settled, in case it repainted before this was listening (a reload part way down).
  useEffect(() => {
    if (!home) return;
    const follow = (dark: number) => setTone(dark >= 0.5 ? "dark" : "light");
    const onGround = (event: Event) => follow((event as CustomEvent<number>).detail);
    window.addEventListener("cordo:ground", onGround);
    const frame = requestAnimationFrame(() => {
      const value = getComputedStyle(document.documentElement).getPropertyValue("--page-dark");
      if (value) follow(parseFloat(value));
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("cordo:ground", onGround);
    };
  }, [home]);
  const active = home ? inView : -1;
  /** What the pill goes to: the hovered (or keyboard-focused) link, else the current section. */
  const target = useRef({ hover: -1, active: -1 });
  const wake = useRef(() => {});

  useEffect(() => {
    target.current.active = active;
    wake.current();
  }, [active]);

  // The section in view: the one crossing the middle of the viewport. For "Try it", the hero, while
  // its phone takes taps (hero-scroll.tsx announces it).
  useEffect(() => {
    if (!home) return;
    const crossing = new Map<string, boolean>();
    let live = false;
    const follow = () => setInView(sections.findIndex(({ id }) => (id === "demo" ? live : true) && crossing.get(id)));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          crossing.set(entry.target.id || "demo", entry.isIntersecting);
        }
        follow();
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of sections) {
      const section = id === "demo" ? document.querySelector("[data-dial-section='hero']") : document.getElementById(id);
      if (section) observer.observe(section);
    }
    const onDemo = (event: Event) => {
      live = (event as CustomEvent<boolean>).detail;
      follow();
    };
    window.addEventListener("cordo:demo", onDemo);
    return () => {
      observer.disconnect();
      window.removeEventListener("cordo:demo", onDemo);
    };
  }, [home]);

  // The pill: two springs, its left and right edges, run every frame while they move.
  useEffect(() => {
    const trackEl = track.current;
    const pillEl = pill.current;
    const inkEl = ink.current;
    if (!trackEl || !pillEl || !inkEl) return;
    const reduce = prefersReducedMotion();
    const state = { x0: 0, x1: 0, v0: 0, v1: 0, alpha: 0 };
    let rects: { left: number; width: number }[] = [];
    let width = 0;
    let frame = 0;
    let last = 0;

    const measure = () => {
      width = trackEl.offsetWidth;
      rects = slots.current.map((slot) => ({ left: slot?.offsetLeft ?? 0, width: slot?.offsetWidth ?? 0 }));
    };

    const render = () => {
      const w = Math.max(0, state.x1 - state.x0);
      pillEl.style.width = `${w}px`;
      pillEl.style.transform = `translate3d(${state.x0}px, 0, 0)`;
      pillEl.style.opacity = `${state.alpha}`;
      inkEl.style.clipPath = `inset(0 ${width - state.x1}px 0 ${state.x0}px round 999px)`;
      inkEl.style.opacity = `${state.alpha}`;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const { hover, active: current } = target.current;
      const to = rects[hover >= 0 ? hover : current];
      let busy = false;
      // (A link that's stepped out on a phone has no width: the pill leaves rather than go to it.)
      if (to?.width && (hover >= 0 || current >= 0)) {
        const t0 = to.left;
        const t1 = to.left + to.width;
        // Coming in from nothing: start where it's going, a touch small.
        if (state.alpha < 0.02) Object.assign(state, { x0: t0, x1: t1, v0: 0, v1: 0 });
        if (reduce) {
          Object.assign(state, { x0: t0, x1: t1, v0: 0, v1: 0 });
        } else {
          // The leading edge is stiffer than the trailing one, so the pill stretches as it goes.
          const base = 520;
          const zeta = 1 - 0.55 * bounce;
          const direction = Math.sign((t0 + t1) / 2 - (state.x0 + state.x1) / 2);
          const lead = base * (1 + 0.9 * stretch);
          const trail = base * (1 - 0.5 * stretch);
          const k0 = direction < 0 ? lead : direction > 0 ? trail : base;
          const k1 = direction > 0 ? lead : direction < 0 ? trail : base;
          const steps = Math.ceil(dt / (1 / 240));
          const h = dt / steps;
          for (let i = 0; i < steps; i++) {
            state.v0 += (-k0 * (state.x0 - t0) - 2 * zeta * Math.sqrt(k0) * state.v0) * h;
            state.x0 += state.v0 * h;
            state.v1 += (-k1 * (state.x1 - t1) - 2 * zeta * Math.sqrt(k1) * state.v1) * h;
            state.x1 += state.v1 * h;
          }
        }
        state.alpha += (1 - state.alpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.06));
        busy =
          Math.abs(state.x0 - t0) > 0.05 ||
          Math.abs(state.x1 - t1) > 0.05 ||
          Math.abs(state.v0) > 0.5 ||
          Math.abs(state.v1) > 0.5 ||
          state.alpha < 0.999;
      } else {
        state.alpha += (0 - state.alpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.07));
        if (state.alpha > 0.002) busy = true;
        else state.alpha = 0;
      }
      render();
      if (busy) frame = requestAnimationFrame(tick);
    };

    wake.current = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    measure();
    render();
    wake.current();
    const resize = new ResizeObserver(() => {
      measure();
      wake.current();
    });
    resize.observe(trackEl);
    document.fonts?.ready.then(() => {
      measure();
      wake.current();
    });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      wake.current = () => {};
    };
  }, []);

  // The intro: the logo pops in, the bar unrolls from behind it, the links slide in.
  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    return onIntro(() => {
      el.dataset.shown = "";
      if (prefersReducedMotion()) return;
      logo.current?.animate(
        [
          { opacity: 0, transform: "scale(0.6)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 700, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "backwards" },
      );
      const barEl = bar.current;
      if (!barEl || !barEl.offsetWidth) return;
      const w = barEl.offsetWidth;
      const h = barEl.offsetHeight;
      barEl.animate(
        [
          { clipPath: `inset(0px ${Math.max(0, w - h)}px 0px 0px round ${h / 2}px)` },
          { clipPath: `inset(0px 0px 0px 0px round ${h / 2}px)` },
        ],
        { duration: 760, delay: 90, easing: easeOut, fill: "backwards" },
      );
      slots.current.forEach((slot, i) =>
        slot?.animate(
          [
            { opacity: 0, transform: "translateX(-10px)" },
            { opacity: 1, transform: "translateX(0)" },
          ],
          { duration: 560, delay: 200 + i * 50, easing: easeOut, fill: "backwards" },
        ),
      );
    });
  }, []);

  const point = (index: number) => {
    target.current.hover = index;
    wake.current();
  };

  return (
    <nav
      ref={nav}
      aria-label="Main"
      data-tone={tone}
      className="pill-nav fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-1.5 text-[13px] leading-none max-[380px]:text-[12px]"
    >
      {/* The logo: home, and the assembling mark on hover. */}
      <Link
        ref={logo}
        href="/"
        aria-label={`${brand}, home`}
        data-replay-on-hover
        className="pill-nav-glass grid size-9 shrink-0 place-items-center rounded-full text-[var(--pn-strong)] transition-colors duration-300"
      >
        {/* Optically centred: its box is centred, but its weight sits low and right in a circle (the
            big shape fills the top right), so it's nudged up and left — between where its smallest
            enclosing circle and its centre of mass would put it. */}
        <AnimatedMark
          className="w-[18px] -translate-x-[2%] -translate-y-[7%]"
          ink={tone === "dark" ? "#ecece8" : "#161a22"}
        />
      </Link>

      <div ref={bar} className="pill-nav-glass h-9 rounded-full p-[3px]">
        <div ref={track} className="relative h-full" onPointerLeave={() => point(-1)}>
          <ul className="flex h-full gap-0.5">
            {sections.map(({ id, label, wide }, i) => (
              <li
                key={id}
                ref={(el) => {
                  slots.current[i] = el;
                }}
                className={`flex ${wide ? "max-[439px]:hidden" : ""}`}
                onPointerEnter={(event) => event.pointerType !== "touch" && point(i)}
                onFocus={(event) => event.target.matches(":focus-visible") && point(i)}
                onBlur={() => point(-1)}
              >
                <Link
                  // On a landing page, its own section; from any other page, the home page's.
                  href={home ? `#${id}` : `/#${id}`}
                  aria-current={i === active ? "location" : undefined}
                  className="flex h-full items-center rounded-full px-3 tracking-[-0.005em] max-[420px]:px-2.5 whitespace-nowrap text-[var(--pn-text)] outline-none transition-colors duration-200 hover:text-[var(--pn-strong)] focus-visible:ring-2 focus-visible:ring-[var(--pn-ring)]"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          {/* The pill, and the labels again in ink, clipped to it, so the words on it read dark. */}
          <span ref={pill} aria-hidden className="pill-nav-pill pointer-events-none absolute inset-y-0 left-0 rounded-full opacity-0" />
          <div
            ref={ink}
            aria-hidden
            className="pointer-events-none absolute inset-0 flex gap-0.5 text-[var(--pn-ink)] opacity-0"
            style={{ clipPath: "inset(0 100% 0 0)" }}
          >
            {sections.map(({ id, label, wide }) => (
              <span key={id} className={`${wide ? "max-[439px]:hidden" : ""} flex h-full items-center px-3 tracking-[-0.005em] whitespace-nowrap max-[420px]:px-2.5`}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
