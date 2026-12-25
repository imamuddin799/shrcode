"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Recent() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => { try { setList(JSON.parse(localStorage.getItem("recent") ?? "[]")); } catch {} }, []);
  if (!list.length) return null;
  return (
    <div className="space-y-2">
      <p className="muted text-sm">Recent sessions on this device</p>
      <div className="flex flex-wrap justify-center gap-2">
        {list.map((s) => <Link key={s} href={`/${s}`} className="btn font-mono">/{s}</Link>)}
      </div>
      <button className="muted text-sm underline" onClick={() => { try { localStorage.removeItem("recent"); } catch {} setList([]); }}>Clear</button>
    </div>
  );
}
