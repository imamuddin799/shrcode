"use client";
import { useEffect, useRef, useState } from "react";

const themes = ["system", "light", "solarized-light", "dark", "dracula", "monokai", "nord", "solarized-dark"];

export function ThemeSelect() {
  const [theme, setTheme] = useState("system");
  useEffect(() => setTheme(document.documentElement.dataset.theme ?? "system"), []);
  const change = (value: string) => {
    setTheme(value);
    if (value === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = value;
    try { localStorage.setItem("theme", value); } catch {}
  };
  return (
    <select aria-label="Theme" className="btn capitalize" value={theme} onChange={(e) => change(e.target.value)}>
      {themes.map((t) => <option key={t} value={t}>{t.replace("-", " ")}</option>)}
    </select>
  );
}

export function Modal({ title, onClose, children, drawer }: { drawer?: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} className={drawer ? "drawer" : ""}>
      <div className="mb-4 flex justify-between">
        <h2 className="font-semibold">{title}</h2>
        <button aria-label="Close" className="btn" onClick={onClose}>✕</button>
      </div>
      {children}
    </dialog>
  );
}

export function Menu({ label, items }: { label: React.ReactNode; items: [string, () => void][] }) {
  return (
    <details name="header-menu" className="relative">
      <summary className="btn cursor-pointer list-none">{label}</summary>
      <div className="absolute left-1/2 -translate-x-1/2 z-20 mt-1 w-36 rounded-lg border border-(--line) bg-(--bg) p-1 shadow-xl">
        {items.map(([text, action]) => (
          <button key={text} className="block w-full rounded p-2 text-left text-sm hover:bg-(--panel)"
            onClick={(e) => { e.currentTarget.closest("details")!.open = false; action(); }}>{text}</button>
        ))}
      </div>
    </details>
  );
}
