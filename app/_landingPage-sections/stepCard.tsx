import type { ReactNode } from "react";

interface StepCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  step?: number;
}

export default function StepCard({ icon, title, description, step }: StepCardProps) {
  return (
    <div className="relative flex flex-col items-center text-center p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      {step !== undefined && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-[#789274] text-white text-sm font-bold rounded-full flex items-center justify-center shadow-md">
          {step}
        </div>
      )}
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#789274]/10 mb-5 mt-2">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-3">{title.replace(/^\d+\.\s*/, "")}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
