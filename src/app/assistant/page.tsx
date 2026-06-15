import { ChatWidget } from "@/components/assistant/ChatWidget";

export const metadata = {
  title: "AI Assistant — TaxAdvisor",
  description: "Chat with our AI assistant for product recommendations and tax software guidance.",
};

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">AI Assistant</h1>
        <p className="mt-2 text-lg text-slate-600">
          Ask questions about our products, get recommendations, or compare options — no API key needed.
        </p>
      </div>

      <ChatWidget />

      <div className="mt-6 rounded-lg bg-slate-100 p-4 text-center text-sm text-slate-600">
        This is a <strong>simulated AI assistant</strong> that uses keyword matching and product rules.
        It behaves like a real recommendation chatbot without requiring an external API.
      </div>
    </div>
  );
}
