"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { Search, Menu, X, User, BookOpen, LogOut, PenTool, Shield, ChevronDown } from "lucide-react";
import ProfileModal from "@/components/profile/ProfileModal";
import MarketTickerBar from "@/components/common/MarketTickerBar";

export default function Header({ hideNav }: { hideNav?: boolean } = {}) {
  const pathname = usePathname();
  const isRegistrationPage = pathname === "/registration" || hideNav;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openMobileCategories, setOpenMobileCategories] = useState<string[]>([]);
  const [isCompact, setIsCompact] = useState(false);
  const [user, setUser] = useState<{ id?: number | string; name?: string; role: string; email: string; avatar_url?: string } | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [gmtClock, setGmtClock] = useState<string>("");
  const [liveMegaMenuArticles, setLiveMegaMenuArticles] = useState<
    Record<string, { title: string; deck?: string; slug: string; writer_name: string; image: string }[]>
  >({});
  const fetchedMegaCategoriesRef = useRef<Set<string>>(new Set());
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (window.innerWidth < 768) return;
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

  useEffect(() => {
    const updateGmtClock = () => {
      const now = new Date();
      const datePart = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
      const timePart = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "UTC",
      });
      setGmtClock(`${datePart.toUpperCase()} • ${timePart} GMT`);
    };
    updateGmtClock();
    const timer = setInterval(updateGmtClock, 1000);
    return () => clearInterval(timer);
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
    { id: "legal", name: "Legal", href: "/category/legal" },
    { id: "investigations", name: "Investigations", href: "/category/investigations" },
    { id: "sports", name: "Sports", href: "/category/sports" },
    { id: "ufo-space", name: "UFO & Space", href: "/category/ufo-space" },
    { id: "opinion", name: "Opinion", href: "/category/opinion" },
    { id: "health", name: "Health", href: "/category/health" },
    { id: "education", name: "Education", href: "/category/education" },
    { id: "entertainment", name: "Entertainment", href: "/category/entertainment" },
    { id: "science", name: "Science", href: "/category/science" },
  ];

  const menuCategories = [...navCategories];

  const activeCategories = isMenuOpen ? menuCategories : navCategories;

  const megaMenuData: Record<string, { name: string; href: string }[]> = {
    world: [
      { name: "China", href: "/category/world" },
      { name: "United States", href: "/category/world" },
      { name: "Europe", href: "/category/world" },
      { name: "Britain", href: "/category/world" },
      { name: "Middle East", href: "/category/world" },
      { name: "Africa", href: "/category/world" },
      { name: "Asia", href: "/category/world" },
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
    ],
    leaders: [
      { name: "Business Leaders", href: "/category/business-leaders" },
      { name: "CEO Interviews", href: "/category/ceo-interviews" },
      { name: "Executive Appointments", href: "/category/executive-appointments" },
      { name: "Leadership Strategies", href: "/category/leadership-strategies" },
    ],
    legal: [
      { name: "Courts", href: "/category/courts" },
      { name: "Laws & Regulations", href: "/category/laws-regulations" },
      { name: "Corporate Law", href: "/category/corporate-law" },
      { name: "Legal Affairs", href: "/category/legal-affairs" },
    ],
    investigations: [
      { name: "Investigative Reports", href: "/category/investigative-reports" },
      { name: "Corruption", href: "/category/corruption" },
      { name: "Exposés", href: "/category/exposes" },
      { name: "Public Accountability", href: "/category/public-accountability" },
    ],
    sports: [
      { name: "Football", href: "/category/football" },
      { name: "Cricket", href: "/category/cricket" },
      { name: "Basketball", href: "/category/basketball" },
      { name: "Tennis", href: "/category/tennis" },
    ],
    "ufo-space": [
      { name: "UFO Sightings", href: "/category/ufo-sightings" },
      { name: "UAP Investigations", href: "/category/uap-investigations" },
      { name: "Astronomy", href: "/category/astronomy" },
      { name: "Space Exploration", href: "/category/space-exploration" },
    ],
    opinion: [
      { name: "Editorials", href: "/category/editorials" },
    ],
    health: [],
    education: [],
    entertainment: [],
    science: [],
  };

  const handleCategoryMouseEnter = (categoryId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    if (!(categoryId in megaMenuData)) {
      setHoveredCategory(null);
      return;
    }

    setHoveredCategory(categoryId);

    // Fetch live approved/published articles for this main category from DB
    if (!fetchedMegaCategoriesRef.current.has(categoryId)) {
      fetchedMegaCategoriesRef.current.add(categoryId);
      fetch(`/api/articles/by-category?category=${encodeURIComponent(categoryId)}&limit=4&_t=${Date.now()}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.articles)) {
            setLiveMegaMenuArticles((prev) => ({
              ...prev,
              [categoryId]: data.articles,
            }));
          }
        })
        .catch(() => {
          fetchedMegaCategoriesRef.current.delete(categoryId);
        });
    }
  };

  const handleCategoryMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredCategory(null);
    }, 180);
  };

  return (
    <header className={`w-full bg-white ${isMenuOpen ? "border-b-0" : "border-b border-gray-200"} sticky top-0 z-50 shadow-sm font-sans`}>
      {/* Full-Width Live Market Ticker at Very Top of Site */}
      {!isRegistrationPage && <MarketTickerBar />}

      {/* Top Header Bar (fixed height on mobile so scrolling never vibrates/jitters) */}
      <div
        className={`w-full px-3 flex items-center justify-between relative z-20 border-b border-gray-200 md:transition-[height] md:duration-200 md:ease-out ${isCompact ? "h-14 md:h-12 min-[1280px]:h-12" : "h-14 md:h-16 min-[1280px]:h-[72px]"
          }`}
      >
        {/* Left Menu Toggle Button + Live GMT Clock */}
        <div className="flex items-center justify-start gap-3 flex-1 flex-shrink-0 relative z-10">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1 text-gray-800 hover:text-[#ce1126] transition-colors focus:outline-none flex items-center justify-center"
            aria-label="Toggle navigation sidebar"
          >
            {isMenuOpen ? (
              <X className="text-gray-800 w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
            ) : (
              <Menu className="text-gray-800 w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" strokeWidth={2} />
            )}
          </button>
          {gmtClock && (
            <span className="hidden md:inline-flex items-center text-[10px] xl:text-[11px] font-bold tracking-wider text-gray-600 uppercase tabular-nums whitespace-nowrap border-l border-gray-200 pl-3">
              {gmtClock}
            </span>
          )}
        </div>

        {/* Center Florida 24 Brand Logo (Full Clickable Home Button above side flex containers) */}
        <div className="absolute inset-y-0 left-0 right-0 z-20 flex justify-center items-center pointer-events-none">
          <a
            href="/"
            className="pointer-events-auto flex items-center justify-center h-full px-6 cursor-pointer hover:opacity-90 transition-opacity"
            aria-label="Florida 24 Home"
          >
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

        {/* Right Actions: Search Icon */}
        <div className="flex items-center justify-end gap-2 sm:gap-4 text-[10px] font-bold uppercase tracking-wide text-gray-800 flex-1 flex-shrink-0 min-w-max relative z-10">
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
      {!isRegistrationPage && (
        <nav className="lg:hidden bg-white border-b border-gray-200">
          <div className="px-3 py-2 overflow-x-auto whitespace-nowrap scrollbar-hide overscroll-x-contain touch-pan-x">
            <div className="inline-flex items-center gap-5 text-[13px] font-normal text-gray-800 pr-6">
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
      )}

      {/* Main Secondary Category Sub-Nav */}
      {(!isRegistrationPage || isMenuOpen) && (
        <nav
          onMouseLeave={handleCategoryMouseLeave}
          className={`hidden lg:block bg-white ${isMenuOpen ? "border-b-0" : "border-b border-gray-200"} transition-all duration-300 ease-out relative z-10 ${isCompact ? "shadow-sm" : ""}`}
        >
          {/* Category Hover Mega Menu (Dynamic 1-Col / 2-Col Subcategories without Scroll + 2x2 Compact Horizontal Stories) */}
          {!isMenuOpen && hoveredCategory && hoveredCategory in megaMenuData && (() => {
            const subItems = megaMenuData[hoveredCategory] || [];
            const hasSubcategories = subItems.length > 0;
            const useTwoCols = subItems.length > 5;
            return (
            <div
              onMouseEnter={() => {
                if (hoverTimeoutRef.current) {
                  clearTimeout(hoverTimeoutRef.current);
                  hoverTimeoutRef.current = null;
                }
              }}
              onMouseLeave={handleCategoryMouseLeave}
              className="absolute left-0 top-full w-full bg-[#fafafa] shadow-lg border-b border-gray-200 border-t border-gray-100 z-50 py-5 animate-in fade-in duration-150"
            >
              <div className="max-w-[1240px] mx-auto px-6 grid grid-cols-12 gap-7 items-start">
                {/* Left Column: Shown ONLY for categories that have subcategories (1 col for <=5, 2 cols of 5 rows for >5) */}
                {hasSubcategories && (
                  <div className={`${useTwoCols ? "col-span-4" : "col-span-2"} border-r border-gray-200 pr-5`}>
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3 font-din">
                      SECTIONS
                    </div>
                    <ul
                      className={
                        useTwoCols
                          ? "grid grid-rows-5 grid-flow-col gap-x-6 gap-y-2.5 text-[13px] font-bold text-gray-800"
                          : "space-y-2.5 text-[13px] font-bold text-gray-800"
                      }
                    >
                      {subItems.map((sub) => (
                        <li key={sub.name}>
                          <a
                            href={sub.href}
                            className="hover:text-[#ce1126] transition-colors block leading-snug whitespace-nowrap"
                          >
                            {sub.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Right Column: 4 Recent Articles in Compact 2x2 Horizontal Layout */}
                <div className={hasSubcategories ? (useTwoCols ? "col-span-8" : "col-span-10") : "col-span-12"}>
                  <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3.5 font-din">
                    LATEST IN {navCategories.find((c) => c.id === hoveredCategory)?.name?.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                    {(liveMegaMenuArticles[hoveredCategory] || []).length > 0 ? (
                      (liveMegaMenuArticles[hoveredCategory] || []).slice(0, 4).map((art, idx) => (
                        <a
                          key={art.slug || idx}
                          href={`/news/${art.slug}`}
                          className="group flex items-start gap-3.5 min-w-0"
                        >
                          {art.image ? (
                            <div className="w-[62px] h-[62px] bg-gray-200 overflow-hidden rounded-[2px] shrink-0">
                              <img
                                src={art.image}
                                alt={art.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          ) : null}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-[13.5px] font-bold font-din leading-snug text-gray-900 group-hover:text-[#ce1126] transition-colors truncate">
                              {art.title}
                            </h4>
                            <p className="mt-1 text-[11.5px] leading-[1.38] text-gray-500 font-sans line-clamp-2">
                              {art.deck || `Read the latest Florida 24 coverage and analysis by ${art.writer_name}.`}
                            </p>
                          </div>
                        </a>
                      ))
                    ) : (
                      <div className="col-span-2 py-6 text-xs text-gray-400">
                        No published articles in this category yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            );
          })()}

          {/* Desktop Navigation Bar (Full-Width Edge-to-Edge with Equal Gaps) */}
          <div className="w-full px-4 transition-all duration-300 ease-out font-normal font-din text-[#1e1e1e] tracking-tight py-1">
            <div className="w-full flex items-center justify-between flex-nowrap text-[11px] xl:text-[11.5px] 2xl:text-[12.5px] relative z-30">
              {navCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="relative"
                  onMouseEnter={() => handleCategoryMouseEnter(cat.id)}
                >
                  <a
                    href={cat.href}
                    className={`transition-colors py-1 block whitespace-nowrap ${
                      pathname === cat.href
                        ? "text-[#ce1126] border-b-2 border-[#ce1126] font-semibold"
                        : "hover:text-[#ce1126]"
                    }`}
                  >
                    {cat.name}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Left Sidebar Navigation Drawer (Admin Dark Palette, Hidden Scrollbar, Clean Bottom Actions) */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[70] flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          />
          {/* Sidebar Panel */}
          <aside className="relative z-10 w-[300px] sm:w-[340px] max-w-[85vw] bg-[#111111] text-white h-full shadow-2xl flex flex-col overflow-y-auto scrollbar-hide border-r border-white/10">
            {/* Sidebar Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#111111] sticky top-0 z-10">
              <a href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center">
                <img src="/images/footer-logo.svg" alt="Florida 24" className="h-6 w-auto object-contain" />
              </a>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="p-1 text-gray-400 hover:text-white transition-colors"
                aria-label="Close navigation sidebar"
              >
                <X size={20} />
              </button>
            </div>

            {gmtClock && (
              <div className="px-5 py-2.5 bg-white/5 border-b border-white/10 text-[10px] font-bold tracking-wider text-gray-300 uppercase tabular-nums">
                {gmtClock}
              </div>
            )}

            <div className="px-4 py-4 divide-y divide-white/10 flex-1">
              {/* Sidebar Account / Profile Info (Shown only when logged in; guests use bottom Login / Register) */}
              {user && (
                <div className="pb-3.5">
                  <div className="flex items-center gap-3 px-1">
                    <div className="w-9 h-9 rounded-full bg-[#ce1126] text-white font-bold text-xs flex items-center justify-center overflow-hidden shrink-0 border border-white/15">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        (user.name?.[0] || user.email[0] || "U").toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-white text-xs truncate">
                        {user.name || user.email}
                      </div>
                      <div className="text-[10px] text-gray-400 capitalize">
                        {user.role.replace("_", " ")} Account
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeCategories.map((cat) => {
                const subCategories = megaMenuData[cat.id] || [];
                const isOpen = openMobileCategories.includes(cat.id);
                const isActive = pathname === cat.href;

                return (
                  <div key={cat.name} className="py-2">
                    {subCategories.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => toggleMobileCategory(cat.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-left text-[13px] font-bold uppercase tracking-wide transition-colors cursor-pointer select-none ${
                          isOpen || isActive
                            ? "bg-[#ce1126] text-white"
                            : "text-gray-200 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span>{cat.name}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-white" : "text-gray-400"
                          }`}
                        />
                      </button>
                    ) : (
                      <a
                        href={cat.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-left text-[13px] font-bold uppercase tracking-wide transition-colors ${
                          isActive
                            ? "bg-[#ce1126] text-white"
                            : "text-gray-200 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span>{cat.name}</span>
                      </a>
                    )}

                    {isOpen && subCategories.length > 0 && (
                      <div className="mt-2 ml-3 pl-3 border-l-2 border-[#ce1126] py-1">
                        <ul className="space-y-1.5 text-[13px] font-medium text-gray-300">
                          {subCategories.map((sub) => (
                            <li key={sub.name}>
                              <a
                                href={sub.href}
                                onClick={() => setIsMenuOpen(false)}
                                className="hover:text-[#fccc0d] transition-colors block py-0.5"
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

              {/* Bottom Footer Section */}
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-4 text-xs pb-4">
                <div className="flex flex-col space-y-2.5 px-1">
                  <a
                    href="/leadership"
                    onClick={() => setIsMenuOpen(false)}
                    className="font-bold text-gray-200 hover:text-[#fccc0d] uppercase tracking-wider"
                  >
                    Leadership
                  </a>
                  <span className="text-[#ce1126] font-black uppercase tracking-wider pt-1">FOLLOW US</span>
                  <div className="flex space-x-4">
                    <a href="#" className="font-bold text-gray-300 hover:text-white">X</a>
                    <a href="#" className="font-bold text-gray-300 hover:text-white">INSTAGRAM</a>
                    <a href="#" className="font-bold text-gray-300 hover:text-white">FACEBOOK</a>
                    <a href="#" className="font-bold text-gray-300 hover:text-white">LINKEDIN</a>
                  </div>
                </div>

                {/* Bottom Account Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  {user ? (
                    <>
                      <a
                        href={
                          user.role === "admin"
                            ? "/admin"
                            : ["writer", "staff_writer", "contributor"].includes(user.role)
                              ? "/writer"
                              : "/reader"
                        }
                        onClick={() => setIsMenuOpen(false)}
                        className="flex-1 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-sm transition-colors"
                      >
                        My Account
                      </a>
                      <button
                        onClick={handleLogout}
                        className="flex-1 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white bg-[#ce1126] hover:bg-[#b00f20] rounded-sm transition-colors cursor-pointer"
                      >
                        Log Out
                      </button>
                    </>
                  ) : (
                    <>
                      <a
                        href="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex-1 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-sm transition-colors"
                      >
                        Login
                      </a>
                      <a
                        href="/registration"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex-1 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white bg-[#ce1126] hover:bg-[#b00f20] rounded-sm transition-colors"
                      >
                        Register
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </aside>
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
