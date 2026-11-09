
import SamiAI from "@/components/ai/SamiAI";

export const metadata = {
  title: "SamiAI | AI Assistant",
  description:
    "Chat with SamiAI, the AI assistant on Sami's portfolio.",
};

export default function AIPage() {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-10">
      <SamiAI />
    </main>
  );
}
