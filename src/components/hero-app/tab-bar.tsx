"use client";

import { motion, useReducedMotion } from "motion/react";
import { Mark } from "../mark";
import { ChartIcon, LinesIcon, StackIcon } from "./icons";
import { box, color, onBaseline, systemFont } from "./parts";

// The tab bar, as the render has it (iOS 26's floating capsule, measured from frame 119): four
// tabs, the selected one on a pale pill that slides to the next on a spring.

export type Tab = "home" | "deposits" | "overview" | "stack";

/** The capsule, in the screen's points. */
const capsule = { left: 18.75, top: 778.75, width: 293.25, height: 55.75 };
/** The pill under the selected tab. */
const pill = { width: 76.25, height: 48, inset: 3.75 };

export const tabs: { id: Tab; name: string; x: number; icon: React.ReactNode }[] = [
  { id: "home", name: "Home", x: 60.5, icon: <Mark className="block w-[11.75px]" /> },
  { id: "deposits", name: "Deposits", x: 130.25, icon: <LinesIcon className="block w-[12.5px]" /> },
  { id: "overview", name: "Overview", x: 200.5, icon: <ChartIcon className="block w-[13.75px]" /> },
  { id: "stack", name: "Stack", x: 270.25, icon: <StackIcon className="block w-[13.25px]" /> },
];

export function TabBar({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  const reduced = useReducedMotion();
  const at = tabs.find((t) => t.id === tab) ?? tabs[0];
  return (
    <div
      role="tablist"
      aria-label="inCordo"
      className="rounded-full"
      style={{ ...box(capsule.left, capsule.top, capsule.width, capsule.height), background: color.tile, boxShadow: "0 5px 26px rgb(22 26 34 / 0.13)" }}
    >
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{ ...box(0, pill.inset, pill.width, pill.height), background: color.pill }}
        initial={false}
        animate={{ x: at.x - capsule.left - pill.width / 2 }}
        transition={reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.32, bounce: 0.18 }}
      />
      {tabs.map(({ id, name, x, icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === tab}
          aria-controls="hero-app-panel"
          onClick={() => onTab(id)}
          className="absolute"
          style={{ left: x - capsule.left - 35, top: 0, width: 70, height: capsule.height, color: color.ink }}
        >
          <span aria-hidden className="absolute flex w-full items-end justify-center" style={{ top: 26.25 - 13, height: 13 }}>
            {icon}
          </span>
          <span className="absolute w-full text-center" style={{ ...onBaseline(8.75, 43.25), left: 0, fontFamily: systemFont, fontWeight: 600 }}>
            {name}
          </span>
        </button>
      ))}
    </div>
  );
}
