import type { Metadata } from "next";
import { GoalsView } from "@/components/goals/goals-view";

export const metadata: Metadata = { title: "Ziele" };

export default function Page() {
  return <GoalsView />;
}
