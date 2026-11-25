"use client";

import React, { useState, useEffect, useRef } from "react";
import { Headphones, Play, Pause, X, ChevronDown, ChevronUp } from "lucide-react";

interface ArticleAudioPlayerProps {
  title: string;
  deck?: string;
  content?: string;
}

export default function ArticleAudioPlayer({ title, deck, content }: ArticleAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showFloatingPlayer, setShowFloatingPlayer] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Extract plain text for reading
  const cleanContent = React.useMemo(() => {
    let raw = `${title}. `;
    if (deck) raw += `${deck}. `;
    if (content) {
      const stripped = content.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
      raw += stripped;
    }
    return raw;
  }, [title, deck, content]);

  // Estimate total reading duration in seconds (standard news narration ~150 wpm = 2.5 words/sec)
  const totalDurationSeconds = React.useMemo(() => {
    const wordCount = cleanContent.split(/\s+/).filter(Boolean).length;
    return Math.max(60, Math.round(wordCount / 2.5));
  }, [cleanContent]);

  const estimatedMinutes = Math.max(1, Math.round(totalDurationSeconds / 60));

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartSpeaking = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Audio narration is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanContent);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick best natural English voice if available
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      (v) => v.lang.startsWith("en") && (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Samantha") || v.name.includes("Daniel"))
    ) || voices.find((v) => v.lang.startsWith("en"));

    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentTime(0);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
    setShowFloatingPlayer(true);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= totalDurationSeconds) {
          return totalDurationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handlePause = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleResume = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalDurationSeconds) return totalDurationSeconds;
          return prev + 1;
        });
      }, 1000);
    }
  };

  const handleToggle = () => {
    if (isPlaying) {
      handlePause();
    } else if (isPaused) {
      handleResume();
    } else {
      handleStartSpeaking();
    }
  };

  const handleClose = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setIsPaused(false);
    setShowFloatingPlayer(false);
    setCurrentTime(0);
  };

  const progressPercent = Math.min(100, (currentTime / totalDurationSeconds) * 100);

  return (
    <>
      {/* ── Inline Byline Trigger Button (Matching Image 4) ── */}
      <button
        type="button"
        onClick={handleToggle}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-[12px] font-bold text-gray-800 transition-all shadow-sm cursor-pointer ml-auto"
        title="Listen to this article with AI Journalist narration"
      >
        <Headphones className={`w-3.5 h-3.5 ${isPlaying ? "text-[#2563eb] animate-pulse" : "text-gray-600"}`} />
        <span>{isPlaying ? `Pause (${estimatedMinutes} min)` : `Listen (${estimatedMinutes} min)`}</span>
      </button>

      {/* ── Floating Modern Audio Player (Matching Image 4) ── */}
      {showFloatingPlayer && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] w-[94%] max-w-[560px] bg-white rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.22)] border border-gray-200 p-3.5 animate-in slide-in-from-bottom duration-300">
          {!isCollapsed ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                {/* Equalizer animation */}
                <div className="flex items-center gap-1 h-6 pl-1 flex-shrink-0">
                  <span className={`w-1 bg-[#2563eb] rounded-full transition-all duration-300 ${isPlaying ? "h-5 animate-bounce" : "h-2"}`}></span>
                  <span className={`w-1 bg-[#2563eb] rounded-full transition-all duration-300 ${isPlaying ? "h-3 animate-bounce delay-100" : "h-3"}`}></span>
                  <span className={`w-1 bg-[#2563eb] rounded-full transition-all duration-300 ${isPlaying ? "h-6 animate-bounce delay-200" : "h-4"}`}></span>
                  <span className={`w-1 bg-[#2563eb] rounded-full transition-all duration-300 ${isPlaying ? "h-4 animate-bounce delay-75" : "h-2"}`}></span>
                </div>

                {/* Article Info */}
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                    FLORIDA 24 AUDIO • AI JOURNALIST
                  </div>
                  <h4 className="text-[13px] font-bold text-gray-900 truncate">
                    {title}
                  </h4>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleToggle}
                    className="w-9 h-9 rounded-full bg-[#0c4a6e] hover:bg-[#075985] text-white flex items-center justify-center transition-transform hover:scale-105 shadow cursor-pointer"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCollapsed(true)}
                    className="p-1 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    title="Collapse"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="p-1 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrubber & Duration */}
              <div className="flex items-center gap-2.5 pt-1 px-1">
                <span className="text-[10px] font-mono font-bold text-gray-400 w-8 text-right">
                  {formatTime(currentTime)}
                </span>
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-[#2563eb] rounded-full transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <span className="text-[10px] font-mono font-bold text-gray-400 w-8">
                  {formatTime(totalDurationSeconds)}
                </span>
              </div>
            </div>
          ) : (
            /* Collapsed mini pill */
            <div className="flex items-center justify-between gap-3 px-1 py-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-green-500 animate-ping" : "bg-gray-400"}`}></span>
                <span className="text-xs font-bold text-gray-800 truncate">
                  AI Journalist: {title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggle}
                  className="w-7 h-7 rounded-full bg-[#0c4a6e] text-white flex items-center justify-center cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsCollapsed(false)}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
