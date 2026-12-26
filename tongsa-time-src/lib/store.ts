"use client";
import { useSyncExternalStore } from "react";

export type State = {
  likes: string[]; saves: string[]; answers: Record<string, number>;
  memos: Record<string, string[]>; blank: boolean;
};
const KEY = "tongsa-time-v1";
const empty: State = { likes: [], saves: [], answers: {}, memos: {}, blank: false };
let state: State | null = null;
const subs = new Set<() => void>();

const load = (): State => {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return empty; }
};
const get = () => (state ??= load());

function set(next: Partial<State>) {
  state = { ...get(), ...next };
  // 사생활 보호 모드 등으로 저장이 막혀도 화면은 계속 동작한다
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { state = load(); f(); } };
  subs.add(f); addEventListener("storage", onStorage);
  return () => { subs.delete(f); removeEventListener("storage", onStorage); };
};
export const useStore = () => useSyncExternalStore(subscribe, get, () => empty);

const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]);
export const actions = {
  like: (id: string) => set({ likes: flip(get().likes, id) }),
  save: (id: string) => set({ saves: flip(get().saves, id) }),
  answer: (id: string, i: number) => set({ answers: { ...get().answers, [id]: i } }),
  retry: (id: string) => { const a = { ...get().answers }; delete a[id]; set({ answers: a }); },
  addMemo: (id: string, t: string) => set({ memos: { ...get().memos, [id]: [...(get().memos[id] ?? []), t] } }),
  removeMemo: (id: string, i: number) => {
    const m = { ...get().memos }; m[id] = m[id].filter((_, k) => k !== i);
    if (!m[id].length) delete m[id]; set({ memos: m });
  },
  blank: () => set({ blank: !get().blank }),
  reset: () => set(empty),
};
