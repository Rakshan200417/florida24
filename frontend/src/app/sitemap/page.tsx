import React from "react";
import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export const metadata: Metadata = {
  title: "Site Map - Florida 24",
  description: "Browse the complete directory and sitemap of Florida 24 News Network coverage, categories, editorial policies, and services.",
};

export default function SitemapPage() {
  const sections = [
    {
      title: "Main Categories",
      links: [
        { name: "World", href: "/category/world" },
        { name: "World Politics", href: "/category/world-politics" },
        { name: "Companies", href: "/category/companies" },
        { name: "Startups", href: "/category/startups" },
        { name: "Markets", href: "/category/markets" },
        { name: "Economy", href: "/category/economy" },
        { name: "Finance", href: "/category/finance" },
        { name: "Technology", href: "/category/technology" },
        { name: "Industries", href: "/category/industries" },
        { name: "Leaders", href: "/category/leaders" },
      ],
    },
    {
      title: "World Politics & Governance",
      links: [
        { name: "Congress", href: "/category/congress" },
        { name: "White House", href: "/category/white-house" },
        { name: "Election", href: "/category/election" },
        { name: "United Nations", href: "/category/united-nations" },
        { name: "Government Economic Policies", href: "/category/government-economic-policies" },
      ],
    },
    {
      title: "Global Regions",
      links: [
        { name: "Europe", href: "/category/europe" },
        { name: "Asia", href: "/category/asia" },
        { name: "Middle East", href: "/category/middle-east" },
        { name: "Africa", href: "/category/africa" },
        { name: "China", href: "/category/china" },
        { name: "Britain", href: "/category/britain" },
        { name: "United States", href: "/category/united-states" },
      ],
    },
    {
      title: "Technology & Innovation",
      links: [
        { name: "Artificial Intelligence", href: "/category/artificial-intelligence" },
        { name: "Cybersecurity", href: "/category/cybersecurity" },
        { name: "Software", href: "/category/software" },
        { name: "Gadgets & Devices", href: "/category/gadgets-devices" },
      ],
    },
    {
      title: "Business, Finance & Markets",
      links: [
        { name: "Stock Market", href: "/category/stock-market" },
        { name: "Bonds", href: "/category/bonds" },
        { name: "Mutual Funds", href: "/category/mutual-funds" },
        { name: "Digital Banking", href: "/category/digital-banking" },
        { name: "FinTech", href: "/category/fintech" },
        { name: "Banking Industry", href: "/category/banking-industry" },
        { name: "Loans & Lending", href: "/category/loans-lending" },
        { name: "Corporate Announcements", href: "/category/corporate-announcements" },
        { name: "Mergers & Acquisitions", href: "/category/mergers-acquisitions" },
        { name: "Funding & Investment", href: "/category/funding-investment" },
        { name: "Venture Capital", href: "/category/venture-capital" },
      ],
    },
    {
      title: "Editorial & Information",
      links: [
        { name: "About Us", href: "/about-us" },
        { name: "Contact Us", href: "/contact-us" },
        { name: "Editorial Policy", href: "/editorial-policy" },
        { name: "Advertise With Us", href: "/advertise" },
        { name: "Newsletters", href: "/newsletters" },
        { name: "Terms & Conditions", href: "/terms" },
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Cookie Policy", href: "/cookies" },
        { name: "RSS Feed", href: "/rss.xml" },
      ],
    },
    {
      title: "Account & Portals",
      links: [
        { name: "Sign In / Login", href: "/login" },
        { name: "Readers Dashboard", href: "/reader" },
        { name: "Author Workspace", href: "/writer" },
        { name: "Admin Control Panel", href: "/admin" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 sm:px-8 py-12 md:py-16">
        <header className="border-b border-gray-200 pb-6 mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111111] tracking-tight uppercase font-din">
            SITE MAP
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Explore the complete directory of Florida 24 News Network sections, topics, news coverage, and portal services.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {sections.map((section) => (
            <div key={section.title} className="space-y-3">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-[#ce1126] border-b border-gray-200 pb-2 font-din">
                {section.title}
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 font-medium">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="hover:text-[#ce1126] hover:underline transition-colors block py-0.5"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
