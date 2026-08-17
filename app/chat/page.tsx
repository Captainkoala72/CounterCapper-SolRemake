import type { Metadata } from "next";
import { ChatApp } from "@/components/chat-app";

export const metadata: Metadata = {
  title: "AI Chat",
  description: "Research current CS2 matches, betting markets, odds, and team context with CounterCapper AI.",
};

export default function ChatPage() {
  return <ChatApp />;
}
