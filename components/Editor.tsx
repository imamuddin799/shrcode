"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { basicSetup, EditorView } from "codemirror";
import { Compartment, EditorState } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { yCollab } from "y-codemirror.next";
import { showMinimap } from "@replit/codemirror-minimap";
import { indentationMarkers } from "@replit/codemirror-indentation-markers";
import { editorTheme } from "@/lib/editorTheme";
import { Menu, Modal, ThemeSelect } from "./ui";
import { connect } from "@/lib/sync";
import QRCode from "qrcode";
import Icon from "./Icon";
import NewSession from "./NewSession";

const languages = { "Plain text": () => [], JavaScript: () => javascript({ typescript: true, jsx: true }), Python: python, HTML: html, CSS: css };
const colors = ["#c2410c", "#1d4ed8", "#15803d", "#a21caf", "#b91c1c", "#0f766e"];
const defaults = { wrap: true, minimap: false, guides: true };
const labels = { wrap: "Line wrapping", minimap: "Minimap", guides: "Indent guides" };
const slots = { wrap: new Compartment(), minimap: new Compartment(), guides: new Compartment() };
const guide = "var(--line)";
const extension = {
  wrap: () => EditorView.lineWrapping,
  minimap: () => showMinimap.compute([], () => ({ create: () => ({ dom: document.createElement("div") }), displayText: "blocks" })),
  guides: () => indentationMarkers({ colors: { light: guide, dark: guide, activeLight: "var(--muted)", activeDark: "var(--muted)" } }),
};
const keys = Object.keys(defaults) as (keyof typeof defaults)[];
const stored = () => { try { return { ...defaults, ...JSON.parse(localStorage.getItem("settings") ?? "{}") }; } catch { return defaults; } };
const fonts: Record<string, string> = { "System mono": "ui-monospace, monospace", Consolas: "Consolas, monospace", "Cascadia Code": "'Cascadia Code', monospace", "Courier New": "'Courier New', monospace", Menlo: "Menlo, Monaco, monospace" };
const ideas = ["Code Ninja", "Bug Hunter", "Byte Wizard", "Pixel Fox", "Night Owl"];
type User = { n: number; name: string; color: string; colorLight: string };
type Session = Awaited<ReturnType<typeof connect>>;

export default function Editor({ slug }: { slug: string }) {
  const host = useRef<HTMLDivElement>(null);
  const session = useRef<Session | null>(null);
  const [status, setStatus] = useState("Loading…");
  const [users, setUsers] = useState<(User & { id: number })[]>([]);
  const [language, setLanguage] = useState("Plain text");
  const [me, setMe] = useState(0);
  const viewRef = useRef<EditorView | null>(null);
  const [settings, setSettings] = useState(defaults);
  const [modal, setModal] = useState<"name" | "settings" | "qr" | "people" | null>(null);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState("");
  const [qr, setQr] = useState("");
  const code = () => viewRef.current?.state.doc.toString() ?? "";
  const copy = (value: string, done: string) => navigator.clipboard.writeText(value).then(() => setToast(done), () => setToast("Could not copy"));
  const download = () => {
    const ext = ({ JavaScript: "ts", Python: "py", HTML: "html", CSS: "css" } as Record<string, string>)[language] ?? "txt";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code()], { type: "text/plain" }));
    a.download = `${slug}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const showQr = () => QRCode.toDataURL(location.href, { width: 260 }).then((url) => { setQr(url); setModal("qr"); });
  useEffect(() => {
    try {
      const old: string[] = JSON.parse(localStorage.getItem("recent") ?? "[]");
      localStorage.setItem("recent", JSON.stringify([slug, ...old.filter((s) => s !== slug)].slice(0, 8)));
    } catch {}
  }, [slug]);
  const [color, setColor] = useState(colors[0]);
  const [font, setFont] = useState({ family: "System mono", size: 15 });
  const applyFont = (f: typeof font) => {
    setFont(f);
    const el = host.current!;
    el.style.setProperty("--code-font", fonts[f.family] ?? "monospace");
    const editor = viewRef.current?.dom;
    if (editor) editor.style.fontSize = `${f.size}px`;
    viewRef.current?.requestMeasure();
  };
  const changeFont = (f: typeof font) => { applyFont(f); try { localStorage.setItem("font", JSON.stringify(f)); } catch {} };
  const router = useRouter();
  const key = `name:${slug}`;

  const makeUser = (n: number, custom: string): User => {
    const color = sessionStorage.getItem(`color:${slug}`) ?? colors[(n - 1) % colors.length];
    return { n, name: custom || `Anonymous ${n}`, color, colorLight: color + "33" };
  };

  useEffect(() => {
    let cancelled = false;
    let view: EditorView | undefined;
    let timer: ReturnType<typeof setTimeout>;
    connect(slug, setStatus).then((s) => {
      if (cancelled) return s.destroy();
      session.current = s;
      const { doc, awareness } = s;
      const text = doc.getText("code"), meta = doc.getMap<string>("meta"), lang = new Compartment();
      const current = () => (meta.get("language") ?? "Plain text") as keyof typeof languages;
      view = new EditorView({
        parent: host.current!,
        state: EditorState.create({
          doc: text.toString(),
          extensions: [basicSetup, editorTheme, ...keys.map((k) => slots[k].of(stored()[k] ? extension[k]() : [])), lang.of(languages[current()]()), yCollab(text, awareness)],
        }),
      });
      viewRef.current = view; setSettings(stored());
      try { const f = JSON.parse(localStorage.getItem("font") ?? "null"); if (f) applyFont(f); } catch {}
      const applyLanguage = () => { setLanguage(current()); view?.dispatch({ effects: lang.reconfigure(languages[current()]()) }); };
      meta.observe(applyLanguage); setLanguage(current()); setMe(doc.clientID);

      const others = () => [...awareness.getStates()].filter(([id, v]) => id !== doc.clientID && v.user);
      const pick = () => {
        const taken = new Set(others().map(([, v]) => v.user.n));
        let n = 1; while (taken.has(n)) n++;
        awareness.setLocalStateField("user", makeUser(n, sessionStorage.getItem(key) ?? ""));
      };
      awareness.on("change", () => {
        const mine = awareness.getLocalState()?.user;
        if (mine && others().some(([id, v]) => v.user.n === mine.n && id < doc.clientID)) return pick();
        setUsers([...awareness.getStates()].filter(([, v]) => v.user).map(([id, v]) => ({ id, ...v.user })));
      });
      timer = setTimeout(pick, 1200); // wait to hear who is already here
    }).catch(() => setStatus("Could not load this page. Check your connection and refresh."));
    return () => { cancelled = true; clearTimeout(timer); view?.destroy(); viewRef.current = null; session.current?.destroy(); session.current = null; };
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const toggle = (k: keyof typeof defaults) => {
    const next = { ...settings, [k]: !settings[k] };
    setSettings(next);
    viewRef.current?.dispatch({ effects: slots[k].reconfigure(next[k] ? extension[k]() : []) });
    try { localStorage.setItem("settings", JSON.stringify(next)); } catch {}
  };

  const openName = () => { setDraft(sessionStorage.getItem(key) ?? ""); setColor(users.find((u) => u.id === me)?.color ?? colors[0]); setModal("name"); };
  const rename = (e: React.FormEvent) => {
    e.preventDefault();
    const mine = users.find((u) => u.id === me);
    if (!mine) return;
    const name = draft.trim().slice(0, 20);
    sessionStorage.setItem(key, name);
    sessionStorage.setItem(`color:${slug}`, color);
    session.current?.awareness.setLocalStateField("user", makeUser(mine.n, name));
    setModal(null); setToast("Profile updated");
  };

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-(--line) bg-(--panel) p-2 md:p-3">
        <button onClick={() => router.push("/")} className="text-lg font-bold md:text-xl">shrcode</button>
        <select aria-label="Language" value={language} className="btn"
          onChange={(e) => session.current?.doc.getMap("meta").set("language", e.target.value)}>
          {Object.keys(languages).map((l) => <option key={l}>{l}</option>)}
        </select>
        <span role="status" className="muted min-w-0 truncate text-xs md:text-sm">{status}</span>
        <div className="ml-auto flex gap-2 max-md:hidden">
          <ThemeSelect />
          <button className="btn" title="Settings" aria-label="Settings" onClick={() => setModal("settings")}><Icon name="settings" /></button>
          <button className="btn" title="Copy all code" aria-label="Copy all code" onClick={() => copy(code(), "Code copied")}><Icon name="copy" /></button>
          <button className="btn" title="Download" aria-label="Download" onClick={download}><Icon name="download" /></button>
          <button className="btn" title="Copy link" aria-label="Copy link" onClick={() => copy(location.href, "Link copied")}><Icon name="link" /></button>
          <button className="btn" title="QR code" aria-label="QR code" onClick={showQr}><Icon name="qr" /></button>
          <NewSession label={<><Icon name="plus" />New session</>} />
        </div>
        <div className="ml-auto md:hidden">
          <NewSession label={<><Icon name="plus" />New</>} />
        </div>
        <nav className="flex w-full items-center gap-1 md:hidden">
          <button className="btn" aria-label="Change your name" onClick={openName} style={{ borderColor: users.find((u) => u.id === me)?.color }}>
            <Icon name="user" />You
          </button>
          <button className="btn" aria-label={`View ${users.length} connected`} onClick={() => setModal("people")}><Icon name="users" />{users.length}</button>
          <div className="ml-auto flex gap-1">
          <Menu label={<><Icon name="invite" />Invite</>} items={[["Copy link", () => copy(location.href, "Link copied")], ["QR code", showQr]]} />
          <Menu label={<><Icon name="download" />Export</>} items={[["Copy all", () => copy(code(), "Code copied")], ["Download", download]]} />
          <button className="btn" aria-label="Settings" onClick={() => setModal("settings")}><Icon name="settings" /></button>
          </div>
        </nav>
      </header>
      <ul aria-label={`${users.length} connected`} className="flex gap-2 overflow-x-auto border-b border-(--line) px-3 py-2 max-md:hidden">
        {users.map((u) => (
          <li key={u.id}>
            <button disabled={u.id !== me} onClick={openName} style={{ borderColor: u.color }} className="btn whitespace-nowrap border-2 disabled:cursor-default">
              <span className="size-2 rounded-full" style={{ background: u.color }} />
              {u.name}{u.id === me && <span className="muted">(you) ✎</span>}
            </button>
          </li>
        ))}
      </ul>
      <div ref={host} className="min-h-0 flex-1 border-t border-(--line)" />
      {modal === "name" && (
        <Modal title="Your identity" onClose={() => setModal(null)}>
          <form onSubmit={rename} className="space-y-4 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full text-2xl font-bold text-white transition-colors" style={{ background: color }}>
              {(draft.trim()[0] ?? "A").toUpperCase()}
            </div>
            <p className="font-mono text-sm">hello<span className="rounded px-1 text-white" style={{ background: color }}>{draft.trim() || "Anonymous"}</span></p>
            <input autoFocus aria-label="Your name" value={draft} maxLength={20} placeholder="Your name"
              onChange={(e) => setDraft(e.target.value)} className="btn w-full" />
            <div className="flex justify-center gap-2">
              {colors.map((c, i) => <button type="button" key={c} aria-label={`Color ${i + 1}`} aria-pressed={c === color} onClick={() => setColor(c)}
                className="size-7 rounded-full transition hover:scale-125 aria-pressed:ring-2 aria-pressed:ring-(--fg)" style={{ background: c }} />)}
            </div>
            <div className="flex justify-between">
              <button type="button" className="btn" onClick={() => setDraft(ideas[Math.floor(Math.random() * ideas.length)])}>Surprise me</button>
              <button className="btn primary">Save</button>
            </div>
          </form>
        </Modal>
      )}
      {modal === "settings" && (
        <Modal drawer title="Settings" onClose={() => setModal(null)}>
          <h3 className="muted mb-1 text-xs font-semibold uppercase">Editor</h3>
          {keys.map((k) => (
            <label key={k} className="flex justify-between py-2">
              {labels[k]}
              <input type="checkbox" role="switch" checked={settings[k]} onChange={() => toggle(k)} className="size-5 accent-(--accent)" />
            </label>
          ))}
          <h3 className="muted mt-5 mb-2 text-xs font-semibold uppercase">Appearance</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">Theme <ThemeSelect /></div>
            <label className="flex items-center justify-between">Font
              <select className="btn" value={font.family} onChange={(e) => changeFont({ ...font, family: e.target.value })}>
                {Object.keys(fonts).map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
            <label className="flex items-center justify-between">Size: {font.size}px
              <input type="range" min={12} max={24} value={font.size} onChange={(e) => changeFont({ ...font, size: Number(e.target.value) })} />
            </label>
          </div>
          <h3 className="muted mt-5 mb-2 text-xs font-semibold uppercase">This session</h3>
          <dl className="grid grid-cols-2 gap-1 text-sm">
            {[["Page", `/${slug}`], ["Language", language], ["People", users.length], ["Lines", viewRef.current?.state.doc.lines ?? 0], ["Characters", viewRef.current?.state.doc.length ?? 0], ["Status", status]].map(([k, v]) => (
              <div key={k} className="contents"><dt className="muted">{k}</dt><dd className="break-all text-right">{v}</dd></div>
            ))}
          </dl>
          <p className="muted mt-6 border-t border-(--line) pt-3 text-sm">shrcode by <a className="underline" href="https://github.com/imamuddin799" target="_blank" rel="noreferrer">Imamuddin Ansari</a></p>
        </Modal>
      )}
      {modal === "qr" && (
        <Modal title="Scan to join" onClose={() => setModal(null)}>
          <img src={qr} alt="QR code for this page" className="mx-auto rounded-lg" />
        </Modal>
      )}
      {modal === "people" && (
        <Modal title={`${users.length} connected`} onClose={() => setModal(null)}>
          <ul className="space-y-2">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-2">
                <span className="size-3 rounded-full" style={{ background: u.color }} />{u.name}{u.id === me && " (you)"}
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {toast && <p role="status" className="btn fixed bottom-4 left-1/2 -translate-x-1/2 shadow-lg">{toast}</p>}
    </main>
  );
}
