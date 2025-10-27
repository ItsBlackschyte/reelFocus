"use client";

import { Clapperboard, Cog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiKeyDialog } from "./ApiKeyDialog";

export function Header() {
  return (
    <header className="border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Clapperboard className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight font-headline">
              ReelFocus
            </h1>
          </div>
          <ApiKeyDialog>
            <Button variant="ghost" size="icon">
              <Cog className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Button>
          </ApiKeyDialog>
        </div>
      </div>
    </header>
  );
}
