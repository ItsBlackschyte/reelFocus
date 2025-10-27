"use client";

import { UploadCloud, Link } from "lucide-react";
import { useCallback, type DragEvent, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type VideoUploadProps = {
  onVideoSelect: (file: File | string) => void;
};

export function VideoUpload({ onVideoSelect }: VideoUploadProps) {
  const { toast } = useToast();
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("video/")) {
        onVideoSelect(file);
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please select a valid video file.",
          variant: "destructive",
        });
      }
    }
  };

  const handleYoutubeUrlSubmit = () => {
    if (youtubeUrl.trim()) {
      // Basic validation for youtube url
      if (youtubeUrl.includes("youtube.com") || youtubeUrl.includes("youtu.be")) {
        onVideoSelect(youtubeUrl);
      } else {
        toast({
          title: "Invalid YouTube URL",
          description: "Please enter a valid YouTube video link.",
          variant: "destructive",
        });
      }
    }
  }

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.classList.remove("border-primary", "bg-primary/10");
      handleFileChange(event.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);
  
  const onDragEnter = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.add("border-primary", "bg-primary/10");
  }, []);

  const onDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.classList.remove("border-primary", "bg-primary/10");
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl">
        <CardContent className="p-6">
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">
                  <UploadCloud className="mr-2" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="youtube">
                  <Link className="mr-2" />
                  YouTube Link
                </TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <div
                    className="relative block w-full rounded-lg border-2 border-dashed border-border p-12 text-center hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer transition-colors mt-4"
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    onDragEnter={onDragEnter}
                    onDragLeave={onDragLeave}
                    onClick={() => document.getElementById('video-upload')?.click()}
                    role="button"
                    aria-label="Upload video"
                >
                    <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                    <span className="mt-2 block text-lg font-semibold text-foreground">
                    Upload a video
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                    Drag and drop, or click to browse
                    </span>
                    <input
                    id="video-upload"
                    name="video-upload"
                    type="file"
                    className="sr-only"
                    accept="video/*"
                    onChange={(e) => handleFileChange(e.target.files)}
                    />
                </div>
              </TabsContent>
              <TabsContent value="youtube">
                  <div className="mt-4 p-8 text-center space-y-4">
                    <Link className="mx-auto h-12 w-12 text-muted-foreground" />
                     <span className="mt-2 block text-lg font-semibold text-foreground">
                      Enter a YouTube video link
                    </span>
                    <div className="flex w-full items-center space-x-2">
                      <Input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleYoutubeUrlSubmit()}
                      />
                      <Button onClick={handleYoutubeUrlSubmit}>Analyze</Button>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">Note: Video analysis from URL is experimental and may not work for all videos.</p>
                  </div>
              </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
  );
}