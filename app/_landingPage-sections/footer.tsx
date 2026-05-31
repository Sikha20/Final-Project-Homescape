import { FaInstagram, FaTiktok, FaYoutube, FaTwitter, FaFacebook, FaLinkedin } from "react-icons/fa";
import { Home } from "lucide-react";
import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socials = [
    { icon: FaInstagram, label: "Instagram" },
    { icon: FaTiktok, label: "TikTok" },
    { icon: FaYoutube, label: "YouTube" },
    { icon: FaTwitter, label: "Twitter" },
    { icon: FaFacebook, label: "Facebook" },
    { icon: FaLinkedin, label: "LinkedIn" },
  ];

  return (
    <footer className="bg-gray-950 text-gray-300 w-full">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-14 pb-8">
        {/* Top: Logo + columns */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center bg-[#789274] rounded-full p-2">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Homescape</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Nepal&apos;s modern rental platform connecting landlords and tenants without brokers or hidden fees.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {socials.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="p-2.5 bg-gray-800 rounded-full hover:bg-[#789274] transition-colors text-sm"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* About */}
          <nav aria-label="About">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">About</h4>
            <ul className="space-y-3">
              {["About Homescape", "Why Homescape", "How It Works"].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="Services">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Services</h4>
            <ul className="space-y-3">
              {["List a Property", "Find a Rental", "Blogs", "Reviews"].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support */}
          <nav aria-label="Support">
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-3">
              {["Contact Us", "Help Center", "FAQ", "Privacy Policy", "Terms"].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>&copy; {currentYear} Homescape. All rights reserved.</p>
          <p>Designed by <span className="text-gray-400 font-medium">Sikha Gajmer</span> · FYP Project</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
