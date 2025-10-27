"use client";

import { useState } from "react";
import { Header } from "@/components/ReelFocus/Header";
import { VideoUpload } from "@/components/ReelFocus/VideoUpload";
import { HighlightEditor } from "@/components/ReelFocus/HighlightEditor";

export default function Home() {
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const handleVideoSelect = (file: File) => {
    setVideoFile(file);
  };

  const handleBack = () => {
    setVideoFile(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4">
          {!videoFile ? (
            <VideoUpload onVideoSelect={handleVideoSelect} />
          ) : (
            <HighlightEditor videoFile={videoFile} onBack={handleBack} />
          )}
        </div>
      </main>
    </div>
  );
}
