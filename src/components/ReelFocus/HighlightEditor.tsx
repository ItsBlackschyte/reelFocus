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
  videoSource: File | string;
  onBack: () => void;
};

export function HighlightEditor({ videoSource, onBack }: HighlightEditorProps) {
  const [videoSrc, setVideoSrc] = useState("");
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    let url: string;
    if (typeof videoSource === 'string') {
        // We can't directly play a youtube URL in a <video> tag.
        // For now, we will just show a message and not load a player.
        // A more advanced implementation would use a YouTube player component.
        setVideoSrc('');
        toast({
            title: "YouTube Link Received",
            description: "Video analysis from URL is not fully supported for playback. Analyzing content now.",
        });
        handleAnalyze(); // auto-analyze when it's a URL.
    } else {
        url = URL.createObjectURL(videoSource);
        setVideoSrc(url);
    }
    
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoSource]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setIsPreviewing(false);
    
    let videoDataUri: string;
    let contentType: string | undefined;

    if (typeof videoSource === 'string') {
        // This is a simplification. We are assuming the flow can handle a youtube URL.
        // In a real world scenario, you'd likely use a server-side component
        // to download the video from the URL and then pass the data URI.
        videoDataUri = videoSource;
        contentType = 'video/mp4'; // Assuming mp4 for youtube links, though this is a big assumption.
    } else {
        contentType = videoSource.type;
        try {
            const reader = new FileReader();
            reader.readAsDataURL(videoSource as File);
            await new Promise<void>((resolve, reject) => {
                reader.onload = () => {
                    videoDataUri = reader.result as string;
                    resolve();
                };
                reader.onerror = (error) => {
                    reject(error);
                };
            });
        } catch (error) {
            console.error("File reading failed:", error);
            toast({
                title: "Error",
                description: "Could not read the video file.",
                variant: "destructive",
            });
            setIsAnalyzing(false);
            return;
        }
    }

    try {
        // We are asserting videoDataUri is not null here, as it's set in the try block
        const result = await generateHighlightsFromVideo({ videoDataUri: videoDataUri!, contentType });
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
  
  const showAnalyzeButton = typeof videoSource !== 'string' && highlights.length === 0;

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
            Use another video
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
                {showAnalyzeButton ? (
                    <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full">
                        {isAnalyzing ? (
                            <Loader2 className="animate-spin mr-2" />
                        ) : (
                            <Sparkles className="mr-2" />
                        )}
                        {isAnalyzing ? "Analyzing..." : "Find Highlights with AI"}
                    </Button>
                ) : isAnalyzing ? (
                     <Button disabled className="w-full">
                        <Loader2 className="animate-spin mr-2" />
                        Analyzing...
                    </Button>
                ) : (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <Button onClick={togglePreview} variant={isPreviewing ? "secondary" : "default"} className="flex-1" disabled={!videoSrc}>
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
