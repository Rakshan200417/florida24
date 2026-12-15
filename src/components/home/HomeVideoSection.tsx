import React from "react";
import pool from "@/lib/db";

interface VideoItem {
  id?: number;
  slot_number: number;
  title: string;
  video_url: string;
  platform: string;
  thumbnail_url: string;
  duration?: string;
  active: boolean | number;
}

async function getActiveVideos(): Promise<VideoItem[]> {
  try {
    const [rows]: any = await pool.query(
      "SELECT * FROM shorts_reels WHERE active = 1 ORDER BY slot_number ASC"
    );
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    return [];
  }
}

export default async function HomeVideoSection() {
  const activeVideos = await getActiveVideos();

  // If all slots are inactive, don't show the video widget
  if (activeVideos.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      {/* Header spanning 100% of column width from vertical border to vertical border */}
      <div className="w-full flex items-center px-3 lg:px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-[12px] sm:text-[13px] font-black tracking-[0.14em] text-[#111111] uppercase font-din">
          SEGMENTS
        </h2>
      </div>

      <div className="w-full px-3 lg:px-4 py-4">
        <ul className="space-y-4">
          {activeVideos.map((video, idx) => (
            <li
              key={video.id || video.slot_number || idx}
              className={idx > 0 ? "pt-4 border-t border-gray-100" : ""}
            >
              <a
                href={video.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 group block cursor-pointer"
              >
                <div className="w-[80px] h-[55px] bg-gray-200 shrink-0 overflow-hidden relative">
                  {video.thumbnail_url && (
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                    <div className="w-6 h-6 rounded-full bg-[#d32f2f] flex items-center justify-center shadow">
                      <div className="w-0 h-0 border-t-[3px] border-l-[5px] border-b-[3px] border-transparent border-l-white ml-0.5"></div>
                    </div>
                  </div>
                </div>
                <h3 className="text-[13.5px] font-bold leading-[1.2] text-[#111111] group-hover:text-[#ce1126] transition-colors font-din mt-0.5 line-clamp-3 overflow-hidden text-ellipsis break-words">
                  {video.title}
                </h3>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
