import type { Metadata } from "next";
import { Suspense } from "react";
import { Explore } from "@/components/Explore";
export const metadata: Metadata = { title: "탐색" };
export default function Page() { return <Suspense><Explore /></Suspense>; }
