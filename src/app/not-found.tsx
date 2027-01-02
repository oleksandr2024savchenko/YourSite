import type { Metadata } from "next";
import NotFoundView from "@/views/NotFoundView";

export const metadata: Metadata = { title: "Seite nicht gefunden | Takt" };

export default function NotFound() {
  return <NotFoundView locale="de" />;
}
