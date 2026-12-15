import type { Metadata } from "next";
import { HealthView } from "@/components/health/health-view";

export const metadata: Metadata = { title: "Gesundheit & Fitness" };

export default function Page() {
  return <HealthView />;
}
