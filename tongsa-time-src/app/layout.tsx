import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { Shell } from "@/components/Shell";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl ?? (host ? `https://${host}` : "https://n4pkvp5cjg-spec.github.io/tongsa-time")),
  title: { default: "통사타임 | 2028 수능 통합사회 타임라인", template: "%s | 통사타임" },
  description: "2028 수능 통합사회를 짧은 게시물로 읽고, 사상가들의 논쟁을 구경하고, 퀴즈로 확인하세요.",
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#12161c" }],
};
const theme = `try{var t=localStorage.getItem("tongsa-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
