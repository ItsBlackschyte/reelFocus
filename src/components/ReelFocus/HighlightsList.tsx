import type { Highlight } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HighlightItem } from "./HighlightItem";
import { Separator } from "@/components/ui/separator";

type HighlightsListProps = {
  highlights: Highlight[];
  onUpdate: (highlight: Highlight) => void;
  onDelete: (id: string) => void;
  onPlay: (highlight: Highlight) => void;
  videoDuration: number;
};

export function HighlightsList({ highlights, onUpdate, onDelete, onPlay, videoDuration }: HighlightsListProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold tracking-tight">Detected Highlights</h3>
        <span className="text-sm text-muted-foreground">{highlights.length} clips</span>
      </div>
      <Separator />
      <ScrollArea className="h-[calc(100vh-28rem)] sm:h-[40vh] lg:h-[calc(100vh-32rem)] pr-4">
        <div className="space-y-3">
          {highlights.map((highlight, index) => (
            <HighlightItem
              key={highlight.id}
              highlight={highlight}
              index={index}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onPlay={onPlay}
              videoDuration={videoDuration}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
