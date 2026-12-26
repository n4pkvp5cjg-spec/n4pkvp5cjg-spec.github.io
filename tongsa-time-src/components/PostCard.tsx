"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authorOf } from "@/content/authors";
import type { Post } from "@/content/posts";
import { unitOf } from "@/content/units";
import { actions, useStore } from "@/lib/store";
import { Icon } from "./icons";
import { Quiz } from "./Quiz";
import { Rich } from "./Rich";

export function Avatar({ id, big }: { id: string; big?: boolean }) {
  const a = authorOf(id);
  return <span className={big ? "avatar big" : "avatar"} style={{ background: a.color }} aria-hidden="true">{a.glyph}</span>;
}

export function PostCard({ post, full }: { post: Post; full?: boolean }) {
  const s = useStore();
  const router = useRouter();
  const [copied, setCopied] = useState("");
  const a = authorOf(post.by), u = unitOf(post.unit), href = `/post/${post.id}`;
  const liked = s.likes.includes(post.id), saved = s.saves.includes(post.id);
  const replies = (post.replies?.length ?? 0) + (s.memos[post.id]?.length ?? 0);

  async function share() {
    // 서브경로 배포(basePath)에서도 실제 주소가 되도록 basePath를 붙인다.
    const url = location.origin + (process.env.NEXT_PUBLIC_BASE_PATH || "") + href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `${a.name} | 통사타임`, url });
      else { await navigator.clipboard.writeText(url); setCopied("링크를 복사했어요"); setTimeout(() => setCopied(""), 2000); }
    } catch (e) {
      if ((e as Error).name !== "AbortError") { setCopied("복사하지 못했어요"); setTimeout(() => setCopied(""), 2000); }
    }
  }

  return (
    <article className={full ? "post full" : "post"} onClick={(e) => {
      if (full || (e.target as HTMLElement).closest("a,button,.quiz") || getSelection()?.toString()) return;
      router.push(href);
    }}>
      <Link href={`/u/${a.id}`} tabIndex={-1} aria-hidden="true"><Avatar id={a.id} /></Link>
      <div className="body">
        <header>
          <Link href={`/u/${a.id}`} className="name">{a.name}</Link>
          <span className="handle">@{a.id}</span>
          <Link href={`/explore?unit=${u.id}`} className="unit">{u.book}-{u.no} {u.short}</Link>
        </header>
        <div className="text"><Rich>{post.text}</Rich></div>
        {post.table && (
          <div className="table"><table>
            <thead><tr>{post.table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
            <tbody>{post.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Rich>{c}</Rich></td>)}</tr>)}</tbody>
          </table></div>
        )}
        {post.quiz && <Quiz id={post.id} quiz={post.quiz} />}
        <div className="tags">{post.tags.map((t) => <Link key={t} href={`/explore?q=${encodeURIComponent("#" + t)}`}>#{t}</Link>)}</div>
        {!full && post.debate && post.replies && (
          <Link href={href} className="peek">
            <Avatar id={post.replies[0].by} />
            <span><b>{authorOf(post.replies[0].by).name}</b> {post.replies[0].text.replace(/\*\*/g, "")}</span>
          </Link>
        )}
        <div className="acts">
          <Link href={href} aria-label={`답글 ${replies}개 보기`}><Icon n="reply" />{replies > 0 && replies}</Link>
          <button type="button" className={liked ? "on like" : ""} aria-pressed={liked} aria-label="좋아요" onClick={() => actions.like(post.id)}><Icon n="heart" fill={liked} /></button>
          <button type="button" className={saved ? "on" : ""} aria-pressed={saved} aria-label="저장" onClick={() => actions.save(post.id)}><Icon n="save" fill={saved} /></button>
          <button type="button" aria-label="공유" onClick={share}><Icon n="share" /></button>
          <span role="status" className="copied">{copied}</span>
        </div>
      </div>
    </article>
  );
}
