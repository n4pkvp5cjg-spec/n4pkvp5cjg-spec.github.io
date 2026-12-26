import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackBar } from "@/components/BackBar";
import { Avatar, PostCard } from "@/components/PostCard";
import { authors } from "@/content/authors";
import { posts } from "@/content/posts";

type Props = { params: Promise<{ handle: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => authors.map((a) => ({ handle: a.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const a = authors.find((x) => x.id === handle);
  return a ? { title: a.name, description: a.bio } : {};
}
export default async function Page({ params }: Props) {
  const { handle } = await params;
  const a = authors.find((x) => x.id === handle);
  if (!a) notFound();
  const own = posts.filter((p) => p.by === a.id);
  const joined = posts.filter((p) => p.by !== a.id && p.replies?.some((r) => r.by === a.id));
  return (
    <>
      <BackBar title={a.name} plain />
      <section className="profile">
        <Avatar id={a.id} big />
        <h1>{a.name}</h1><span className="handle">@{a.id}</span>
        <p>{a.bio}</p>
        {a.person && <small>사상을 쉽게 풀어 쓴 학습용 가상 계정입니다. 실제 발언의 인용이 아니에요.</small>}
      </section>
      {own.length > 0 && <h2 className="sec">게시물</h2>}
      {own.map((p) => <PostCard key={p.id} post={p} />)}
      {joined.length > 0 && <h2 className="sec">답글을 단 스레드</h2>}
      {joined.map((p) => <PostCard key={p.id} post={p} />)}
    </>
  );
}
