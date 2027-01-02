import type { Metadata } from "next";
import NotFoundView from "@/views/NotFoundView";

export const metadata: Metadata = { title: "Page not found | Takt" };

export default function NotFound() {
  return <NotFoundView locale="en" />;
}
