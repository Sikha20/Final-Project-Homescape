'use client';

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItemProps {
  question: string;
  answer: string;
}

export default function FAQItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`border border-gray-200 rounded-xl overflow-hidden mb-3 transition-shadow ${isOpen ? "shadow-sm" : ""}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full text-left px-5 py-4 font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
      >
        <span className="pr-4 text-sm sm:text-base">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-[#789274] shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className="px-5 pb-5 text-gray-600 text-sm leading-relaxed">{answer}</p>
      </div>
    </div>
  );
}
