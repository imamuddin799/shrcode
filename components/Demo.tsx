"use client";
import { useEffect, useState } from "react";

const one = "function greet(name) {";
const two = "  return `Hello, ${name}`;";
const steps = [
  [0, "Click New session"], [20, "A random link is created. Copy and share it"], [45, "Your friend opens the link"],
  [65, "You type, they see it live"], [95, "They type at the same time"], [130, "Change your name"],
  [150, "Pick any theme"], [170, "Saved. Open the link later to continue"],
] as const;

export default function Demo() {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setTick((v) => (v + 1) % 205), 90);
    return () => clearInterval(t);
  }, [paused]);
  const step = steps.filter(([at]) => tick >= at).length - 1;
  const joined = tick >= 45;
  const name = tick >= 135 ? "Sara" : "Anonymous 2";
  const caret = (label: string) => (
    <span className="relative inline-block h-5 w-0.5 animate-pulse bg-(--accent) align-middle">
      <span className="absolute -top-4 left-0 whitespace-nowrap rounded bg-(--accent) px-1 text-[10px] text-(--on)">{label}</span>
    </span>
  );
  return (
    <div data-theme={tick >= 155 ? "dracula" : undefined} className="rise overflow-hidden rounded-2xl border border-(--line) bg-(--bg) text-(--fg) shadow-2xl transition-colors duration-700">
      <div className="flex items-center gap-2 bg-(--panel) p-3 text-xs">
        <span className="flex-1 truncate">{tick < 20 ? "shrcode.vercel.app" : "shrcode.vercel.app/qkzmfawd"}</span>
        <span className={`btn ${tick > 8 && tick < 20 ? "primary scale-95" : ""}`}>{tick < 20 ? "New session" : tick < 45 ? "Link copied ✓" : tick >= 170 ? "Saved ✓" : "Connected"}</span>
        <span className="rounded-full bg-(--accent) px-2 py-1 text-(--on)">A1</span>
        {joined && <span className="pop rounded-full border border-(--accent) px-2 py-1">{name}</span>}
      </div>
      <pre className="h-44 overflow-x-auto p-5 pt-7 text-sm leading-8">
        {tick >= 20 && <>
          <span className="text-(--kw)">{one.slice(0, Math.max(0, tick - 65))}</span>
          {tick >= 65 && tick < 95 && caret("Anonymous 1")}{"\n"}
          <span className="text-(--str)">{two.slice(0, Math.max(0, tick - 95))}</span>
          {joined && tick >= 95 && caret(name)}
          {tick >= 122 && "\n}"}
        </>}
      </pre>
      <div className="border-t border-(--line) p-3">
        <div className="flex justify-between gap-3 text-sm">
          <span key={step} className="pop">{step + 1}. {steps[step][1]}</span>
          <button className="underline" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
        </div>
        <div className="mt-2 h-1 rounded bg-(--accent)" style={{ width: `${(tick / 204) * 100}%` }} />
      </div>
    </div>
  );
}
