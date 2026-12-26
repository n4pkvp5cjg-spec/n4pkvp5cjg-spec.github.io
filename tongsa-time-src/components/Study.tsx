"use client";
import Link from "next/link";
import { useState } from "react";
import { postOf, posts, quizzes, type Post } from "@/content/posts";
import { units } from "@/content/units";
import { actions, useStore } from "@/lib/store";
import { PostCard } from "./PostCard";

export function Study() {
  const s = useStore();
  const [tab, setTab] = useState("wrong");
  const right = quizzes.filter((q) => s.answers[q.id] === q.quiz!.answer).length;
  const solved = quizzes.filter((q) => s.answers[q.id] !== undefined).length;
  const lists: Record<string, { name: string; items: Post[]; empty: string }> = {
    wrong: { name: "오답", items: quizzes.filter((q) => s.answers[q.id] !== undefined && s.answers[q.id] !== q.quiz!.answer), empty: "틀린 문제가 여기에 모여요. 다시 풀어서 맞히면 목록에서 빠집니다." },
    saves: { name: "저장", items: s.saves.map(postOf).filter((p) => !!p), empty: "게시물의 책갈피를 누르면 여기에 저장돼요." },
    likes: { name: "좋아요", items: s.likes.map(postOf).filter((p) => !!p), empty: "하트를 누른 게시물이 여기에 모여요." },
    memos: { name: "메모", items: posts.filter((p) => s.memos[p.id]), empty: "게시물을 열고 한 줄 정리를 남기면 여기에 모여요." },
  };
  const cur = lists[tab];
  return (
    <>
      <section className="progress">
        <h1>내 공부</h1>
        <p>{solved ? `${quizzes.length}문제 중 ${solved}문제를 풀고 ${right}문제를 맞혔어요.` : `퀴즈 ${quizzes.length}문제를 풀면 단원별 결과가 표시돼요.`}</p>
        <ul>{units.map((u) => (
          <li key={u.id}><Link href={`/explore?unit=${u.id}`}>{u.book}-{u.no} {u.short}</Link>
            <span className="marks">{quizzes.filter((q) => q.unit === u.id).map((q) => {
              const a = s.answers[q.id]; const st = a === undefined ? "안 품" : a === q.quiz!.answer ? "정답" : "오답";
              return <Link key={q.id} href={`/post/${q.id}`} className={`m ${a === undefined ? "" : a === q.quiz!.answer ? "o" : "x"}`} aria-label={`${u.short} 문제, ${st}`} />;
            })}</span></li>
        ))}</ul>
      </section>
      <div className="bar"><div className="tabs" role="group" aria-label="모아 보기">
        {Object.entries(lists).map(([id, l]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}><span>{l.name} {l.items.length || ""}</span></button>)}
      </div></div>
      {cur.items.map((p) => <PostCard key={p.id} post={p} />)}
      {!cur.items.length && <p className="empty">{cur.empty}</p>}
      <p className="foot">기록은 이 브라우저에만 저장돼요. <button type="button" className="text-btn" onClick={() => { if (confirm("풀이, 저장, 좋아요, 메모를 모두 지울까요? 되돌릴 수 없어요.")) actions.reset(); }}>기록 모두 지우기</button></p>
    </>
  );
}
