import type { Metadata } from "next";
import { AssistantView } from "@/components/assistant/assistant-view";

export const metadata: Metadata = { title: "Assistent" };

export default function Page() {
  return <AssistantView />;
}
