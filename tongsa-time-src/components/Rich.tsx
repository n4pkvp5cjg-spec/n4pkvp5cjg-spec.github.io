"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";

function Term({ children }: { children: string }) {
  const { blank } = useStore();
  const [open, setOpen] = useState(false);
  if (!blank) return <mark>{children}</mark>;
  return (
    <button type="button" className={open ? "blank open" : "blank"} aria-label={open ? children : "가려진 핵심어, 눌러서 확인"}
      onClick={() => setOpen(!open)}><span aria-hidden={!open}>{children}</span></button>
  );
}
export function Rich({ children }: { children: string }) {
  return <>{children.split("**").map((s, i) => (i % 2 ? <Term key={i}>{s}</Term> : s))}</>;
}
