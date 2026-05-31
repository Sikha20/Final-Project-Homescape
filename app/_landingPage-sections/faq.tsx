import FAQItem from "./faqCard";

export default function FAQSection() {
  const faqs = [
    {
      question: "How do I list my property?",
      answer:
        "Simply create an account, click on 'List Your Space,' and follow the step-by-step guide. Upload high-quality photos, add a description, set pricing, and define rental terms. Our dashboard makes it easy to manage availability and inquiries."
    },
    {
      question: "Is my payment secure?",
      answer:
        "Yes, all payments are processed through our secure payment system with bank-grade encryption and real-time fraud detection. Both landlords and tenants are protected throughout every transaction."
    },
    {
      question: "How are tenants verified?",
      answer:
        "We verify all users through a multi-step process including government-issued ID verification, background checks, and rental history reviews — ensuring a safe and trustworthy community."
    },
    {
      question: "What if there's an issue with my rental?",
      answer:
        "Our dedicated customer support team is available 24/7 via chat and email. In case of a dispute, we offer a formal resolution process that reviews documentation from both parties and proposes a fair solution."
    },
    {
      question: "Can I update my listing after it's published?",
      answer:
        "Absolutely! You can edit property details, update images, adjust pricing, or change availability anytime from your landlord dashboard. All changes are reflected instantly."
    },
    {
      question: "What happens if a booking is cancelled?",
      answer:
        "Homescape has clear cancellation policies for both hosts and guests. Depending on timing and reason, partial or full refunds may apply. You can choose a policy that suits your preferences when creating your listing."
    }
  ];

  return (
    <section id="faq" className="w-full py-16 md:py-24 bg-white">
      <div className="max-w-3xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <span className="inline-block text-sm font-semibold text-[#789274] uppercase tracking-widest bg-[#789274]/10 px-4 py-1.5 rounded-full mb-4">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Frequently Asked Questions</h2>
          <p className="text-gray-500 mt-3">Everything you need to know about renting on Homescape.</p>
        </div>

        <div>
          {faqs.map((faq, index) => (
            <FAQItem key={index} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </section>
  );
}
