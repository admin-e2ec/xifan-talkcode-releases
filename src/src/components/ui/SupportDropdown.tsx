import React, { useState, useEffect } from "react";
import { Button } from "./button";
import { HelpCircle, Mail, Bug } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./dropdown-menu";
import { cn } from "../lib/utils";
import { useTranslation } from "../../hooks/useTranslation";

interface SupportDropdownProps {
  className?: string;
}

export default function SupportDropdown({ className }: SupportDropdownProps) {
  const { t } = useTranslation();
  const [appVersion, setAppVersion] = useState<string>("0.9.0");

  // Load app version on mount
  useEffect(() => {
    const fetchVersion = async () => {
      try {
        const result = await window.electronAPI?.getAppVersion?.();
        if (result?.version) {
          setAppVersion(result.version);
        }
      } catch (error) {
        console.error("Failed to fetch app version:", error);
      }
    };
    fetchVersion();
  }, []);
  const handleContactSupport = async () => {
    try {
      const result = await window.electronAPI?.openExternal("mailto:tech-support01@e2ec.biz");
      if (!result?.success) {
        console.error("Failed to open email client:", result?.error);
        // Fallback: try opening the email as a web URL
        await window.electronAPI?.openExternal(
          "https://mail.google.com/mail/?view=cm&to=tech-support01@e2ec.biz"
        );
      }
    } catch (error) {
      console.error("Error opening email client:", error);
    }
  };

  const handleSubmitBug = async () => {
    try {
      const result = await window.electronAPI?.openExternal(
        "https://github.com/e2ec-it/xifan-talkcode-releases/issues"
      );
      if (!result?.success) {
        console.error("Failed to open GitHub issues:", result?.error);
      }
    } catch (error) {
      console.error("Error opening GitHub issues:", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "text-foreground/70 hover:text-foreground hover:bg-foreground/10",
            className
          )}
        >
          <HelpCircle size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-popover border border-border shadow-lg">
        <DropdownMenuItem
          onClick={handleContactSupport}
          className="cursor-pointer hover:bg-muted focus:bg-muted"
        >
          <Mail className="mr-2 h-4 w-4" />
          {t.support.contactSupport}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleSubmitBug}
          className="cursor-pointer hover:bg-muted focus:bg-muted"
        >
          <Bug className="mr-2 h-4 w-4" />
          {t.support.submitBug}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5 text-xs text-muted-foreground font-mono">
          Version {appVersion}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
