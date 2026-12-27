"use client";

import { PIA_FAQS } from "@/lib/site";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/Accordion";

export function FaqSection() {
  return (
    <div className="faq-shell">
      <Accordion type="single" collapsible>
        {PIA_FAQS.map((item, index) => (
          <AccordionItem key={item.question} value={`faq-${index + 1}`}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
