"use client"

import { FaqAccordion } from "@/components/ui/faq-accordion"

export function FaqAccordionDemo() {
  return (
    <div className="demo-center">
      <FaqAccordion
        defaultOpenId="faq-1"
        items={[
          {
            id: "faq-1",
            group: "Billing",
            question: "Do seats pro-rate mid-cycle?",
            answer: "Yes. Added seats charge only the remaining days on your current billing period.",
          },
          {
            id: "faq-2",
            group: "Security",
            question: "Are prompts used to train models?",
            answer: "Zero training retention. Prompts stay encrypted inside your dedicated tenant.",
          },
          {
            id: "faq-3",
            group: "Billing",
            question: "Can we switch to annual invoicing?",
            answer: "Switch anytime from workspace billing with automatic credit rollover.",
          },
        ]}
      />
    </div>
  )
}

export default FaqAccordionDemo
