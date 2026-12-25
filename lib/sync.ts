import * as Y from "yjs";
import { Awareness, encodeAwarenessUpdate, applyAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import { supabase } from "./supabase";

const enc = (u: Uint8Array) => { let s = ""; u.forEach((b) => (s += String.fromCharCode(b))); return btoa(s); };
const dec = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function connect(slug: string, onStatus: (s: string) => void) {
  const doc = new Y.Doc();
  const read = async () => {
    const { data, error } = await supabase.rpc("get_session", { p_slug: slug });
    if (error) throw error;
    if (data) Y.applyUpdate(doc, dec(data.ydoc), "remote");
    return (data?.version ?? 0) as number;
  };
  let version = await read();

  const awareness = new Awareness(doc);
  const channel = supabase.channel(`session:${slug}`);
  let ready = false, dirty = false, saving = false, delay = 2000;
  const parts = new Map<string, string[]>();
  let pending: Uint8Array[] = [];
  let sendTimer: ReturnType<typeof setTimeout> | undefined;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;

  const emit = (event: string, payload: object) => { if (ready) channel.send({ type: "broadcast", event, payload }); };
  const send = (event: string, payload: { u?: string; sv?: string }) => {
    const u = payload.u;
    if (!u || u.length <= 100_000) return emit(event, payload);
    const id = crypto.randomUUID(), n = Math.ceil(u.length / 100_000);
    for (let i = 0; i < n; i++) emit("part", { id, i, n, s: u.slice(i * 100_000, (i + 1) * 100_000) });
  };
  const sendMe = () => send("aw", { u: enc(encodeAwarenessUpdate(awareness, [doc.clientID])) });
  const flush = () => {
    sendTimer = undefined;
    if (pending.length) send("update", { u: enc(Y.mergeUpdates(pending)) });
    pending = [];
    sendMe();
  };
  const queue = () => { sendTimer ??= setTimeout(flush, 80); };

  const save = async () => {
    if (!dirty || saving) return;
    dirty = false; saving = true;
    try {
      let result = -1;
      for (let i = 0; i < 4 && result < 0; i++) {
        const { data, error } = await supabase.rpc("save_session", {
          p_slug: slug, p_version: version,
          p_data: { content: doc.getText("code").toString(), ydoc: enc(Y.encodeStateAsUpdate(doc)) },
        });
        if (error) throw error;
        result = data;
        if (result < 0) version = await read(); // someone saved first: merge, then retry
        else version = result;
      }
      if (result < 0) throw new Error("conflict");
      delay = 2000; onStatus("Saved");
    } catch (e) {
      if ((e as { code?: string }).code === "23514") { dirty = true; delay = 30_000; onStatus("Too large to save"); return; }
      dirty = true; onStatus("Not saved. Retrying…");
      clearTimeout(saveTimer); saveTimer = setTimeout(save, delay);
      delay = Math.min(delay * 2, 30_000);
    } finally {
      saving = false;
      if (dirty && delay === 2000) { clearTimeout(saveTimer); saveTimer = setTimeout(save, 500); }
    }
  };

  doc.on("update", (u: Uint8Array, origin: unknown) => {
    if (origin === "remote") return;
    pending.push(u); queue();
    dirty = true; onStatus("Saving…");
    clearTimeout(saveTimer); saveTimer = setTimeout(save, doc.getText("code").length > 200_000 ? 5000 : 1500);
  });
  awareness.on("update", (_: unknown, origin: unknown) => { if (origin !== "remote") queue(); });

  const reply = (sv: string) => send("update", { u: enc(Y.encodeStateAsUpdate(doc, dec(sv))) });
  channel
    .on("broadcast", { event: "part" }, ({ payload: p }) => {
      const list = parts.get(p.id) ?? [];
      parts.set(p.id, list);
      list[p.i] = p.s;
      if (Object.keys(list).length === p.n) { parts.delete(p.id); Y.applyUpdate(doc, dec(list.join("")), "remote"); }
    })
    .on("broadcast", { event: "update" }, ({ payload }) => Y.applyUpdate(doc, dec(payload.u), "remote"))
    .on("broadcast", { event: "aw" }, ({ payload }) => applyAwarenessUpdate(awareness, dec(payload.u), "remote"))
    .on("broadcast", { event: "hello" }, ({ payload }) => {
      reply(payload.sv); sendMe();
      send("welcome", { sv: enc(Y.encodeStateVector(doc)) });
    })
    .on("broadcast", { event: "welcome" }, ({ payload }) => { reply(payload.sv); sendMe(); })
    .subscribe((status) => {
      ready = status === "SUBSCRIBED";
      if (ready) { send("hello", { sv: enc(Y.encodeStateVector(doc)) }); sendMe(); onStatus("Connected"); }
      else onStatus("Reconnecting…");
    });

  const leave = () => { removeAwarenessStates(awareness, [doc.clientID], "local"); flush(); save(); };
  const warn = (e: BeforeUnloadEvent) => { if (dirty || saving) e.preventDefault(); };
  window.addEventListener("beforeunload", warn);
  window.addEventListener("pagehide", leave);
  const destroy = () => {
    window.removeEventListener("pagehide", leave);
    window.removeEventListener("beforeunload", warn);
    leave(); clearTimeout(sendTimer);
    awareness.destroy(); supabase.removeChannel(channel);
  };
  return { doc, awareness, destroy };
}