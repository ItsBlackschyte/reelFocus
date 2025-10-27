"use client";

import { UploadCloud } from "lucide-react";
import { useCallback, type DragEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";

type VideoUploadProps = {
  onVideoSelect: (file: File) => void;
};

export function VideoUpload({ onVideoSelect }: VideoUploadProps) {
  const { toast } = useToast();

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

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.classList.remove("border-primary", "bg-primary/10");
      handleFileChange(event.dataTransfer.files);
    },
    [onVideoSelect]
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
        <CardHeader className="text-center">
            <CardTitle>Upload Your Video</CardTitle>
            <CardDescription>Select a video file from your computer to get started.</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
            <div
                className="relative block w-full rounded-lg border-2 border-dashed border-border p-12 text-center hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer transition-colors"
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
        </CardContent>
    </Card>
  );
}
