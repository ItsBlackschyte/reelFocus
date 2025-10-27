"use client";

import { useState, useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";

const API_KEY_STORAGE_KEY = "genkit-api-key";
const API_PROVIDER_STORAGE_KEY = "genkit-api-provider";

export function ApiKeyDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [keyType, setKeyType] = useState("default");
  const [apiKey, setApiKey] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const storedProvider = localStorage.getItem(API_PROVIDER_STORAGE_KEY);
      const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (storedProvider === "custom" && storedKey) {
        setKeyType("custom");
        setApiKey(storedKey);
      } else {
        setKeyType("default");
        setApiKey("");
      }
    }
  }, [open]);

  const handleSave = () => {
    if (keyType === "custom") {
      if (!apiKey.trim()) {
        toast({
          title: "Error",
          description: "API Key cannot be empty.",
          variant: "destructive",
        });
        return;
      }
      localStorage.setItem(API_PROVIDER_STORAGE_KEY, "custom");
      localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    } else {
      localStorage.removeItem(API_PROVIDER_STORAGE_KEY);
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
    toast({
      title: "Settings Saved",
      description: "Your API key settings have been updated.",
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>API Key Configuration</DialogTitle>
          <DialogDescription>
            Manage your API key for generative AI services. You can use the
            default key or provide your own.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <RadioGroup value={keyType} onValueChange={setKeyType}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="default" id="r1" />
              <Label htmlFor="r1">Use Default App Key</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="custom" id="r2" />
              <Label htmlFor="r2">Use Custom API Key</Label>
            </div>
          </RadioGroup>
          {keyType === "custom" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="api-key" className="text-right">
                API Key
              </Label>
              <Input
                id="api-key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="col-span-3"
                placeholder="Enter your API key"
                type="password"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
