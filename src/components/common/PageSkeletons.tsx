import React from "react";

function SkeletonHeader() {
  return (
    <div className="w-full bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="w-full px-4 h-16 md:h-20 flex items-center justify-between border-b border-gray-100">
        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
        <div className="w-40 md:w-48 h-8 md:h-10 bg-gray-200 rounded animate-pulse" />
        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="hidden lg:flex items-center justify-center gap-3 px-4 py-2.5 max-w-[1440px] mx-auto">
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} className="h-3 w-14 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-[#f5efe6] flex flex-col">
      <SkeletonHeader />
      <main className="max-w-[1400px] w-full mx-auto bg-white px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {/* Hero 3-Column Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-gray-200">
          {/* Left Column */}
          <div className="lg:col-span-3 space-y-5">
            <div className="h-3.5 w-28 bg-gray-200 rounded animate-pulse" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2 pb-4 border-b border-gray-100">
                <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-4/5 bg-gray-200 rounded animate-pulse" />
                <div className="h-2.5 w-24 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>

          {/* Center Lead Feature */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[16/10] w-full bg-gray-200 animate-pulse" />
            <div className="h-7 w-11/12 bg-gray-200 rounded animate-pulse" />
            <div className="h-7 w-3/4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-36 bg-gray-200 rounded animate-pulse" />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-3 space-y-4">
            <div className="h-3.5 w-32 bg-gray-200 rounded animate-pulse" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 items-start pb-3 border-b border-gray-100">
                <div className="w-20 h-14 bg-gray-200 shrink-0 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-full bg-gray-200 rounded animate-pulse" />
                  <div className="h-3.5 w-3/4 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Split Skeleton (US / Europe Style) */}
        <div className="py-8 space-y-4">
          <div className="h-4 w-36 bg-gray-200 rounded animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-6 space-y-3">
              <div className="aspect-[16/10] w-full bg-gray-200 animate-pulse" />
              <div className="h-6 w-10/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            </div>
            <div className="lg:col-span-6 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-4 items-center">
                  <div className="w-[180px] aspect-[16/10] bg-gray-200 shrink-0 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-4/5 bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function CategoryPageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col">
      <SkeletonHeader />
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {/* Category Title */}
        <div className="border-b-2 border-gray-900 pb-3 mb-7">
          <div className="h-8 w-52 bg-gray-200 rounded animate-pulse" />
        </div>

        {/* Top 3 Featured Stories */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-gray-200">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="aspect-[16/10] w-full bg-gray-200 animate-pulse" />
            <div className="h-7 w-11/12 bg-gray-200 rounded animate-pulse" />
            <div className="h-7 w-2/3 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-32 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="space-y-2.5 pb-5 border-b border-gray-100 last:border-b-0">
                <div className="aspect-[16/9] w-full bg-gray-200 animate-pulse" />
                <div className="h-5 w-11/12 bg-gray-200 rounded animate-pulse" />
                <div className="h-3.5 w-3/4 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* More News List */}
        <div className="pt-8 space-y-6">
          <div className="h-4 w-36 bg-gray-200 rounded animate-pulse" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-gray-100">
              <div className="w-full sm:w-64 aspect-[16/10] bg-gray-200 shrink-0 animate-pulse" />
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-10/12 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-4/5 bg-gray-100 rounded animate-pulse" />
                <div className="h-3 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function ArticlePageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col">
      <SkeletonHeader />
      <main className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Article Body Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="h-3.5 w-28 bg-red-100 rounded animate-pulse" />
            <div className="space-y-2.5">
              <div className="h-9 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-9 w-11/12 bg-gray-200 rounded animate-pulse" />
              <div className="h-9 w-2/3 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-5/6 bg-gray-100 rounded animate-pulse" />
            </div>
            <div className="flex items-center gap-3 py-3 border-y border-gray-100">
              <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 bg-gray-200 rounded animate-pulse" />
                <div className="h-3 w-44 bg-gray-100 rounded animate-pulse" />
              </div>
            </div>
            <div className="aspect-[16/9] w-full bg-gray-200 animate-pulse" />
            <div className="space-y-3 pt-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-4 bg-gray-100 rounded animate-pulse ${i % 4 === 3 ? "w-4/5" : "w-full"}`}
                />
              ))}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="h-4 w-36 bg-gray-200 rounded animate-pulse" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2.5 pb-5 border-b border-gray-100">
                <div className="aspect-[16/10] w-full bg-gray-200 animate-pulse" />
                <div className="h-4 w-11/12 bg-gray-200 rounded animate-pulse" />
                <div className="h-3 w-28 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export function LeadershipPageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col">
      <SkeletonHeader />
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        <div className="max-w-3xl space-y-4 mb-10">
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-11 w-80 bg-gray-200 rounded animate-pulse" />
          <div className="h-11 w-60 bg-gray-100 rounded animate-pulse" />
          <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
          <div className="h-4 w-5/6 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-2xl mb-12">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 border border-gray-100 rounded animate-pulse" />
          ))}
        </div>
        <div className="h-6 w-52 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/5] w-full bg-gray-200 animate-pulse" />
              <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-[#f8f9fa] flex flex-col">
      <div className="w-full bg-white border-b border-gray-200 h-16 px-6 flex items-center justify-between">
        <div className="h-7 w-36 bg-gray-200 rounded animate-pulse" />
        <div className="flex items-center gap-3">
          <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse" />
        </div>
      </div>
      <main className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-gray-200 p-5 space-y-3 animate-pulse">
              <div className="h-3 w-28 bg-gray-200 rounded" />
              <div className="h-8 w-16 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-gray-200 p-6 space-y-4">
          <div className="flex gap-4 border-b border-gray-100 pb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 w-full bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      </main>
    </div>
  );
}

export function GenericPageSkeleton() {
  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col">
      <SkeletonHeader />
      <main className="max-w-[1040px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 space-y-6">
        <div className="h-9 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse" />
        <div className="space-y-4 pt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-4 border border-gray-100 space-y-2.5">
              <div className="h-5 w-4/5 bg-gray-200 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-3.5 w-2/3 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function UpcomingPageSkeleton({ pathname }: { pathname: string }) {
  const cleanPath = (pathname || "/").split("?")[0].split("#")[0].toLowerCase();

  if (cleanPath === "/" || cleanPath === "") {
    return <HomePageSkeleton />;
  }
  if (cleanPath.startsWith("/category/")) {
    return <CategoryPageSkeleton />;
  }
  if (cleanPath.startsWith("/news/")) {
    return <ArticlePageSkeleton />;
  }
  if (cleanPath.startsWith("/leadership")) {
    return <LeadershipPageSkeleton />;
  }
  if (
    cleanPath.startsWith("/admin") ||
    cleanPath.startsWith("/writer") ||
    cleanPath.startsWith("/reader")
  ) {
    return <DashboardPageSkeleton />;
  }
  return <GenericPageSkeleton />;
}
