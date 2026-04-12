import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import {
  AlertTriangle,
  Database,
  Key,
  Mic,
  Brain,
  Trash2,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import TitleBar from "./TitleBar";
import { ConfirmDialog } from "./ui/dialog";
import { useTranslation } from "../hooks/useTranslation";

interface ExistingUserData {
  hasData: boolean;
  database: boolean;
  envFile: boolean;
  whisperModels: string[];
  parakeetModels: string[];
  llmModels: string[];
}

interface ExistingDataScreenProps {
  data: ExistingUserData;
  onReset: () => void;
  onKeep: () => void;
}

export default function ExistingDataScreen({
  data,
  onReset,
  onKeep,
}: ExistingDataScreenProps) {
  const { t } = useTranslation();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    setIsResetting(true);
    try {
      const result = await (window as any).electronAPI?.resetAllUserData?.();
      if (result?.success) {
        onReset();
      } else {
        setIsResetting(false);
        alert(t.existingData.resetFailed);
      }
    } catch {
      setIsResetting(false);
      alert(t.existingData.resetFailed);
    }
  };

  const dataItems = [
    { show: data.database, icon: Database, label: t.existingData.database },
    { show: data.envFile, icon: Key, label: t.existingData.apiKeys },
    {
      show: data.whisperModels.length > 0,
      icon: Mic,
      label: `${t.existingData.whisperModels} (${data.whisperModels.length})`,
    },
    {
      show: data.parakeetModels.length > 0,
      icon: Mic,
      label: `${t.existingData.parakeetModels} (${data.parakeetModels.length})`,
    },
    {
      show: data.llmModels.length > 0,
      icon: Brain,
      label: `${t.existingData.llmModels} (${data.llmModels.length})`,
    },
  ].filter((item) => item.show);

  return (
    <div
      className="h-screen flex flex-col bg-background"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <ConfirmDialog
        open={showResetConfirm}
        onOpenChange={setShowResetConfirm}
        title={t.existingData.resetConfirmTitle}
        description={t.existingData.resetConfirmDescription}
        confirmText={t.existingData.resetConfirmButton}
        cancelText={t.common.cancel}
        onConfirm={handleReset}
        variant="destructive"
      />

      {/* Title Bar */}
      <div className="flex-shrink-0 z-10">
        <TitleBar
          showTitle={true}
          className="bg-background backdrop-blur-xl border-b border-border shadow-sm"
        />
      </div>

      {/* Content */}
      <div className="flex-1 px-6 md:px-12 py-8 overflow-y-auto flex items-center justify-center">
        <div className="max-w-lg w-full">
          <Card className="bg-card/80 backdrop-blur-2xl border border-white/10 dark:border-white/5 shadow-xl rounded-2xl overflow-hidden">
            <CardContent className="p-8 md:p-10">
              <div className="space-y-6">
                {/* Icon + Title */}
                <div className="text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-7 h-7 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground tracking-tight">
                      {t.existingData.title}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      {t.existingData.description}
                    </p>
                  </div>
                </div>

                {/* Data Items */}
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {t.existingData.foundItems}
                  </p>
                  <div className="rounded-lg border border-border-subtle bg-surface-1 divide-y divide-border-subtle">
                    {dataItems.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 px-4 py-2.5"
                      >
                        <div className="w-7 h-7 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0">
                          <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                        <span className="text-sm text-foreground">
                          {item.label}
                        </span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 ml-auto flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-2">
                  <Button
                    onClick={() => setShowResetConfirm(true)}
                    variant="outline"
                    className="w-full h-10 rounded-xl text-sm"
                    disabled={isResetting}
                  >
                    {isResetting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.existingData.resetting}
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        {t.existingData.resetButton}
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={onKeep}
                    className="w-full h-10 rounded-xl text-sm"
                    disabled={isResetting}
                  >
                    <ArrowRight className="w-4 h-4" />
                    {t.existingData.keepButton}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
