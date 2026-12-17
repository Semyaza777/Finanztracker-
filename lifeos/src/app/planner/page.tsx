import type { Metadata } from "next";
import { PlannerView } from "@/components/planner/planner-view";

export const metadata: Metadata = { title: "Planer" };

export default function Page() {
  return <PlannerView />;
}
