"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export default function PrivacyConsentModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // User consent toggles for customized view
  const [preferences, setPreferences] = useState({
    storage: true,
    ads: true,
    geolocation: false,
    devices: true,
  });

  useEffect(() => {
    try {
      const consent = localStorage.getItem("f24_privacy_consent_agreed");
      if (!consent) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore SSR or storage restrictions
    }

    const handleReopen = () => setIsOpen(true);
    window.addEventListener("openPrivacyPreferences", handleReopen);
    return () => window.removeEventListener("openPrivacyPreferences", handleReopen);
  }, []);

  const handleAgreeAll = () => {
    try {
      localStorage.setItem("f24_privacy_consent_agreed", "true");
      localStorage.setItem("f24_privacy_preferences", JSON.stringify({
        storage: true,
        ads: true,
        geolocation: true,
        devices: true,
      }));
    } catch {
      // storage error
    }
    setIsOpen(false);
  };

  const handleSaveCustomized = () => {
    try {
      localStorage.setItem("f24_privacy_consent_agreed", "true");
      localStorage.setItem("f24_privacy_preferences", JSON.stringify(preferences));
    } catch {
      // storage error
    }
    setIsOpen(false);
  };

  const toggleSection = (id: string) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="w-full max-w-[660px] bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 sm:p-8 pb-7 text-[#222222] font-sans my-auto mb-12 sm:mb-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-consent-title"
      >
        <h2 
          id="privacy-consent-title"
          className="text-[22px] sm:text-[24px] font-bold text-center text-[#111111] mb-4 font-sans tracking-tight"
        >
          We value your privacy
        </h2>

        <div className="text-[13px] sm:text-[13.5px] leading-[1.55] text-[#444444] space-y-3 mb-6">
          <p>
            We use cookies and other technologies to store and access personal data on your device (such as IP addresses and unique identifiers) to keep the site reliable and secure, tailor your experience, measure site performance and present relevant offers and advertisements, as described in our{" "}
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">privacy policy</a>{" "}
            and{" "}
            <a href="/cookies" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">cookie policy</a>.
          </p>
          <p>
            Some of our partners process personal data on the basis of legitimate interest. You can object to such processing at any time. Please click &ldquo;Customize&rdquo; to view our list of 56 partners and the purposes for which consent is required.
          </p>
          <p>
            You don&apos;t have to consent in order to view the information on this site, but if you don&apos;t consent, some personalisation of content and advertising won&apos;t be available. Your choices on this site will be applied only to this site. You can change your settings at any time by using the link at the bottom of the page to reopen the Privacy Preferences and manage your settings.
          </p>
        </div>

        {/* Expandable Policy Sections */}
        <div className="border-t border-gray-200 divide-y divide-gray-200 mb-6 text-[13px]">
          {/* Item 1 */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("storage")}
              className="w-full py-3 flex items-center justify-between gap-3 text-left font-bold text-gray-900 hover:text-black group cursor-pointer"
            >
              <span className="flex-1">Store and/or access information on a device</span>
              <ChevronDown className={`w-4 h-4 shrink-0 min-w-[16px] min-h-[16px] text-gray-500 transition-transform ${expandedSection === "storage" ? "rotate-180" : ""}`} />
            </button>
            {expandedSection === "storage" && (
              <div className="pb-3 text-xs text-gray-600 leading-relaxed pl-1">
                Cookies, device or similar online identifiers (e.g. login-based identifiers, randomly assigned identifiers, network based identifiers) together with other information (e.g. browser type and info, language, screen size, supported technologies etc.) can be stored or read on your device to recognise it each time it connects to an app or to a website.
                {isCustomizing && (
                  <div className="mt-2 flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="pref-storage"
                      checked={preferences.storage} 
                      onChange={(e) => setPreferences({ ...preferences, storage: e.target.checked })}
                      className="rounded text-blue-600 w-4 h-4" 
                    />
                    <label htmlFor="pref-storage" className="text-xs font-semibold text-gray-700">Allow storage & access</label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Item 2 */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("ads")}
              className="w-full py-3 flex items-center justify-between gap-3 text-left font-bold text-gray-900 hover:text-black group cursor-pointer"
            >
              <span className="flex-1">Personalised advertising and content, advertising and content measurement, audience research and services development</span>
              <ChevronDown className={`w-4 h-4 shrink-0 min-w-[16px] min-h-[16px] text-gray-500 transition-transform ${expandedSection === "ads" ? "rotate-180" : ""}`} />
            </button>
            {expandedSection === "ads" && (
              <div className="pb-3 text-xs text-gray-600 leading-relaxed pl-1">
                Advertising and content can be personalised based on your profile. Your activity on this service can be used to build or improve a profile about you for personalised advertising and content. Advertising and content performance can be measured. Insights about the audiences who saw the ads and content can be derived.
                {isCustomizing && (
                  <div className="mt-2 flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="pref-ads"
                      checked={preferences.ads} 
                      onChange={(e) => setPreferences({ ...preferences, ads: e.target.checked })}
                      className="rounded text-blue-600 w-4 h-4" 
                    />
                    <label htmlFor="pref-ads" className="text-xs font-semibold text-gray-700">Allow personalised ads & measurement</label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Item 3 */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("geolocation")}
              className="w-full py-3 flex items-center justify-between gap-3 text-left font-bold text-gray-900 hover:text-black group cursor-pointer"
            >
              <span className="flex-1">Use precise geolocation data</span>
              <ChevronDown className={`w-4 h-4 shrink-0 min-w-[16px] min-h-[16px] text-gray-500 transition-transform ${expandedSection === "geolocation" ? "rotate-180" : ""}`} />
            </button>
            {expandedSection === "geolocation" && (
              <div className="pb-3 text-xs text-gray-600 leading-relaxed pl-1">
                With your consent, your precise geolocation (within a radius of less than 500 metres) may be used in support of the purposes explained in this notice.
                {isCustomizing && (
                  <div className="mt-2 flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="pref-geo"
                      checked={preferences.geolocation} 
                      onChange={(e) => setPreferences({ ...preferences, geolocation: e.target.checked })}
                      className="rounded text-blue-600 w-4 h-4" 
                    />
                    <label htmlFor="pref-geo" className="text-xs font-semibold text-gray-700">Allow precise geolocation</label>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Item 4 */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("devices")}
              className="w-full py-3 flex items-center justify-between gap-3 text-left font-bold text-gray-900 hover:text-black group cursor-pointer"
            >
              <span className="flex-1">Identify devices based on information actively requested</span>
              <ChevronDown className={`w-4 h-4 shrink-0 min-w-[16px] min-h-[16px] text-gray-500 transition-transform ${expandedSection === "devices" ? "rotate-180" : ""}`} />
            </button>
            {expandedSection === "devices" && (
              <div className="pb-3 text-xs text-gray-600 leading-relaxed pl-1">
                With your consent, certain characteristics specific to your device might be requested and used to distinguish it from other devices (such as installed fonts or plugins) in support of the purposes explained in this notice.
                {isCustomizing && (
                  <div className="mt-2 flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="pref-dev"
                      checked={preferences.devices} 
                      onChange={(e) => setPreferences({ ...preferences, devices: e.target.checked })}
                      className="rounded text-blue-600 w-4 h-4" 
                    />
                    <label htmlFor="pref-dev" className="text-xs font-semibold text-gray-700">Allow device identification</label>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4 pt-2">
          {!isCustomizing ? (
            <>
              <button
                type="button"
                onClick={() => setIsCustomizing(true)}
                className="w-full max-w-[200px] py-2.5 px-6 border-2 border-[#2563eb] text-[#2563eb] hover:bg-blue-50 font-bold text-[14px] rounded-lg transition-colors text-center cursor-pointer"
              >
                Customize
              </button>
              <button
                type="button"
                onClick={handleAgreeAll}
                className="w-full max-w-[200px] py-2.5 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-[14px] rounded-lg transition-colors shadow-sm text-center cursor-pointer"
              >
                Agree
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setIsCustomizing(false)}
                className="w-full max-w-[200px] py-2.5 px-6 border border-gray-300 text-gray-700 hover:bg-gray-100 font-bold text-[14px] rounded-lg transition-colors text-center cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveCustomized}
                className="w-full max-w-[200px] py-2.5 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-[14px] rounded-lg transition-colors shadow-sm text-center cursor-pointer"
              >
                Save Preferences
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
