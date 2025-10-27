"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Highlight } from "@/lib/types";

type VideoPlayerProps = {
  src: string;
  videoRef: RefObject<HTMLVideoElement>;
  highlights: Highlight[];
  isPreviewing: boolean;
  onPreviewEnd: () => void;
};

export function VideoPlayer({ src, videoRef, highlights, isPreviewing, onPreviewEnd }: VideoPlayerProps) {
  const [currentHighlightIndex, setCurrentHighlightIndex] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (isPreviewing && highlights.length > 0) {
        const currentHighlight = highlights[currentHighlightIndex];
        if (currentHighlight && video.currentTime >= currentHighlight.end) {
          if (currentHighlightIndex < highlights.length - 1) {
            // Play next highlight
            const nextIndex = currentHighlightIndex + 1;
            setCurrentHighlightIndex(nextIndex);
            video.currentTime = highlights[nextIndex].start;
            video.play();
          } else {
            // End of preview
            video.pause();
            onPreviewEnd();
          }
        }
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [videoRef, isPreviewing, highlights, currentHighlightIndex, onPreviewEnd]);

  useEffect(() => {
    const video = videoRef.current;
    if (isPreviewing && video && highlights.length > 0) {
      setCurrentHighlightIndex(0);
      video.currentTime = highlights[0].start;
      video.play();
    } else if (video) {
        video.pause();
    }
  }, [isPreviewing, videoRef, highlights]);

  return (
    <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl ring-1 ring-border">
      {src ? (
        <video
            key={src}
            ref={videoRef}
            controls={!isPreviewing}
            className="w-full h-full"
            preload="metadata"
        >
            <source src={src} />
        </video>
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
            <p className="text-muted-foreground">Video loading...</p>
        </div>
      )}
    </div>
  );
}
