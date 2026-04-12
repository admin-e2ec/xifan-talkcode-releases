import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { FolderOpen, Copy, Check } from "lucide-react";
import { useToast } from "./ui/Toast";
import { useTranslation } from "../hooks/useTranslation";
import { Toggle } from "./ui/toggle";
import { ModelUsageLog } from "./ui/ModelUsageLog";

export default function DeveloperSection() {
  const { t } = useTranslation();
  const [debugEnabled, setDebugEnabled] = useState(false);
  const [logPath, setLogPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadDebugState();
  }, []);

  const loadDebugState = async () => {
    try {
      setIsLoading(true);
      const state = await window.electronAPI.getDebugState();
      setDebugEnabled(state.enabled);
      setLogPath(state.logPath);
    } catch (error) {
      console.error("Failed to load debug state:", error);
      toast({
        title: t.developer.debugLogging.toast.errorLoading,
        description: t.developer.debugLogging.toast.errorLoadingDesc,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleDebug = async () => {
    if (isToggling) return;

    try {
      setIsToggling(true);
      const newState = !debugEnabled;
      const result = await window.electronAPI.setDebugLogging(newState);

      if (!result.success) {
        throw new Error(result.error || "Failed to update debug logging");
      }

      setDebugEnabled(newState);
      await loadDebugState();

      toast({
        title: newState ? t.developer.debugLogging.toast.enabled : t.developer.debugLogging.toast.disabled,
        description: newState
          ? t.developer.debugLogging.toast.enabledDesc
          : t.developer.debugLogging.toast.disabledDesc,
        variant: "success",
      });
    } catch (error) {
      toast({
        title: t.common.error,
        description: t.developer.debugLogging.toast.toggleError(String(error)),
        variant: "destructive",
      });
    } finally {
      setIsToggling(false);
    }
  };

  const handleOpenLogsFolder = async () => {
    try {
      const result = await window.electronAPI.openLogsFolder();
      if (!result.success) {
        throw new Error(result.error || "Failed to open folder");
      }
    } catch (error) {
      toast({
        title: t.common.error,
        description: t.developer.debugLogging.toast.openFolderError(String(error)),
        variant: "destructive",
      });
    }
  };

  const handleCopyPath = async () => {
    if (!logPath) return;

    try {
      await navigator.clipboard.writeText(logPath);
      setCopiedPath(true);
      toast({
        title: t.developer.debugLogging.toast.copied,
        description: t.developer.debugLogging.toast.copiedDesc,
        variant: "success",
        duration: 2000,
      });
      setTimeout(() => setCopiedPath(false), 2000);
    } catch (error) {
      toast({
        title: t.developer.debugLogging.toast.copyFailed,
        description: t.developer.debugLogging.toast.copyFailedDesc,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="mb-5">
        <h3 className="text-[15px] font-semibold text-foreground tracking-tight">{t.developer.debugLogging.title}</h3>
        <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
          {t.developer.debugLogging.desc}
        </p>
      </div>

      {/* Debug Toggle */}
      <div className="rounded-xl border border-border/60 dark:border-border-subtle bg-card dark:bg-surface-2 divide-y divide-border/40 dark:divide-border-subtle">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between gap-6">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-medium text-foreground">{t.developer.debugLogging.enabled}</p>
                <div
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    debugEnabled ? "bg-success" : "bg-muted-foreground/30"
                  }`}
                />
              </div>
              <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
                {debugEnabled
                  ? t.developer.debugLogging.enabledDesc
                  : t.developer.debugLogging.disabledDesc}
              </p>
            </div>
            <div className="shrink-0">
              <Toggle
                checked={debugEnabled}
                onChange={handleToggleDebug}
                disabled={isLoading || isToggling}
              />
            </div>
          </div>
        </div>

        {/* Log Path — only when active */}
        {debugEnabled && logPath && (
          <div className="px-5 py-4">
            <p className="text-[11px] font-medium text-muted-foreground/60 uppercase tracking-wider mb-2">
              {t.developer.debugLogging.currentLogFile}
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-[11px] text-muted-foreground font-mono break-all leading-relaxed bg-muted/30 dark:bg-surface-raised/30 px-3 py-2 rounded-lg border border-border/30">
                {logPath}
              </code>
              <Button
                onClick={handleCopyPath}
                variant="ghost"
                size="sm"
                className="shrink-0 h-8 w-8 p-0"
              >
                {copiedPath ? (
                  <Check className="h-3.5 w-3.5 text-success" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Actions */}
        {debugEnabled && (
          <div className="px-5 py-4">
            <Button onClick={handleOpenLogsFolder} variant="outline" size="sm" className="w-full">
              <FolderOpen className="mr-2 h-3.5 w-3.5" />
              {t.developer.debugLogging.openFolder}
            </Button>
          </div>
        )}
      </div>

      {/* What gets logged */}
      <div>
        <div className="mb-5">
          <h3 className="text-[15px] font-semibold text-foreground tracking-tight">
            {t.developer.debugLogging.whatGetsLogged}
          </h3>
        </div>
        <div className="rounded-xl border border-border/60 dark:border-border-subtle bg-card dark:bg-surface-2">
          <div className="px-5 py-4">
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {[
                t.developer.debugLogging.items.audioProcessing,
                t.developer.debugLogging.items.apiRequests,
                t.developer.debugLogging.items.ffmpegOperations,
                t.developer.debugLogging.items.systemDiagnostics,
                t.developer.debugLogging.items.transcriptionPipeline,
                t.developer.debugLogging.items.errorDetails,
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <div className="h-1 w-1 rounded-full bg-muted-foreground/30 shrink-0" />
                  <span className="text-[12px] text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance note — conditional */}
      {debugEnabled && (
        <div className="rounded-xl border border-warning/20 bg-warning/5 dark:bg-warning/10">
          <div className="px-5 py-4">
            <p className="text-[12px] text-muted-foreground leading-relaxed">
              <span className="font-medium text-warning">{t.common.note}</span> — {t.developer.debugLogging.performanceNote}
            </p>
          </div>
        </div>
      )}

      {/* Sharing instructions — conditional */}
      {debugEnabled && (
        <div>
          <div className="mb-5">
            <h3 className="text-[15px] font-semibold text-foreground tracking-tight">
              {t.developer.debugLogging.sharingLogsTitle}
            </h3>
          </div>
          <div className="rounded-xl border border-border/60 dark:border-border-subtle bg-card dark:bg-surface-2">
            <div className="px-5 py-4">
              <div className="space-y-2">
                {[
                  t.developer.debugLogging.sharingSteps.step1,
                  t.developer.debugLogging.sharingSteps.step2,
                  t.developer.debugLogging.sharingSteps.step3,
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="shrink-0 text-[11px] font-mono text-muted-foreground/40 mt-0.5 w-4 text-right">
                      {i + 1}
                    </span>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground/40 mt-4 pt-3 border-t border-border/20">
                {t.developer.debugLogging.logsPrivacy}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Model Usage Log */}
      <div className="mt-6">
        <ModelUsageLog maxRecords={100} />
      </div>
    </div>
  );
}
