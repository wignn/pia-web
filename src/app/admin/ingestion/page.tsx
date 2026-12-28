import type { Metadata } from "next";
import { IngestionControlConsole } from "@/components/IngestionControlConsole";

export const metadata: Metadata = {
  title: "Ingestion Control Plane | PIA Admin",
  robots: { index: false, follow: false },
};

export default function AdminIngestionPage() {
  return <IngestionControlConsole />;
}
