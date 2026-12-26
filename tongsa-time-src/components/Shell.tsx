"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { tagCounts } from "@/content/posts";
import { actions, useStore } from "@/lib/store";
import { Icon } from "./icons";

const nav = [["/", "home", "홈"], ["/explore", "search", "탐색"], ["/study", "note", "내 공부"]];
function toggleTheme() {
  const el = document.documentElement;
  const dark = el.dataset.theme ? el.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  el.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("tongsa-theme", el.dataset.theme); } catch {}
}
export function Shell({ children }: { children: React.ReactNode }) {
  // trailingSlash: true에서는 usePathname()이 "/explore/"처럼 끝 슬래시를 붙여 돌려준다.
  // 메뉴 href("/explore")와 비교가 맞도록 정규화한다. (basePath는 Next가 떼고 준다)
  const path = usePathname().replace(/\/+$/, "") || "/";
  const { blank } = useStore();
  return (
    <div className="shell">
      <aside className="left">
        <Link href="/" className="logo"><mark>통사</mark>타임</Link>
        <nav aria-label="주 메뉴">{nav.map(([h, i, n]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}><Icon n={i} fill={false} /><span>{n}</span></Link>)}</nav>
        <div className="tools">
          <button type="button" aria-pressed={blank} aria-label="빈칸 모드" onClick={actions.blank}><Icon n="eye" /><span>빈칸 모드</span><i className="sw" /></button>
          <button type="button" aria-label="밝기 바꾸기" onClick={toggleTheme}><Icon n="theme" /><span>밝기 바꾸기</span></button>
        </div>
      </aside>
      <main>{children}</main>
      <aside className="rail">
        <section><h2>빈칸 모드로 외우기</h2>
          <p><mark>형광펜</mark> 친 핵심어를 가리고, 떠올린 다음 눌러서 확인하세요.</p>
          <button type="button" className="primary" onClick={actions.blank}>{blank ? "빈칸 모드 끄기" : "빈칸 모드 켜기"}</button></section>
        <section><h2>많이 다루는 주제</h2>
          <ul>{tagCounts.filter(([t]) => !["퀴즈", "선지함정", "사상가"].includes(t)).slice(0, 6).map(([t, n]) => <li key={t}><Link href={`/explore?q=${encodeURIComponent("#" + t)}`}><b>#{t}</b><small>게시물 {n}개</small></Link></li>)}</ul></section>
        <p className="fine">2022 개정 교육과정 통합사회1·2 단원에 맞춘 학습용 앱입니다. 사상가 계정은 사상을 쉽게 풀어 쓴 가상 계정이며, 실제 발언의 인용이 아닙니다.</p>
      </aside>
    </div>
  );
}
