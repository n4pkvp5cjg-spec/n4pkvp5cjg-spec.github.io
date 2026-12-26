import type { Metadata } from "next";
import { Study } from "@/components/Study";
export const metadata: Metadata = { title: "내 공부" };
export default function Page() { return <Study />; }
