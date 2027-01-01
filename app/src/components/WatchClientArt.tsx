"use client";

import { useEffect, useRef } from "react";
import Artplayer from "artplayer";

const SAMPLE_VIDEO = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

export function WatchClientArt() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const player = new Artplayer({
      container,
      url: SAMPLE_VIDEO,
      autoplay: false,
      theme: "#c9fb00",
      fullscreen: true,
      pip: true,
      setting: true,
      playbackRate: true,
      aspectRatio: true,
    });

    return () => {
      player.destroy(false);
    };
  }, []);

  return <div ref={containerRef} className="h-full w-full bg-black" />;
}
