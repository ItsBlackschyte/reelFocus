"use client";

import { useState } from "react";
import { Header } from "@/components/ReelFocus/Header";
import { VideoUpload } from "@/components/ReelFocus/VideoUpload";
import { HighlightEditor } from "@/components/ReelFocus/HighlightEditor";

export default function Home() {
  const [videoSource, setVideoSource] = useState<File | string | null>(null);

  const handleVideoSelect = (source: File | string) => {
    setVideoSource(source);
  };

  const handleBack = () => {
    setVideoSource(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          {!videoSource ? (
            <VideoUpload onVideoSelect={handleVideoSelect} />
          ) : (
            <HighlightEditor videoSource={videoSource} onBack={handleBack} />
          )}
        </div>
      </main>
    </div>
  );
}