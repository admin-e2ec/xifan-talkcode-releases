import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { ScrollText, FileCheck } from "lucide-react";
import TitleBar from "./TitleBar";
import { ConfirmDialog } from "./ui/dialog";
import { useTranslation } from "../hooks/useTranslation";

interface EulaScreenProps {
  onAccept: () => void;
}

export default function EulaScreen({ onAccept }: EulaScreenProps) {
  const { t } = useTranslation();
  const [showDeclineConfirm, setShowDeclineConfirm] = useState(false);

  const handleDecline = async () => {
    try {
      await (window as any).electronAPI?.appQuit?.();
    } catch {
      window.close();
    }
  };

  return (
    <div
      className="h-screen flex flex-col bg-background"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <ConfirmDialog
        open={showDeclineConfirm}
        onOpenChange={setShowDeclineConfirm}
        title={t.eula.declineTitle}
        description={t.eula.declineDescription}
        confirmText={t.eula.declineConfirm}
        cancelText={t.common.cancel}
        onConfirm={handleDecline}
        variant="destructive"
      />

      {/* Title Bar */}
      <div className="flex-shrink-0 z-10">
        <TitleBar
          showTitle={true}
          className="bg-background backdrop-blur-xl border-b border-border shadow-sm"
        />
      </div>

      {/* Header */}
      <div className="flex-shrink-0 bg-background/80 backdrop-blur-2xl border-b border-white/5 px-6 md:px-12 py-4 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <ScrollText className="w-5 h-5 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold text-foreground tracking-tight">
              {t.eula.title}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t.eula.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable EULA Content */}
      <div className="flex-1 px-6 md:px-12 py-6 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-card/80 backdrop-blur-2xl border border-white/10 dark:border-white/5 shadow-xl rounded-2xl overflow-hidden">
            <CardContent className="p-8 md:p-10">
              <div className="space-y-6">
                {/* Last updated */}
                <p className="text-xs text-muted-foreground/60">
                  {t.eula.lastUpdated}
                </p>

                {/* EULA Sections */}
                {t.eula.sections.map((section, index) => (
                  <div key={index} className="space-y-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {section.heading}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer with Agree/Decline buttons */}
      <div className="flex-shrink-0 bg-background/80 backdrop-blur-2xl border-t border-white/5 px-6 md:px-12 py-3 z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Button
            onClick={() => setShowDeclineConfirm(true)}
            variant="outline"
            className="h-8 px-5 rounded-full text-xs"
          >
            {t.eula.decline}
          </Button>
          <Button
            onClick={onAccept}
            variant="success"
            className="h-8 px-6 rounded-full text-xs"
          >
            <FileCheck className="w-3.5 h-3.5" />
            {t.eula.agree}
          </Button>
        </div>
      </div>
    </div>
  );
}
