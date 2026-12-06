import React from "react";
import { Linkedin, Mail, Play } from "lucide-react";

export default function Footer({ className = "" }: { className?: string }) {
  const currentYear = new Date().getFullYear();

  const editorialLinks = [
    { label: "About us", href: "/about-us" },
    { label: "Contact us", href: "/contact-us" },
    { label: "Site Map", href: "/sitemap" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Cookie Policy", href: "/cookies" },
    { label: "Editorial Policy", href: "/editorial-policy" },
    { label: "Advertise with us", href: "/advertise" },
    { label: "RSS Feed", href: "/rss.xml" },
    { label: "Leadership", href: "/leadership" },
  ];

  const mainCategories = [
    { label: "World", href: "/category/world" },
    { label: "World Politics", href: "/category/world-politics" },
    { label: "Companies", href: "/category/companies" },
    { label: "Startups", href: "/category/startups" },
    { label: "Markets", href: "/category/markets" },
    { label: "Economy", href: "/category/economy" },
    { label: "Finance", href: "/category/finance" },
    { label: "Technology", href: "/category/technology" },
    { label: "Industries", href: "/category/industries" },
    { label: "Leaders", href: "/category/leaders" },
    { label: "Legal", href: "/category/legal" },
    { label: "Investigations", href: "/category/investigations" },
    { label: "Sports", href: "/category/sports" },
    { label: "UFO & Space", href: "/category/ufo-space" },
    { label: "Opinion", href: "/category/opinion" },
    { label: "Health", href: "/category/health" },
    { label: "Education", href: "/category/education" },
    { label: "Entertainment", href: "/category/entertainment" },
    { label: "Science", href: "/category/science" },
  ];

  const subCategories = [
    // World Politics
    { label: "Congress", href: "/category/congress" },
    { label: "White House", href: "/category/white-house" },
    { label: "Election", href: "/category/election" },
    { label: "United Nations", href: "/category/united-nations" },
    // Companies
    { label: "Corporate Announcements", href: "/category/corporate-announcements" },
    { label: "Mergers & Acquisitions", href: "/category/mergers-acquisitions" },
    { label: "Leadership Changes", href: "/category/leadership-changes" },
    // Startups
    { label: "Funding & Investment", href: "/category/funding-investment" },
    { label: "Founder Stories", href: "/category/founder-stories" },
    { label: "Venture Capital", href: "/category/venture-capital" },
    { label: "Startup Failures", href: "/category/startup-failures" },
    // Markets
    { label: "Stock Market", href: "/category/stock-market" },
    { label: "Bonds", href: "/category/bonds" },
    { label: "Mutual Funds", href: "/category/mutual-funds" },
    // Economy
    { label: "GDP & Economic Growth", href: "/category/gdp-economic-growth" },
    { label: "Employment", href: "/category/employment" },
    { label: "Government Economic Policies", href: "/category/government-economic-policies" },
    // Finance
    { label: "Digital Banking", href: "/category/digital-banking" },
    { label: "FinTech", href: "/category/fintech" },
    { label: "Banking Industry", href: "/category/banking-industry" },
    { label: "Loans & Lending", href: "/category/loans-lending" },
    // Technology
    { label: "Artificial Intelligence", href: "/category/artificial-intelligence" },
    { label: "Cybersecurity", href: "/category/cybersecurity" },
    { label: "Gadgets & Devices", href: "/category/gadgets-devices" },
    { label: "Software", href: "/category/software" },
    // Industries
    { label: "Manufacturing", href: "/category/manufacturing" },
    { label: "Energy", href: "/category/energy" },
    { label: "Pharmaceuticals", href: "/category/pharmaceuticals" },
    { label: "Automobile", href: "/category/automobile" },
    { label: "Agriculture Business", href: "/category/agriculture-business" },
    { label: "Construction", href: "/category/construction" },
    { label: "Design", href: "/category/design" },
    { label: "Textiles", href: "/category/textiles" },
    // Leaders
    { label: "Business Leaders", href: "/category/business-leaders" },
    { label: "CEO Interviews", href: "/category/ceo-interviews" },
    { label: "Executive Appointments", href: "/category/executive-appointments" },
    { label: "Leadership Strategies", href: "/category/leadership-strategies" },
    // Legal
    { label: "Courts", href: "/category/courts" },
    { label: "Laws & Regulations", href: "/category/laws-regulations" },
    { label: "Corporate Law", href: "/category/corporate-law" },
    { label: "Legal Affairs", href: "/category/legal-affairs" },
    // Investigations
    { label: "Investigative Reports", href: "/category/investigative-reports" },
    { label: "Corruption", href: "/category/corruption" },
    { label: "Exposés", href: "/category/exposes" },
    { label: "Public Accountability", href: "/category/public-accountability" },
    // Sports
    { label: "Football", href: "/category/football" },
    { label: "Cricket", href: "/category/cricket" },
    { label: "Basketball", href: "/category/basketball" },
    { label: "Tennis", href: "/category/tennis" },
    // UFO & Space
    { label: "UFO Sightings", href: "/category/ufo-sightings" },
    { label: "UAP Investigations", href: "/category/uap-investigations" },
    { label: "Astronomy", href: "/category/astronomy" },
    { label: "Space Exploration", href: "/category/space-exploration" },
    // Opinion & World
    { label: "Editorials", href: "/category/editorials" },
    { label: "Interview", href: "/category/interview" },
  ];

  const socialLinks = [
    {
      name: "Facebook",
      href: "https://facebook.com",
      icon: (
        <svg className="w-4 h-4 text-gray-400 group-hover:text-[#1877f2] transition-colors fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      name: "LinkedIn",
      href: "https://linkedin.com",
      icon: <Linkedin size={16} className="text-gray-400 group-hover:text-[#0a66c2] transition-colors" />,
    },
    {
      name: "Instagram",
      href: "https://instagram.com",
      icon: (
        <svg className="w-4 h-4 text-gray-400 group-hover:text-[#e4405f] transition-colors fill-none stroke-current stroke-2" viewBox="0 0 24 24">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      name: "Rumble",
      href: "https://rumble.com",
      icon: (
        <span className="w-4 h-4 rounded-full bg-[#85c742] flex items-center justify-center text-white shrink-0">
          <Play size={9} fill="white" className="ml-0.5 text-white" />
        </span>
      ),
    },
  ];

  return (
    <footer className={`w-full bg-[#111111] text-white py-12 font-sans border-t-2 border-[#ce1126] ${className}`}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-7">
          {/* Column 1: Company Info & Editorial Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <a href="/" className="inline-block" aria-label="Florida 24 Home">
              <img
                src="/images/footer-logo.svg"
                alt="Florida 24 News Network"
                className="h-8 w-auto object-contain"
              />
            </a>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Florida 24 News Network delivers breaking journalism, authoritative investigative coverage, and financial news across Florida and the nation.
            </p>
            <ul className="space-y-1.5 text-[11.5px] text-gray-300 font-medium pt-1">
              {editorialLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-white hover:underline transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Main Categories (3-Column Grid) */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#d32f2f] mb-4">
              MAIN CATEGORIES
            </h3>
            <ul className="grid grid-cols-3 gap-x-3 gap-y-2 text-[11.5px] text-gray-300 font-medium leading-snug">
              {mainCategories.map((cat) => (
                <li key={cat.label}>
                  <a href={cat.href} className="hover:text-white hover:underline transition-colors block">
                    {cat.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: All Subcategories (3-Column Grid) */}
          <div className="lg:col-span-5">
            <h3 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#d32f2f] mb-4">
              SUBCATEGORIES
            </h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-[11px] text-gray-300 font-medium leading-snug">
              {subCategories.map((sub) => (
                <li key={sub.label}>
                  <a href={sub.href} className="hover:text-white hover:underline transition-colors block">
                    {sub.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Social Media & Newsletter */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#d32f2f] mb-4">
              FOLLOW US
            </h3>
            <div className="flex flex-col space-y-3 text-[12px] font-medium text-gray-300">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-2.5 group hover:text-white transition-colors"
                >
                  {social.icon}
                  <span className="group-hover:underline">{social.name}</span>
                </a>
              ))}
            </div>
            <div className="pt-4 border-t border-gray-800">
              <a
                href="/newsletters"
                className="inline-block bg-[#ce1126] hover:bg-[#a00c1c] text-white text-[10px] font-bold uppercase tracking-wider py-2.5 px-4 rounded transition-colors"
              >
                NEWSLETTER SIGNUP
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-6 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 gap-2">
          <p>© {currentYear} Florida 24 News Network LLC. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <a href="/sitemap" className="hover:text-white hover:underline transition-colors">Site Map</a>
            <span>•</span>
            <a href="/privacy" className="hover:text-white hover:underline transition-colors">Privacy</a>
            <span>•</span>
            <a href="/terms" className="hover:text-white hover:underline transition-colors">Terms</a>
            <span>•</span>
            <p className="text-[10px] text-gray-500">Unbiased. Essential. Relentless.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
