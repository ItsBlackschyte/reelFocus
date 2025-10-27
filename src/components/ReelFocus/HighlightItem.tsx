"use client";

import { useState, useEffect } from "react";
import type { Highlight } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Play, Trash2 } from "lucide-react";
import { Slider } from "@/components/ui/slider";

type HighlightItemProps = {
  highlight: Highlight;
  index: number;
  onUpdate: (highlight: Highlight) => void;
  onDelete: (id: string) => void;
  onPlay: (highlight: Highlight) => void;
  videoDuration: number;
};

export function HighlightItem({ highlight, index, onUpdate, onDelete, onPlay, videoDuration }: HighlightItemProps) {
  const [start, setStart] = useState(highlight.start);
  const [end, setEnd] = useState(highlight.end);
  
  useEffect(() => {
    setStart(highlight.start);
    setEnd(highlight.end);
  }, [highlight]);

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newStart = parseFloat(e.target.value);
    if (!isNaN(newStart)) {
      if (newStart < 0) newStart = 0;
      if (newStart >= end) newStart = end - 0.1;
      setStart(newStart);
      onUpdate({ ...highlight, start: newStart });
    }
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newEnd = parseFloat(e.target.value);
    if (!isNaN(newEnd)) {
        if (newEnd > videoDuration) newEnd = videoDuration;
        if (newEnd <= start) newEnd = start + 0.1;
        setEnd(newEnd);
        onUpdate({ ...highlight, end: newEnd });
    }
  };

  const handleRangeSliderChange = (value: number[]) => {
    const [newStart, newEnd] = value;
    setStart(newStart);
    setEnd(newEnd);
    onUpdate({ ...highlight, start: newStart, end: newEnd });
  }

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return "00:00.00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const milliseconds = Math.round((time - Math.floor(time)) * 100);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="bg-card/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex justify-between items-center">
          <p className="font-semibold text-sm">Highlight {index + 1}</p>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onPlay(highlight)} aria-label={`Play highlight ${index + 1}`}>
              <Play className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => onDelete(highlight.id)} aria-label={`Delete highlight ${index + 1}`}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>{formatTime(start)}</span>
                <span>{formatTime(end)}</span>
            </div>
            {videoDuration > 0 && (
                 <Slider
                    value={[start, end]}
                    max={videoDuration}
                    step={0.1}
                    onValueChange={handleRangeSliderChange}
                    minStepsBetweenThumbs={0.1}
                />
            )}
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor={`start-${highlight.id}`} className="text-xs">Start (s)</Label>
            <Input id={`start-${highlight.id}`} type="number" value={start.toFixed(2)} onChange={handleStartChange} step="0.1" className="h-8" />
          </div>
          <div>
            <Label htmlFor={`end-${highlight.id}`} className="text-xs">End (s)</Label>
            <Input id={`end-${highlight.id}`} type="number" value={end.toFixed(2)} onChange={handleEndChange} step="0.1" className="h-8" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
