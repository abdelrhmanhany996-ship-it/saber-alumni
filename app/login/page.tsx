import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { LoginForm } from "./form";
export const metadata: Metadata = { title: "Graduate Login", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const u = await currentUser();
  if (u) redirect(u.role === "graduate" ? "/dashboard" : "/admin");
  return <LoginForm next={(await searchParams).next ?? ""} />;
}
