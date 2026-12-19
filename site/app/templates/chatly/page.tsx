import type { Metadata } from "next"

import { ChatlyMessagingAppTemplate } from "@/components/templates/chatly-messaging-app"

export const metadata: Metadata = {
  title: "Chatly — AI Messaging App — Garnet UI",
  description:
    "A consumer messaging app landing page composed from Garnet components: gradient hero, store badges, three drawn phone frames running a live chat screen, feature grid, review marquee and FAQ.",
}

export default function ChatlyMessagingAppPage() {
  return <ChatlyMessagingAppTemplate />
}
