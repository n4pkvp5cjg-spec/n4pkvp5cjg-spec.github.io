"use client";
import Link from "next/link";
import { useState } from "react";
import { authorOf } from "@/content/authors";
import type { Post } from "@/content/posts";
import { actions, useStore } from "@/lib/store";
import { Avatar, PostCard } from "./PostCard";
import { Rich } from "./Rich";

const MAX = 140;
export function Thread({ post }: { post: Post }) {
  const memos = useStore().memos[post.id] ?? [];
  const [t, setT] = useState("");
  return (
    <>
      <PostCard post={post} full />
      {post.replies?.map((r, i) => (
        <article className="post reply" key={i}>
          <Link href={`/u/${r.by}`} tabIndex={-1} aria-hidden="true"><Avatar id={r.by} /></Link>
          <div className="body">
            <header><Link href={`/u/${r.by}`} className="name">{authorOf(r.by).name}</Link><span className="handle">@{r.by}</span></header>
            <div className="text"><Rich>{r.text}</Rich></div>
          </div>
        </article>
      ))}
      {memos.map((m, i) => (
        <article className="post reply" key={"m" + i}>
          <span className="avatar me" aria-hidden="true">나</span>
          <div className="body">
            <header><b className="name">나</b><span className="handle">나만 보는 메모</span>
              <button type="button" className="text-btn end" onClick={() => actions.removeMemo(post.id, i)}>삭제</button></header>
            <div className="text">{m}</div>
          </div>
        </article>
      ))}
      <form className="compose" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { actions.addMemo(post.id, t.trim()); setT(""); } }}>
        <label htmlFor="memo">내 말로 한 줄 정리</label>
        <textarea id="memo" rows={2} maxLength={MAX} value={t} onChange={(e) => setT(e.target.value)} placeholder="읽은 내용을 보지 않고 써 보세요" />
        <div><span>{t.length}/{MAX}</span><button type="submit" className="primary" disabled={!t.trim()}>메모 남기기</button></div>
      </form>
    </>
  );
}
