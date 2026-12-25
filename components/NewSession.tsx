"use client";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const random = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => "abcdefghijklmnopqrstuvwxyz"[b % 26]).join("");

export default function NewSession({ label = "New session" }: { label?: React.ReactNode }) {
  const router = useRouter();
  const open = async () => {
    let slug = random();
    for (let i = 0; i < 5; i++) {
      const { data } = await supabase.rpc("get_session", { p_slug: slug });
      if (!data) break;
      slug = random();
    }
    sessionStorage.removeItem(`name:${slug}`);
    router.push(`/${slug}`);
  };
  return <button onClick={open} className="btn primary">{label}</button>;
}
