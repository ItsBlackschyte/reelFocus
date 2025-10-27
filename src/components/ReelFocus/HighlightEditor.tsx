"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, Film, Loader2, Sparkles, Wand2 } from "lucide-react";
import { generateHighlightsFromVideo } from "@/ai/flows/generate-highlights-from-video";
import { useToast } from "@/hooks/use-toast";
import type { Highlight } from "@/lib/types";
import { HighlightsList } from "./HighlightsList";
import { VideoPlayer } from "./VideoPlayer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

type HighlightEditorProps = {
  videoFile: File;
  onBack: () => void;
};

export function HighlightEditor({ videoFile, onBack }: HighlightEditorProps) {
  const [videoSrc, setVideoSrc] = useState("");
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const url = URL.createObjectURL(videoFile);
    setVideoSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setIsPreviewing(false);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(videoFile);
      reader.onload = async () => {
        try {
            const videoDataUri = reader.result as string;
            const result = await generateHighlightsFromVideo({ videoDataUri });
            if (result && result.highlights) {
              setHighlights(result.highlights.map((h, i) => ({ ...h, id: `highlight-${i}` })));
              toast({
                title: "Analysis Complete",
                description: `${result.highlights.length} highlights found!`,
              });
            } else {
                throw new Error("AI analysis failed to return highlights.");
            }
        } catch(error) {
            console.error("Analysis failed:", error);
            toast({
                title: "Analysis Failed",
                description: "Could not generate highlights. Please check your API key or try again later.",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
        }
      };
      reader.onerror = (error) => {
        setIsAnalyzing(false);
        throw error;
      }
    } catch (error) {
      console.error("File reading failed:", error);
      toast({
        title: "Error",
        description: "Could not read the video file.",
        variant: "destructive",
      });
      setIsAnalyzing(false);
    }
  };

  const handleHighlightUpdate = (updatedHighlight: Highlight) => {
    setHighlights(highlights.map(h => h.id === updatedHighlight.id ? updatedHighlight : h));
  };
  
  const handleHighlightDelete = (id: string) => {
    setHighlights(highlights.filter(h => h.id !== id));
  };

  const playHighlight = (highlight: Highlight) => {
    if (videoRef.current) {
        setIsPreviewing(false);
        videoRef.current.currentTime = highlight.start;
        videoRef.current.play();
    }
  }

  const togglePreview = () => {
    if (highlights.length > 0) {
      setIsPreviewing(p => !p);
    } else {
      toast({
        title: "No Highlights",
        description: "Analyze the video to generate highlights first.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <VideoPlayer 
          src={videoSrc}
          videoRef={videoRef}
          highlights={highlights}
          isPreviewing={isPreviewing}
          onPreviewEnd={() => setIsPreviewing(false)}
        />
         <Button variant="outline" onClick={onBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4"/>
            Upload another video
        </Button>
      </div>
      <div className="lg:col-span-1">
        <Card className="sticky top-24">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Wand2 className="text-primary"/>
                    Editing Panel
                </CardTitle>
                <CardDescription>
                    Analyze your video to find highlights, then edit and export your reel.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {highlights.length === 0 ? (
                    <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full">
                        {isAnalyzing ? (
                            <Loader2 className="animate-spin mr-2" />
                        ) : (
                            <Sparkles className="mr-2" />
                        )}
                        {isAnalyzing ? "Analyzing..." : "Find Highlights with AI"}
                    </Button>
                ) : (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <Button onClick={togglePreview} variant={isPreviewing ? "secondary" : "default"} className="flex-1">
                                <Film className="mr-2" />
                                {isPreviewing ? "Stop Preview" : "Preview Reel"}
                            </Button>
                            <Button variant="outline" className="flex-1">
                                <Download className="mr-2" />
                                Export
                            </Button>
                        </div>
                        <HighlightsList
                            highlights={highlights}
                            onUpdate={handleHighlightUpdate}
                            onDelete={handleHighlightDelete}
                            onPlay={playHighlight}
                            videoDuration={videoRef.current?.duration || 0}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
