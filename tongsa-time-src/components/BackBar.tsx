"use client";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";
export function BackBar({ title, plain }: { title: string; plain?: boolean }) {
  const r = useRouter();
  return (
    <div className="bar">
      <button type="button" className="icon-btn" aria-label="뒤로" onClick={() => (history.length > 1 ? r.back() : r.push("/"))}><Icon n="back" /></button>
      {plain ? <span className="bar-title">{title}</span> : <h1 className="bar-title">{title}</h1>}
    </div>
  );
}
