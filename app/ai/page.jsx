
import SamiAI from "@/components/ai/SamiAI";

export const metadata = {
  title: "SamiAI | AI Assistant",
  description:
    "Chat with SamiAI, the AI assistant on Sami's portfolio.",
  alternates: { canonical: "/ai" },
};

export default function AIPage() {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-5 sm:py-10">
      <SamiAI />
    </main>
  );
}
