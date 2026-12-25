"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OpenPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => {
      e.preventDefault();
      const slug = name.trim().toLowerCase();
      if (/^[a-z0-9_-]{1,64}$/.test(slug)) router.push(`/${slug}`);
      else setError("Use letters, numbers, - or _ only.");
    }}>
      <span className="muted">shrcode.vercel.app/</span>
      <input aria-label="Page name" placeholder="my-notes" value={name} maxLength={64}
        onChange={(e) => { setName(e.target.value); setError(""); }} className="btn w-40" />
      <button className="btn">Open</button>
      <p role="alert" className="w-full text-sm">{error}</p>
    </form>
  );
}
