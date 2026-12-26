import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackBar } from "@/components/BackBar";
import { Thread } from "@/components/Thread";
import { authorOf } from "@/content/authors";
import { plain, postOf, posts } from "@/content/posts";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ id: p.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = postOf((await params).id);
  if (!p) return {};
  const title = `${authorOf(p.by).name}: ${plain(p.text).split("\n")[0].slice(0, 50)}`;
  const description = plain(p.text).replace(/\s+/g, " ").slice(0, 150);
  return { title, description, openGraph: { title, description, type: "article" } };
}
export default async function Page({ params }: Props) {
  const p = postOf((await params).id);
  if (!p) notFound();
  return <><BackBar title="게시물" /><Thread post={p} /></>;
}
