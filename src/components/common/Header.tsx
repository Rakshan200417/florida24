"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { Search, Menu, X, User, BookOpen, LogOut, PenTool, Shield, ChevronDown } from "lucide-react";
import ProfileModal from "@/components/profile/ProfileModal";

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openMobileCategories, setOpenMobileCategories] = useState<string[]>([]);
  const [isCompact, setIsCompact] = useState(false);
  const [user, setUser] = useState<{ id?: number | string; name?: string; role: string; email: string; avatar_url?: string } | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          setIsCompact((prev) => {
            if (prev && scrollY < 20) return false;
            if (!prev && scrollY > 80) return true;
            return prev;
          });
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadUserData = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      // Refresh with latest profile details including avatar_url from DB
      fetch(`/api/profile?email=${encodeURIComponent(parsed.email)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.profile) {
            const updated = {
              ...parsed,
              name: data.profile.full_name || parsed.name,
              avatar_url: data.profile.avatar_url || parsed.avatar_url || '',
            };
            localStorage.setItem("user", JSON.stringify(updated));
            setUser(updated);
          }
        })
        .catch(() => { });
    }
  };

  useEffect(() => {
    loadUserData();
    window.addEventListener("userProfileUpdated", loadUserData);
    return () => window.removeEventListener("userProfileUpdated", loadUserData);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    fetch("/api/auth/logout", { method: "POST" }).finally(() => {
      localStorage.removeItem("user");
      setUser(null);
      setProfileMenuOpen(false);
      window.location.href = "/";
    });
  };

  const toggleMobileCategory = (catId: string) => {
    setOpenMobileCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  useEffect(() => {
    if (!isMenuOpen) {
      setOpenMobileCategories([]);
    }
  }, [isMenuOpen]);

  const navCategories = [
    { id: "world", name: "World", href: "/category/world" },
    { id: "world-politics", name: "World Politics", href: "/category/world-politics" },
    { id: "companies", name: "Companies", href: "/category/companies" },
    { id: "startups", name: "Startups", href: "/category/startups" },
    { id: "markets", name: "Markets", href: "/category/markets" },
    { id: "economy", name: "Economy", href: "/category/economy" },
    { id: "finance", name: "Finance", href: "/category/finance" },
    { id: "technology", name: "Technology", href: "/category/technology" },
    { id: "industries", name: "Industries", href: "/category/industries" },
    { id: "leaders", name: "Leaders", href: "/category/leaders" },
  ];

  const menuCategories = [
    { id: "world", name: "World", href: "/category/world" },
    { id: "world-politics", name: "World Politics", href: "/category/world-politics" },
    { id: "companies", name: "Companies", href: "/category/companies" },
    { id: "startups", name: "Startups", href: "/category/startups" },
    { id: "markets", name: "Markets", href: "/category/markets" },
    { id: "economy", name: "Economy", href: "/category/economy" },
    { id: "finance", name: "Finance", href: "/category/finance" },
    { id: "leaders", name: "Leaders", href: "/category/leaders" },
    { id: "industries", name: "Industries", href: "/category/industries" },
    { id: "technology", name: "Technology", href: "/category/technology" },
  ];

  const activeCategories = isMenuOpen ? menuCategories : navCategories;

  const megaMenuData: Record<string, { name: string; href: string }[]> = {
    world: [
      { name: "China", href: "/category/china" },
      { name: "United States", href: "/category/united-states" },
      { name: "Europe", href: "/category/europe" },
      { name: "Britain", href: "/category/britain" },
      { name: "Middle East", href: "/category/middle-east" },
      { name: "Africa", href: "/category/africa" },
      { name: "Asia", href: "/category/asia" },
      { name: "Interview", href: "/category/interview" },
    ],
    "world-politics": [
      { name: "Congress", href: "/category/congress" },
      { name: "White House", href: "/category/white-house" },
      { name: "Election", href: "/category/election" },
      { name: "United Nations", href: "/category/united-nations" },
    ],
    companies: [
      { name: "Corporate Announcements", href: "/category/corporate-announcements" },
      { name: "Mergers & Acquisitions", href: "/category/mergers-acquisitions" },
      { name: "Leadership Changes", href: "/category/leadership-changes" },
    ],
    startups: [
      { name: "Funding & Investment", href: "/category/funding-investment" },
      { name: "Founder Stories", href: "/category/founder-stories" },
      { name: "Venture Capital", href: "/category/venture-capital" },
      { name: "Startup Failures", href: "/category/startup-failures" },
    ],
    markets: [
      { name: "Stock Market", href: "/category/stock-market" },
      { name: "Bonds", href: "/category/bonds" },
      { name: "Mutual Funds", href: "/category/mutual-funds" },
    ],
    economy: [
      { name: "GDP & Economic Growth", href: "/category/gdp-economic-growth" },
      { name: "Employment", href: "/category/employment" },
      { name: "Government Economic Policies", href: "/category/government-economic-policies" },
    ],
    finance: [
      { name: "Digital Banking", href: "/category/digital-banking" },
      { name: "FinTech", href: "/category/fintech" },
      { name: "Banking Industry", href: "/category/banking-industry" },
      { name: "Loans & Lending", href: "/category/loans-lending" },
    ],
    technology: [
      { name: "Artificial Intelligence", href: "/category/artificial-intelligence" },
      { name: "Cybersecurity", href: "/category/cybersecurity" },
      { name: "Gadgets & Devices", href: "/category/gadgets-devices" },
      { name: "Software", href: "/category/software" },
      { name: "Startups", href: "/category/startups" },
    ],
    industries: [
      { name: "Manufacturing", href: "/category/manufacturing" },
      { name: "Energy", href: "/category/energy" },
      { name: "Pharmaceuticals", href: "/category/pharmaceuticals" },
      { name: "Automobile", href: "/category/automobile" },
      { name: "Agriculture Business", href: "/category/agriculture-business" },
      { name: "Construction", href: "/category/construction" },
      { name: "Design", href: "/category/design" },
      { name: "Textiles", href: "/category/textiles" },
      { name: "Entertainment", href: "/category/entertainment" },
    ],
    leaders: [
      { name: "Business Leaders", href: "/category/business-leaders" },
      { name: "CEO Interviews", href: "/category/ceo-interviews" },
      { name: "Executive Appointments", href: "/category/executive-appointments" },
      { name: "Leadership Strategies", href: "/category/leadership-strategies" },
    ],
  };

  const categoryHoverArticlesFallback: Record<string, { title: string; slug: string; writer_name: string; image: string }[]> = {
    world: [
      { title: "Diplomatic Talks Advance as European Leaders Convene on Regional Security Framework", slug: "diplomatic-talks-advance-european-leaders", writer_name: "Sarah Jenkins", image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=600&q=80" },
      { title: "Global Maritime Routes Realign Following Pacific Multilateral Trade Accord", slug: "global-maritime-routes-realign", writer_name: "Michael Chang", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80" },
      { title: "G20 Delegates Finalize Comprehensive Emerging Markets Fiscal Protocol", slug: "g20-delegates-finalize-emerging-markets", writer_name: "Elena Rostova", image: "https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&w=600&q=80" },
      { title: "Cross-Border Energy Grid Modernization Gains Multilateral Financial Backing", slug: "cross-border-energy-grid-modernization", writer_name: "David Chen", image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80" },
    ],
    "world-politics": [
      { title: "Congressional Leaders Negotiate Bipartisan Budget Accord Ahead of Fiscal Deadline", slug: "congressional-leaders-negotiate-budget-accord", writer_name: "Lisa Kashinsky", image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=600&q=80" },
      { title: "White House Signals New Executive Directive on Strategic Technology Controls", slug: "white-house-signals-executive-directive", writer_name: "Jordain Carney", image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=600&q=80" },
      { title: "Key Battleground States Report Unprecedented Voter Registration Surges Ahead of Primaries", slug: "key-battleground-states-voter-registration-surges", writer_name: "Mia McCarthy", image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=600&q=80" },
      { title: "United Nations General Assembly Adopts Historic Conflict Resolution Protocol", slug: "un-general-assembly-conflict-resolution-protocol", writer_name: "Ryan Heath", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=600&q=80" },
    ],
    companies: [
      { title: "Aerospace Megamerger Clears Federal Antitrust Review Under Stricter Divestment Terms", slug: "aerospace-megamerger-clears-antitrust", writer_name: "James O'Connor", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80" },
      { title: "Retail Giants Expand Automated Logistics Hubs Across Southeastern Corridors", slug: "retail-giants-expand-automated-logistics", writer_name: "Sophia Martinez", image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80" },
      { title: "Automotive Conglomerate Unveils Next-Generation Solid-State Battery Assembly Facility", slug: "automotive-conglomerate-solid-state-battery", writer_name: "David Chen", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80" },
      { title: "Pharmaceutical Consortium Secures Global Distribution Rights for Breakthrough Vaccine", slug: "pharma-consortium-global-distribution-breakthrough", writer_name: "Chloe Dubois", image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80" },
    ],
    startups: [
      { title: "Autonomous Drone Delivery Startup Secures $150M Series C Funding for Urban Expansion", slug: "drone-delivery-startup-secures-150m-series-c", writer_name: "David Reynolds", image: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=600&q=80" },
      { title: "AI-Powered Diagnostics Platform Gains FDA Fast-Track Clearance for Pediatric Care", slug: "ai-diagnostics-platform-fda-fast-track", writer_name: "Rakshan", image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80" },
      { title: "CleanTech Pioneer Commercializes Low-Cost Carbon Capture for Industrial Smokestacks", slug: "cleantech-carbon-capture-industrial", writer_name: "Sarah Jenkins", image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=600&q=80" },
      { title: "Cyber Defense Unicorn Prepares Public Listing as Enterprise Demand Accelerates", slug: "cyber-defense-unicorn-public-listing", writer_name: "Michael Chang", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=600&q=80" },
    ],
    markets: [
      { title: "Federal Reserve Signals Prolonged Pause as Core Inflation Cools Toward Target", slug: "federal-reserve-signals-pause-inflation-cools", writer_name: "Sarah Jenkins", image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80" },
      { title: "Treasury Yields Stabilize Following Record Demand at 10-Year Benchmark Auction", slug: "treasury-yields-stabilize-record-demand", writer_name: "Michael Stratford", image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=600&q=80" },
      { title: "Commodity Index Rallies Led by Critical Minerals and Industrial Metal Contracts", slug: "commodity-index-rallies-critical-minerals", writer_name: "Elena Rostova", image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80" },
      { title: "Semiconductor Index Hits Multi-Year High as Chip Foundry Capacity Expands", slug: "semiconductor-index-multi-year-high", writer_name: "David Chen", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80" },
    ],
    economy: [
      { title: "National GDP Growth Accelerates to 2.8% on Resilient Consumer and Capital Spending", slug: "national-gdp-growth-accelerates-resilient-spending", writer_name: "Ryan Heath", image: "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=600&q=80" },
      { title: "Labor Market Demonstrates Continued Strength as High-Tech Manufacturing Jobs Expand", slug: "labor-market-high-tech-manufacturing-jobs", writer_name: "Sophia Martinez", image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=600&q=80" },
      { title: "State Fiscal Reserves Reach Historic Peak Amid Prudent Budget Management", slug: "state-fiscal-reserves-historic-peak", writer_name: "Rakshan", image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80" },
      { title: "Trade Deficit Narrows as Domestic Advanced Energy and Agritech Exports Surge", slug: "trade-deficit-narrows-domestic-exports-surge", writer_name: "Chloe Dubois", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80" },
    ],
    finance: [
      { title: "Regional Banking Consortium Clears Capital Stress Test with Highest Tier-1 Buffers", slug: "regional-banking-consortium-capital-stress-test", writer_name: "James O'Connor", image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=600&q=80" },
      { title: "Decentralized Settlement Network Integrates Instant Clearing for Institutional Clients", slug: "decentralized-settlement-network-instant-clearing", writer_name: "David Reynolds", image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80" },
      { title: "Corporate Bond Issuance Surpasses Annual Forecasts as Borrowing Costs Moderate", slug: "corporate-bond-issuance-surpasses-forecasts", writer_name: "Michael Stratford", image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=600&q=80" },
      { title: "Wealth Advisory Firms Report Influx of Retail Capital into Index Dividend Funds", slug: "wealth-advisory-retail-capital-index-dividend", writer_name: "Sarah Jenkins", image: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=600&q=80" },
    ],
    technology: [
      { title: "Space Exploration Consortium Prepares Crewed Lunar Gateway Logistics Mission", slug: "space-exploration-consortium-lunar-gateway", writer_name: "James O'Connor", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80" },
      { title: "Quantum Computing Lab Announces High-Fidelity Two-Qubit Room-Temp Gate", slug: "quantum-computing-high-fidelity-gate", writer_name: "Rakshan", image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80" },
      { title: "Federal Trade Commission Publishes New Guidelines for AI Algorithmic Transparency", slug: "ftc-guidelines-ai-algorithmic-transparency", writer_name: "David Chen", image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80" },
      { title: "Open-Source Foundation Releases Comprehensive Zero-Trust Security Architecture", slug: "open-source-zero-trust-architecture", writer_name: "Elena Rostova", image: "https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?auto=format&fit=crop&w=600&q=80" },
    ],
    industries: [
      { title: "Commercial Real Estate Debt Refinancing Clears Hurdle Amid Regional Bank Strength", slug: "commercial-real-estate-refinancing-clears", writer_name: "Sophia Martinez", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80" },
      { title: "Clean Hydrogen Pipeline Network Receives Federal Regulatory Right-of-Way Approvals", slug: "hydrogen-pipeline-regulatory-approvals", writer_name: "Elena Rostova", image: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80" },
      { title: "Next-Gen Bioengineered Fibers Commercialized for Industrial and High-Performance Wear", slug: "bioengineered-fibers-commercialized-industrial", writer_name: "Chloe Dubois", image: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80" },
      { title: "Automated Precision Agriculture Equipment Reduces Water and Fertilizer Waste by 40%", slug: "precision-agriculture-reduces-waste", writer_name: "David Chen", image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80" },
    ],
    leaders: [
      { title: "Annual Executive Roundtable: C-Suite Priorities on Supply Chain and AI Integration", slug: "executive-roundtable-c-suite-priorities-ai", writer_name: "Sarah Jenkins", image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80" },
      { title: "Chief Technology Officers Outline Strategy for Enterprise Multi-Cloud Resilience", slug: "cto-strategy-enterprise-multi-cloud", writer_name: "Michael Chang", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" },
      { title: "Boardroom Governance Reforms Accelerate Accountability on Data Privacy and Security", slug: "boardroom-governance-reforms-data-privacy", writer_name: "James O'Connor", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80" },
      { title: "Executive Mentorship Initiatives Drive Retention Across High-Impact STEM Sectors", slug: "executive-mentorship-initiatives-retention", writer_name: "Chloe Dubois", image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80" },
    ],
  };

  const handleCategoryMouseEnter = (categoryId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredCategory(categoryId);
  };

  const handleCategoryMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredCategory(null);
    }, 180);
  };

  return (
    <header className={`w-full bg-white ${isMenuOpen ? "border-b-0" : "border-b border-gray-200"} sticky top-0 z-50 shadow-sm font-sans md:transition-all md:duration-300 md:ease-out will-change-[height]`}>
      {/* Top Header Bar */}
      <div
        className={`w-full px-3 flex items-center justify-between relative z-20 border-b border-gray-200 transition-[height] duration-200 ease-out ${isCompact ? "h-12 min-[1280px]:h-12" : "h-16 md:h-20 min-[1280px]:h-[90px]"
          }`}
      >
        {/* Left Menu Toggle Button pinned to the far left */}
        <div className="flex items-center justify-start flex-1 flex-shrink-0">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`p-1 text-gray-800 transition-colors focus:outline-none flex items-center justify-center`}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? (
              <X className="text-gray-800 w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
            ) : (
              <Menu className="text-gray-800 w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Center Florida 24 Brand Logo */}
        <div className="flex-1 flex justify-center items-center pointer-events-none absolute left-0 right-0">
          <a href="/" className="pointer-events-auto flex items-center justify-center py-1" aria-label="Florida 24 Home">
            {isCompact ? (
              <img
                src="/images/scroll-logo.svg"
                alt="Florida 24"
                className="h-6 sm:h-7 md:h-8 w-auto object-contain transition-all duration-200"
              />
            ) : (
              <img
                src="/images/logo.svg"
                alt="Florida 24 News Network"
                className="h-8 sm:h-10 md:h-11 min-[1280px]:h-13 w-auto object-contain transition-all duration-200"
              />
            )}
          </a>
        </div>

        {/* Right Actions: NEWSLETTER SIGNUP | Login Icon | Search Icon */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 text-[10px] font-bold uppercase tracking-wide text-gray-800 flex-1 flex-shrink-0 min-w-max relative z-10">
          <a
            href="/newsletters"
            className={`transition-all duration-300 ease-out bg-[#ce1126] text-white px-4 py-2 hover:bg-[#a00c1c] hidden sm:inline whitespace-nowrap ${isCompact ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
          >
            NEWSLETTER SIGNUP
          </a>
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="relative flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#b01753] hover:opacity-90 text-white font-bold text-xs md:text-sm shadow-sm transition-all focus:outline-none cursor-pointer select-none"
                aria-label="User profile menu"
              >
                <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name || "Profile"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (user.name?.[0] || user.email[0] || "U").toUpperCase()
                  )}
                </div>
                {/* Online status indicator green dot */}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#10b981] rounded-full border-2 border-white ring-1 ring-white/50 z-10"></span>
              </button>

              {/* Profile Dropdown Popup (matching screenshot) */}
              {profileMenuOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-64 bg-white rounded-lg shadow-[0_12px_32px_rgba(0,0,0,0.18)] border border-gray-100 z-50 py-2.5 normal-case">
                  {/* User details header */}
                  <div className="px-4 pb-2.5 border-b border-gray-100 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#b01753] text-white font-bold text-sm flex items-center justify-center overflow-hidden flex-shrink-0">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        (user.name?.[0] || user.email[0] || "U").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-gray-900 text-sm leading-snug truncate">
                        {user.name || user.email.split("@")[0]}
                      </div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5 truncate lowercase">
                        {user.email}
                      </div>
                    </div>
                  </div>

                  {/* Action items */}
                  <div className="py-1">
                    {user.role !== "admin" && (
                      <a
                        href={
                          user.role === "writer"
                            ? "/writer"
                            : "/reader"
                        }
                        onClick={() => setProfileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 text-xs md:text-sm font-semibold hover:bg-gray-50 transition-colors ${user.role === "writer" ? "text-blue-600 hover:text-blue-700" : "text-gray-800 hover:text-[#ce1126]"
                          }`}
                      >
                        {user.role === "writer" ? (
                          <PenTool className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                        ) : (
                          <BookOpen className="w-4 h-4 text-emerald-600 flex-shrink-0" strokeWidth={2} />
                        )}
                        <span>
                          {user.role === "writer"
                            ? "Author Workspace"
                            : "Readers Dashboard"}
                        </span>
                      </a>
                    )}

                    {user.role === "admin" && (
                      <a
                        href="/admin"
                        onClick={() => setProfileMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-xs md:text-sm font-bold text-[#ce1126] hover:bg-gray-50 transition-colors text-left cursor-pointer"
                      >
                        <Shield className="w-4 h-4 text-[#ce1126] flex-shrink-0" strokeWidth={2.5} />
                        <span>Editor Control Panel</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setProfileModalOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs md:text-sm font-semibold text-gray-800 hover:bg-gray-50 hover:text-[#ce1126] transition-colors text-left cursor-pointer"
                    >
                      <User className="w-4 h-4 text-slate-500 flex-shrink-0" strokeWidth={2} />
                      <span>Profile Settings</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-100 my-1"></div>

                  {/* Sign Out Terminal */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs md:text-sm font-semibold text-gray-800 hover:bg-red-50 hover:text-[#ce1126] transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-slate-500 flex-shrink-0" strokeWidth={2} />
                    <span>Sign Out Terminal</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              href="/login"
              className="p-1 text-gray-800 hover:text-[#ce1126] transition-colors flex items-center justify-center"
              aria-label="Sign in / Profile"
            >
              <User className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
            </a>
          )}
          <a
            href="/search"
            className="p-1 text-gray-800 hover:text-[#ce1126] transition-colors flex items-center justify-center"
            aria-label="Search Florida 24"
          >
            <Search className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
          </a>
        </div>
      </div>

      {/* Mobile/Tablet Responsive Category Nav */}
      <nav className="lg:hidden bg-white border-b border-gray-200">
        <div className="px-3 py-2 overflow-x-auto whitespace-nowrap scrollbar-hide overscroll-x-contain touch-pan-x">
          <div className="inline-flex items-center gap-5 text-[13px] font-bold text-gray-800 pr-6">
            {activeCategories.map((cat) => (
              <a
                key={cat.name}
                href={cat.href}
                className={`transition-colors shrink-0 whitespace-nowrap inline-block hover:text-[#ce1126] py-0.5 ${pathname === cat.href ? "text-[#ce1126] border-b-2 border-[#ce1126]" : ""}`}
              >
                {cat.name}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Secondary Category Sub-Nav */}
      <nav 
        onMouseLeave={handleCategoryMouseLeave}
        className={`hidden lg:block bg-white ${isMenuOpen ? "border-b-0" : "border-b border-gray-200"} transition-all duration-300 ease-out relative z-10 ${isCompact ? "shadow-sm" : ""}`}
      >
        {/* Desktop Mega Menu Background Panel (from Hamburger Toggle) */}
        {isMenuOpen && (
          <div className="absolute left-0 top-full w-full bg-white shadow-xl min-h-[390px] z-40">
            {/* Mega Menu Footer */}
            <div className="max-w-[1440px] mx-auto px-8 absolute bottom-8 left-0 right-0">
              <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
                <div className="flex items-center space-x-4">
                  <span className="text-[#ce1126] font-black uppercase tracking-wider">FOLLOW US</span>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">X</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">INSTAGRAM</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">FACEBOOK</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">LINKEDIN</a>
                </div>

                {/* Right Bottom Corner: My Account and Login/Logout */}
                <div className="flex items-center gap-3">
                  <a
                    href={
                      user?.role === "admin"
                        ? "/admin"
                        : user?.role === "writer"
                        ? "/writer"
                        : "/reader"
                    }
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 bg-gray-100 hover:bg-gray-200 border border-gray-200 transition-colors"
                  >
                    My Account
                  </a>
                  {user ? (
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#ce1126] hover:bg-[#b00f20] transition-colors cursor-pointer"
                    >
                      Log Out
                    </button>
                  ) : (
                    <a
                      href="/login"
                      className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-gray-900 hover:bg-black transition-colors"
                    >
                      Login
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Hover Mega Menu (4 Recent Articles + Subcategories) */}
        {!isMenuOpen && hoveredCategory && (
          <div
            onMouseEnter={() => {
              if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
                hoverTimeoutRef.current = null;
              }
            }}
            onMouseLeave={handleCategoryMouseLeave}
            className="absolute left-0 top-full w-full bg-white shadow-2xl border-b-2 border-[#ce1126] border-t border-gray-100 z-50 py-6 animate-in fade-in duration-150"
          >
            <div className="max-w-[1440px] mx-auto px-6 grid grid-cols-12 gap-6">
              {/* Left Column: Subcategories (col-span-3) */}
              <div className="col-span-3 border-r border-gray-200 pr-6">
                <div className="text-[13px] font-black uppercase tracking-[0.14em] text-[#ce1126] mb-3">
                  {navCategories.find((c) => c.id === hoveredCategory)?.name}
                </div>
                <ul className="space-y-2 text-[13px] font-semibold text-gray-800">
                  {(megaMenuData[hoveredCategory] || []).map((sub) => (
                    <li key={sub.name}>
                      <a href={sub.href} className="hover:text-[#ce1126] transition-colors block py-0.5">
                        {sub.name}
                      </a>
                    </li>
                  ))}
                  <li className="pt-2">
                    <a
                      href={navCategories.find((c) => c.id === hoveredCategory)?.href || "#"}
                      className="text-[#ce1126] hover:underline font-bold text-[12px] uppercase tracking-wider block"
                    >
                      View All Articles &rarr;
                    </a>
                  </li>
                </ul>
              </div>

              {/* Right Column: 4 Recent Articles (col-span-9) */}
              <div className="col-span-9">
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
                  LATEST IN {navCategories.find((c) => c.id === hoveredCategory)?.name?.toUpperCase()}
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {(categoryHoverArticlesFallback[hoveredCategory] || categoryHoverArticlesFallback["world"] || []).slice(0, 4).map((art, idx) => (
                    <a key={idx} href={`/news/${art.slug}`} className="group block space-y-2">
                      <div className="aspect-[16/10] bg-gray-100 overflow-hidden rounded-sm">
                        <img
                          src={art.image}
                          alt={art.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h4 className="text-[13px] font-bold leading-snug text-gray-900 group-hover:text-[#ce1126] transition-colors line-clamp-3">
                        {art.title}
                      </h4>
                      <p className="text-[9px] uppercase tracking-[0.12em] text-gray-500 font-author">
                        <span className="font-normal font-author">By </span>
                        <span className="font-bold font-author">{art.writer_name}</span>
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div
          className={`max-w-[1440px] mx-auto px-3 flex items-start justify-center transition-all duration-300 ease-out py-1 text-[12px] min-[1280px]:py-2 min-[1280px]:text-[16px] font-bold text-[#1e1e1e] tracking-normal`}
        >
          <div className={`flex items-start relative z-50 transition-all duration-300 ease-out ${isMenuOpen ? "space-x-8 md:space-x-12 lg:space-x-16" : "space-x-4 md:space-x-6"}`}>
            {activeCategories.map((cat) => {
              const subCategories = megaMenuData[cat.id] || [];
              return (
                <div 
                  key={cat.name} 
                  className="relative"
                  onMouseEnter={() => handleCategoryMouseEnter(cat.id)}
                >
                  <a
                    href={cat.href}
                    className={`transition-colors py-1 block whitespace-nowrap ${pathname === cat.href ? "text-[#ce1126] border-b-2 border-[#ce1126]" : "hover:text-[#ce1126]"}`}
                  >
                    {cat.name}
                  </a>
                  {isMenuOpen && subCategories.length > 0 && (
                    <div className="absolute left-0 top-full mt-4 w-[130px] pr-2">
                      <ul className="space-y-3 text-[13px] font-medium text-gray-800">
                        {subCategories.map((sub) => (
                          <li key={sub.name}>
                            <a href={sub.href} className="hover:text-[#ce1126] transition-colors block leading-tight break-words">
                              {sub.name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile/Tablet Mega Menu Overlay Dropdown */}
      {isMenuOpen && (
        <div className="lg:hidden w-full bg-white shadow-xl max-h-[85vh] overflow-y-auto">
          <div className="px-4 py-4 divide-y divide-gray-100">
            {/* Mobile Drawer Account / Profile Section */}
            <div className="pb-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#b01753] text-white font-bold text-xs flex items-center justify-center overflow-hidden">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        (user.name?.[0] || user.email[0] || "U").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 text-xs truncate">
                        {user.name || user.email}
                      </div>
                      <div className="text-[10px] text-gray-400 capitalize">
                        {user.role} Account
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <a
                  href="/login"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#10141e] text-white text-xs font-bold uppercase tracking-wider rounded-none hover:bg-black transition-colors"
                >
                  <User size={15} />
                  <span>Sign In / Profile</span>
                </a>
              )}
            </div>

            {activeCategories.map((cat) => {
              const subCategories = megaMenuData[cat.id] || [];
              const isOpen = openMobileCategories.includes(cat.id);

              return (
                <div key={cat.name} className="py-2.5">
                  {subCategories.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => toggleMobileCategory(cat.id)}
                      className="w-full flex items-center justify-between py-1.5 text-left text-[14px] font-black text-gray-900 uppercase tracking-wide hover:text-[#ce1126] transition-colors cursor-pointer select-none"
                    >
                      <span>{cat.name}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#ce1126]" : ""
                        }`}
                      />
                    </button>
                  ) : (
                    <a
                      href={cat.href}
                      className="w-full flex items-center justify-between py-1.5 text-left text-[14px] font-black text-gray-900 uppercase tracking-wide hover:text-[#ce1126] transition-colors"
                    >
                      <span>{cat.name}</span>
                    </a>
                  )}

                  {isOpen && subCategories.length > 0 && (
                    <div className="mt-2 pl-3 border-l-2 border-[#ce1126] py-1">
                      <ul className="space-y-2 text-[14px] font-medium text-gray-700">
                        {subCategories.map((sub) => (
                          <li key={sub.name}>
                            <a
                              href={sub.href}
                              className="hover:text-[#ce1126] transition-colors block py-0.5"
                            >
                              {sub.name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bottom Footer Section Mobile */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col gap-4 text-xs">
              <div className="flex flex-col space-y-3">
                <span className="text-[#ce1126] font-black uppercase tracking-wider">FOLLOW US</span>
                <div className="flex space-x-4">
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">X</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">INSTAGRAM</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">FACEBOOK</a>
                  <a href="#" className="font-bold text-gray-900 hover:text-[#ce1126]">LINKEDIN</a>
                </div>
              </div>

              {/* Mobile Right/Bottom Corner: My Account and Login/Logout */}
              <div className="flex items-center gap-3 pt-2">
                <a
                  href={
                    user?.role === "admin"
                      ? "/admin"
                      : user?.role === "writer"
                      ? "/writer"
                      : "/reader"
                  }
                  className="flex-1 py-2 text-center text-xs font-bold uppercase tracking-wider text-gray-800 bg-gray-100 hover:bg-gray-200 border border-gray-200 transition-colors"
                >
                  My Account
                </a>
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-2 text-center text-xs font-bold uppercase tracking-wider text-white bg-[#ce1126] hover:bg-[#b00f20] transition-colors cursor-pointer"
                  >
                    Log Out
                  </button>
                ) : (
                  <a
                    href="/login"
                    className="flex-1 py-2 text-center text-xs font-bold uppercase tracking-wider text-white bg-gray-900 hover:bg-black transition-colors"
                  >
                    Login
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Settings Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onProfileUpdated={(updated) => {
          setUser((prev) => (prev ? { ...prev, name: updated.name } : null));
        }}
      />
    </header>
  );
}
