import { Shield, Users, Home, MapPin, Star, CheckCircle } from "lucide-react";

const stats = [
  { label: "Properties Listed", value: "500+", icon: Home },
  { label: "Happy Tenants", value: "1,200+", icon: Users },
  { label: "Cities Covered", value: "20+", icon: MapPin },
  { label: "5-Star Reviews", value: "400+", icon: Star },
];

const values = [
  {
    icon: Shield,
    title: "Trust & Transparency",
    description: "Every listing is verified and every transaction is secured with bank-grade encryption.",
  },
  {
    icon: CheckCircle,
    title: "Simplicity First",
    description: "We remove the complexity of renting — no brokers, no hidden fees, no paperwork hassle.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Built for both landlords and tenants, creating a thriving rental community across Nepal.",
  },
];

export default function About() {
  return (
    <section className="w-full bg-white text-black">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#789274]/10 via-white to-[#eef0e8] py-20 px-4 md:px-16">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block text-sm font-semibold text-[#789274] uppercase tracking-widest bg-[#789274]/10 px-4 py-1.5 rounded-full mb-6">
            About Us
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-gray-900">
            Redefining Rentals in Nepal
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Homescape is a modern, secure, and easy-to-use rental platform built for both property owners and tenants. From villas and apartments to commercial offices, we make renting effortless and trustworthy.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="py-14 px-4 md:px-16 bg-[#789274]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="text-center text-white">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-3xl font-extrabold">{value}</p>
              <p className="text-white/80 text-sm mt-1 font-medium">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="py-20 px-4 md:px-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
            <div className="w-12 h-12 bg-[#789274]/10 rounded-2xl flex items-center justify-center mb-6">
              <Home className="w-6 h-6 text-[#789274]" />
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed">
              To simplify the property rental journey for everyone. Whether you&apos;re a student looking for a room or a business owner in need of office space, Homescape connects you with reliable options — without brokers or hidden fees.
            </p>
          </div>

          <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
            <div className="w-12 h-12 bg-[#789274]/10 rounded-2xl flex items-center justify-center mb-6">
              <Star className="w-6 h-6 text-[#789274]" />
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Our Vision</h2>
            <p className="text-gray-600 leading-relaxed">
              A world where renting is transparent, digital-first, and community-driven. We aim to build trust, save time, and empower people to find or rent out spaces with complete peace of mind.
            </p>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="pb-20 px-4 md:px-16 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12 pt-16">Our Core Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {values.map(({ icon: Icon, title, description }) => (
              <div key={title} className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-center">
                <div className="w-14 h-14 bg-[#789274]/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Icon className="w-7 h-7 text-[#789274]" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
