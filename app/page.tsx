import Demo from "@/components/Demo";
import Recent from "@/components/Recent";
import NewSession from "@/components/NewSession";
import { ThemeSelect } from "@/components/ui";

const features = [
  ["01", "Live editing", "Changes from everyone merge as they type."],
  ["02", "Live cursors", "See who is where, by name and color."],
  ["03", "Instant pages", "Every address is its own workspace."],
  ["04", "Eight theme choices", "Light and dark options for any room."],
  ["05", "Your editor", "Fonts, wrapping, minimap and indent guides."],
  ["06", "Automatic saving", "Return to your code. Empty pages are removed."],
];
const steps = [["Start", "Click New session to get a fresh link."], ["Share", "Send the link to anyone. No sign-up."], ["Build", "Write, debug, teach or interview together."]];
const uses = ["Pair programming", "Interviews", "Teaching", "Debugging", "Quick notes", "Snippet sharing"];
const heading = "mb-8 text-center text-3xl font-bold";

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] opacity-60" />
      <div className="mx-auto max-w-5xl px-5">
        <header className="flex items-center justify-between border-b border-(--line) py-4">
          <span className="text-xl font-bold tracking-tight"><span className="text-(--accent)">&lt;/&gt;</span> shrcode</span><ThemeSelect />
        </header>
        <main>
          <section className="rise space-y-6 py-20 text-center">
            <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">Real-time code sharing for teams and teachers</h1>
            <p className="muted text-lg">Get a link, send it, and edit the same page in real time.</p>
            <NewSession />
            <Recent />
          </section>
          <section className="py-10"><h2 className={heading}>See it in action</h2><Demo /></section>
          <section className="py-16">
            <h2 className={heading}>Everything you need</h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {features.map(([num, title, text]) => (
                <li key={title} className="reveal rounded-2xl border border-(--line) bg-(--panel) p-6 transition hover:-translate-y-1 hover:border-(--accent) hover:shadow-xl">
                  <span className="font-mono text-sm font-bold text-(--accent)">{num}</span><h3 className="mt-3 font-semibold">{title}</h3><p className="muted text-sm">{text}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="py-16">
            <h2 className={heading}>How it works</h2>
            <ol className="mx-auto max-w-xl space-y-4">
              {steps.map(([title, text], i) => (
                <li key={title} className="reveal flex gap-4 rounded-2xl border border-(--line) p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--accent) font-bold text-(--on)">{i + 1}</span>
                  <div><h3 className="font-semibold">{title}</h3><p className="muted text-sm">{text}</p></div>
                </li>
              ))}
            </ol>
          </section>
          <section aria-label="Uses" className="overflow-hidden py-10">
            <div className="marquee flex w-max">
              {[...uses, ...uses].map((u, i) => <span key={i} aria-hidden={i >= uses.length} className="btn mr-4 whitespace-nowrap">{u}</span>)}
            </div>
          </section>
          <section className="reveal space-y-5 py-20 text-center">
            <h2 className="text-3xl font-bold">Ready to write together?</h2><NewSession />
            <p className="muted text-sm">Anyone with a link can read and edit it, so keep passwords out.</p>
          </section>
        </main>
        <footer className="reveal space-y-2 border-t border-(--line) py-8 text-center text-sm">
          <p className="font-semibold">Developed by Imamuddin Ansari</p>
          <p className="flex justify-center gap-4 underline">
            <a href="https://github.com/imamuddin799" target="_blank" rel="noreferrer">GitHub profile</a>
            <a href="https://github.com/imamuddin799/shrcode" target="_blank" rel="noreferrer">Source code</a>
          </p>
          <p className="muted">Built with Next.js, TypeScript, CodeMirror, Yjs, Supabase and Tailwind CSS.</p>
        </footer>
      </div>
    </div>
  );
}
