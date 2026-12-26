"use client";
import { useState } from "react";
import { mixed, type Post } from "@/content/posts";
import { useStore } from "@/lib/store";
import { Icon } from "./icons";
import { PostCard } from "./PostCard";

const tabs = [
  { id: "all", name: "추천", pick: () => true },
  { id: "debate", name: "썰전", pick: (p: Post) => !!p.debate },
  { id: "quiz", name: "퀴즈", pick: (p: Post) => !!p.quiz },
];
export function Home() {
  const [tab, setTab] = useState("all");
  const [order, setOrder] = useState(mixed);
  const { answers } = useStore();
  const list = order.filter(tabs.find((t) => t.id === tab)!.pick);
  const left = list.filter((p) => p.quiz && answers[p.id] === undefined).length;
  function shuffle() {
    const a = [...order];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    setOrder(a); scrollTo({ top: 0 });
  }
  return (
    <>
      <div className="bar">
        <h1 className="sr">타임라인</h1>
        <div className="tabs" role="group" aria-label="타임라인 종류">
          {tabs.map((t) => <button type="button" key={t.id} aria-pressed={tab === t.id} onClick={() => { setTab(t.id); scrollTo({ top: 0 }); }}><span>{t.name}</span></button>)}
        </div>
        <button type="button" className="icon-btn" aria-label="순서 섞기" title="순서 섞기" onClick={shuffle}><Icon n="shuffle" /></button>
      </div>
      {tab === "debate" && <p className="lead">사상가와 이론이 맞붙는 스레드예요. 눌러서 끝까지 읽어 보세요.</p>}
      {tab === "quiz" && <p className="lead">{left ? `아직 안 푼 문제가 ${left}개 있어요.` : "모든 문제를 풀었어요. 내 공부에서 틀린 문제를 다시 볼 수 있어요."}</p>}
      {list.map((p) => <PostCard key={p.id} post={p} />)}
    </>
  );
}
