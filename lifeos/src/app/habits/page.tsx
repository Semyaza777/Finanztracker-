import type { Metadata } from "next";
import { HabitsView } from "@/components/habits/habits-view";

export const metadata: Metadata = { title: "Gewohnheiten" };

export default function Page() {
  return <HabitsView />;
}
