import { Search, MessageSquare, CreditCard } from "lucide-react";
import StepCard from "./stepCard";

export default function HowItWorksSection() {
  const steps = [
    {
      icon: <Search className="h-8 w-8 text-[#789274]" aria-hidden="true" />,
      title: "Search or List Properties",
      description:
        "Browse thousands of rental properties or create a detailed listing for your space with our intuitive tools.",
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-[#789274]" aria-hidden="true" />,
      title: "Connect Securely",
      description:
        "Our encrypted messaging system enables safe communication between landlords and tenants to discuss terms and schedule viewings.",
    },
    {
      icon: <CreditCard className="h-8 w-8 text-[#789274]" aria-hidden="true" />,
      title: "Complete Rental Transaction",
      description:
        "Process payments through our secure platform with automated reminders, deposit protection, and 24/7 support.",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="w-full py-16 md:py-24 bg-gray-50"
      aria-labelledby="how-it-works-heading"
    >
      <div className="container max-w-6xl mx-auto px-4 md:px-6">
        <div className="text-center mb-14">
          <span className="inline-block text-sm font-semibold text-[#789274] uppercase tracking-widest bg-[#789274]/10 px-4 py-1.5 rounded-full mb-4">
            How It Works
          </span>
          <h2
            id="how-it-works-heading"
            className="font-bold text-3xl sm:text-4xl md:text-5xl text-gray-900 tracking-tight"
          >
            Simple Steps to Your Dream Rental
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-gray-500 md:text-lg">
            Whether renting or listing, our streamlined 3-step process makes it effortless and secure for everyone.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-4">
          {steps.map((step, index) => (
            <StepCard
              key={index}
              icon={step.icon}
              title={step.title}
              description={step.description}
              step={index + 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
