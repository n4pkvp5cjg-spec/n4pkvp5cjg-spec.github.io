"use client";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { haystack, posts, tagCounts } from "@/content/posts";
import { units } from "@/content/units";
import { PostCard } from "./PostCard";

export function Explore() {
  const sp = useSearchParams(), router = useRouter();
  const q = sp.get("q") ?? "", unit = sp.get("unit") ?? "";
  const input = useRef<HTMLInputElement>(null);
  // 태그 클릭이나 초기화로 주소가 바뀌면 검색창도 맞춘다. 입력 중에는 한글 조합이 끊기지 않게 건드리지 않는다.
  useEffect(() => { const el = input.current; if (el && el !== document.activeElement) el.value = q; }, [q]);
  const go = (next: { q?: string; unit?: string }) => {
    const p = new URLSearchParams(Object.entries({ q, unit, ...next }).filter(([, v]) => v));
    router.replace(p.size ? `/explore?${p}` : "/explore", { scroll: false });
  };
  const key = q.replace(/\s/g, "").toLowerCase();
  const list = posts.filter((p) => (!unit || p.unit === unit) &&
    (!key || (key[0] === "#" ? p.tags.some((t) => t.toLowerCase() === key.slice(1)) : haystack(p).includes(key))));
  const active = !!(key || unit);
  const u = units.find((x) => x.id === unit);
  return (
    <>
      <div className="bar">
        <h1 className="sr">탐색</h1>
        <input ref={input} className="search" type="search" aria-label="개념, 사상가, 태그 검색" placeholder="개념, 사상가, 태그 검색"
          defaultValue={q} onChange={(e) => go({ q: e.target.value })} />
      </div>
      {!active ? (
        <>
          {([1, 2] as const).map((b) => (
            <section className="units" key={b}>
              <h2>통합사회{b}</h2>
              <ul>{units.filter((x) => x.book === b).map((x) => (
                <li key={x.id}><button type="button" onClick={() => { go({ unit: x.id }); scrollTo({ top: 0 }); }}>
                  <span className="no">{x.no}</span><span><b>{x.name}</b><small>{x.gist}</small></span></button></li>
              ))}</ul>
            </section>
          ))}
          <section className="units"><h2>태그</h2>
            <div className="chips">{tagCounts.map(([t, n]) => <button type="button" key={t} onClick={() => { go({ q: "#" + t }); scrollTo({ top: 0 }); }}>#{t} <small>{n}</small></button>)}</div>
          </section>
        </>
      ) : (
        <>
          <div className="lead row">
            <span>{u && <b>통합사회{u.book} {u.no}단원 {u.name} </b>}{q && <b>{q} </b>}게시물 {list.length}개</span>
            <button type="button" className="text-btn" onClick={() => router.replace("/explore")}>전체 단원 보기</button>
          </div>
          {list.map((p) => <PostCard key={p.id} post={p} />)}
          {!list.length && <p className="empty">일치하는 게시물이 없어요. 더 짧은 단어나 개념 이름으로 찾아보세요.</p>}
        </>
      )}
    </>
  );
}
