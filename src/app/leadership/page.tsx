export const dynamic = "force-dynamic";

import React from "react";
import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LeadershipClient from "@/components/leadership/LeadershipClient";
import { getTeamMembers } from "@/lib/teamService";

export const metadata: Metadata = {
  title: "Leadership & Team - Florida 24 News Network",
  description:
    "Meet the Executive Leadership, Editors, Staff Writers, and Contributors behind Florida 24 News Network.",
};

export default async function LeadershipPage() {
  const members = await getTeamMembers();

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      <Header />
      <div className="flex-1">
        <LeadershipClient members={members} />
      </div>
      <Footer />
    </div>
  );
}
