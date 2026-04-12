import { useState, useEffect, useMemo } from "react";
import { Button } from "./ui/button";
import {
  Trash2,
  Settings,
  FileText,
  Mic,
  Download,
  RefreshCw,
  Loader2,
  Sparkles,
  X,
  FileDown,
} from "lucide-react";
import SettingsModal, { SettingsSectionType } from "./SettingsModal";
import TitleBar from "./TitleBar";
import SupportDropdown from "./ui/SupportDropdown";
import TranscriptionItem from "./ui/TranscriptionItem";
import TranscriptionFilter, { FilterState } from "./TranscriptionFilter";
import { ConfirmDialog, AlertDialog } from "./ui/dialog";
import { useDialogs } from "../hooks/useDialogs";
import { useHotkey } from "../hooks/useHotkey";
import { useToast } from "./ui/Toast";
import { useUpdater } from "../hooks/useUpdater";
import { useSettings } from "../hooks/useSettings";
import {
  exportToTxt,
  exportToJson,
  exportToCsv,
  exportToMarkdown,
  downloadFile,
} from "../utils/exportTranscriptions";
import {
  useTranscriptions,
  initializeTranscriptions,
  removeTranscription as removeFromStore,
  clearTranscriptions as clearStoreTranscriptions,
} from "../stores/transcriptionStore";
import { formatHotkeyLabel } from "../utils/hotkeys";
import { useTranslation } from "../hooks/useTranslation";
import { CurrentModelStatus } from "./ui/CurrentModelStatus";

export default function ControlPanel() {
  const { t } = useTranslation();
  const history = useTranscriptions();
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSectionType | undefined>();
  const [aiCTADismissed, setAiCTADismissed] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    source: 'all',
    dateRange: 'all',
    tagIds: [],
  });
  const { hotkey } = useHotkey();
  const { toast } = useToast();
  const { useReasoningModel } = useSettings();

  // Use centralized updater hook to prevent EventEmitter memory leaks
  const {
    status: updateStatus,
    downloadProgress,
    isDownloading,
    isInstalling,
    downloadUpdate,
    installUpdate,
    error: updateError,
  } = useUpdater();

  const {
    confirmDialog,
    alertDialog,
    showConfirmDialog,
    showAlertDialog,
    hideConfirmDialog,
    hideAlertDialog,
  } = useDialogs();

  useEffect(() => {
    loadTranscriptions();
  }, []);

  // Show toast when update is ready
  useEffect(() => {
    if (updateStatus.updateDownloaded && !isDownloading) {
      toast({
        title: t.controlPanel.updateReady,
        description: t.controlPanel.updateReadyDesc,
        variant: "success",
      });
    }
  }, [updateStatus.updateDownloaded, isDownloading, toast, t]);

  // Show toast on update error
  useEffect(() => {
    if (updateError) {
      toast({
        title: t.controlPanel.updateError,
        description: t.controlPanel.updateErrorDesc,
        variant: "destructive",
      });
    }
  }, [updateError, toast, t]);

  const loadTranscriptions = async () => {
    try {
      setIsLoading(true);
      await initializeTranscriptions();
    } catch (error) {
      showAlertDialog({
        title: t.controlPanel.unableToLoad,
        description: t.controlPanel.unableToLoadDesc,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 筛选转录历史
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      // 文本搜索
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        if (!item.text.toLowerCase().includes(query)) {
          return false;
        }
      }

      // 音频源筛选
      if (filters.source !== 'all') {
        if (item.source !== filters.source) {
          return false;
        }
      }

      // 时间范围筛选
      if (filters.dateRange !== 'all') {
        const itemDate = new Date(item.timestamp);
        const now = new Date();
        const diffMs = now.getTime() - itemDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (filters.dateRange === 'today' && diffDays > 1) return false;
        if (filters.dateRange === 'week' && diffDays > 7) return false;
        if (filters.dateRange === 'month' && diffDays > 30) return false;
      }

      // 标签筛选
      if (filters.tagIds.length > 0) {
        const itemTagIds = item.tags?.map(t => t.id) || [];
        // 检查是否至少有一个选中的标签
        const hasMatchingTag = filters.tagIds.some(tagId => itemTagIds.includes(tagId));
        if (!hasMatchingTag) return false;
      }

      return true;
    });
  }, [history, filters]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: t.controlPanel.copied,
        description: t.controlPanel.copiedDesc,
        variant: "success",
        duration: 2000,
      });
    } catch (err) {
      toast({
        title: t.controlPanel.copyFailed,
        description: t.controlPanel.copyFailedDesc,
        variant: "destructive",
      });
    }
  };

  const clearHistory = async () => {
    showConfirmDialog({
      title: t.controlPanel.clearHistory,
      description: t.controlPanel.clearHistoryDesc,
      onConfirm: async () => {
        try {
          const result = await window.electronAPI.clearTranscriptions();
          clearStoreTranscriptions();
          toast({
            title: t.controlPanel.historyCleared,
            description: t.controlPanel.historyClearedDesc(result.cleared),
            variant: "success",
            duration: 3000,
          });
        } catch (error) {
          toast({
            title: t.controlPanel.clearFailed,
            description: t.controlPanel.clearFailedDesc,
            variant: "destructive",
          });
        }
      },
      variant: "destructive",
    });
  };

  const deleteTranscription = async (id: number) => {
    showConfirmDialog({
      title: t.controlPanel.deleteTranscription,
      description: t.controlPanel.deleteTranscriptionDesc,
      onConfirm: async () => {
        try {
          const result = await window.electronAPI.deleteTranscription(id);
          if (result.success) {
            removeFromStore(id);
          } else {
            showAlertDialog({
              title: t.controlPanel.deleteFailed,
              description: t.controlPanel.deleteFailedAlreadyRemoved,
            });
          }
        } catch (error) {
          showAlertDialog({
            title: t.controlPanel.deleteFailed,
            description: t.controlPanel.deleteFailedTryAgain,
          });
        }
      },
      variant: "destructive",
    });
  };

  const handleUpdateClick = async () => {
    if (updateStatus.updateDownloaded) {
      // Show confirmation dialog before installing
      showConfirmDialog({
        title: t.controlPanel.installUpdate,
        description: t.controlPanel.installUpdateDesc,
        onConfirm: async () => {
          try {
            await installUpdate();
          } catch (error) {
            toast({
              title: t.controlPanel.installFailed,
              description: t.controlPanel.installFailedDesc,
              variant: "destructive",
            });
          }
        },
      });
    } else if (updateStatus.updateAvailable && !isDownloading) {
      // Start download
      try {
        await downloadUpdate();
      } catch (error) {
        toast({
          title: t.controlPanel.downloadFailed,
          description: t.controlPanel.downloadFailedDesc,
          variant: "destructive",
        });
      }
    }
  };

  const getUpdateButtonContent = () => {
    if (isInstalling) {
      return (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>{t.controlPanel.installing}</span>
        </>
      );
    }
    if (isDownloading) {
      return (
        <>
          <Loader2 size={14} className="animate-spin" />
          <span>{Math.round(downloadProgress)}%</span>
        </>
      );
    }
    if (updateStatus.updateDownloaded) {
      return (
        <>
          <RefreshCw size={14} />
          <span>{t.controlPanel.installUpdate}</span>
        </>
      );
    }
    if (updateStatus.updateAvailable) {
      return (
        <>
          <Download size={14} />
          <span>{t.controlPanel.updateAvailable}</span>
        </>
      );
    }
    return null;
  };

  const handleExport = (format: 'txt' | 'json' | 'csv' | 'md') => {
    const timestamp = new Date().toISOString().split('T')[0];

    let content = '';
    let filename = '';
    let mimeType = '';

    switch (format) {
      case 'txt':
        content = exportToTxt(filteredHistory);
        filename = `transcriptions-${timestamp}.txt`;
        mimeType = 'text/plain;charset=utf-8';
        break;
      case 'json':
        content = exportToJson(filteredHistory);
        filename = `transcriptions-${timestamp}.json`;
        mimeType = 'application/json;charset=utf-8';
        break;
      case 'csv':
        content = exportToCsv(filteredHistory);
        filename = `transcriptions-${timestamp}.csv`;
        mimeType = 'text/csv;charset=utf-8';
        break;
      case 'md':
        content = exportToMarkdown(filteredHistory);
        filename = `transcriptions-${timestamp}.md`;
        mimeType = 'text/markdown;charset=utf-8';
        break;
    }

    downloadFile(content, filename, mimeType);
    toast({
      title: t.controlPanel.exportSuccess,
      description: t.controlPanel.exportedCount(filteredHistory.length),
      variant: "success",
      duration: 2000,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={hideConfirmDialog}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={confirmDialog.onConfirm}
        variant={confirmDialog.variant}
      />

      <AlertDialog
        open={alertDialog.open}
        onOpenChange={hideAlertDialog}
        title={alertDialog.title}
        description={alertDialog.description}
        onOk={() => {}}
      />

      <TitleBar
        actions={
          <>
            {/* Update button */}
            {!updateStatus.isDevelopment &&
              (updateStatus.updateAvailable ||
                updateStatus.updateDownloaded ||
                isDownloading ||
                isInstalling) && (
                <Button
                  variant={updateStatus.updateDownloaded ? "default" : "outline"}
                  size="sm"
                  onClick={handleUpdateClick}
                  disabled={isInstalling || isDownloading}
                  className="gap-1.5 text-xs"
                >
                  {getUpdateButtonContent()}
                </Button>
              )}
            <SupportDropdown />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSettingsSection(undefined);
                setShowSettings(true);
              }}
              className="text-foreground/70 hover:text-foreground hover:bg-foreground/10"
            >
              <Settings size={16} />
            </Button>
          </>
        }
      />

      <SettingsModal
        open={showSettings}
        onOpenChange={(open) => {
          setShowSettings(open);
          if (!open) setSettingsSection(undefined);
        }}
        initialSection={settingsSection}
      />

      {/* Main content */}
      <div className="p-4">
        <div className="max-w-3xl mx-auto">
          {/* Header row */}
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <FileText size={14} className="text-primary" />
              <h2 className="text-sm font-semibold text-foreground">{t.controlPanel.title}</h2>
              {history.length > 0 && (
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  ({filteredHistory.length}{filteredHistory.length !== history.length && ` / ${history.length}`})
                </span>
              )}
            </div>
            {history.length > 0 && (
              <Button
                onClick={clearHistory}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-[11px] text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 size={12} className="mr-1" />
                {t.controlPanel.clear}
              </Button>
            )}
          </div>

          {/* Current Model Status */}
          <CurrentModelStatus />

          {/* 搜索筛选组件 */}
          {history.length > 0 && (
            <TranscriptionFilter onFilterChange={setFilters} />
          )}

          {/* 导出按钮 */}
          {filteredHistory.length > 0 && (
            <div className="flex items-center gap-2 mb-3 px-1">
              <span className="text-xs text-muted-foreground mr-1">{t.controlPanel.export}</span>
              <Button
                onClick={() => handleExport('txt')}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-foreground/10"
              >
                <FileDown size={12} className="mr-1" />
                TXT
              </Button>
              <Button
                onClick={() => handleExport('json')}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-foreground/10"
              >
                <FileDown size={12} className="mr-1" />
                JSON
              </Button>
              <Button
                onClick={() => handleExport('csv')}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-foreground/10"
              >
                <FileDown size={12} className="mr-1" />
                CSV
              </Button>
              <Button
                onClick={() => handleExport('md')}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-foreground/10"
              >
                <FileDown size={12} className="mr-1" />
                Markdown
              </Button>
            </div>
          )}

          {/* AI Enhancement CTA */}
          {!useReasoningModel && !aiCTADismissed && (
            <div className="mb-3 relative rounded-lg border border-primary/20 bg-primary/5 dark:bg-primary/10 p-3">
              <button
                onClick={() => setAiCTADismissed(true)}
                className="absolute top-2 right-2 p-1 rounded-sm text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <X size={14} />
              </button>
              <div className="flex items-start gap-3 pr-6">
                <div className="shrink-0 w-8 h-8 rounded-md bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
                  <Sparkles size={16} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground mb-0.5">
                    {t.controlPanel.aiCTA.title}
                  </p>
                  <p className="text-[12px] text-muted-foreground mb-2">
                    {t.controlPanel.aiCTA.description}
                  </p>
                  <Button
                    variant="default"
                    size="sm"
                    className="h-7 text-[11px]"
                    onClick={() => {
                      setSettingsSection("aiModels");
                      setShowSettings(true);
                    }}
                  >
                    {t.controlPanel.aiCTA.button}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Content area */}
          <div className="rounded-lg border border-border bg-card/50 dark:bg-card/30 backdrop-blur-sm">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-8">
                <Loader2 size={14} className="animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">{t.controlPanel.loading}</span>
              </div>
            ) : history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-10 h-10 rounded-md bg-muted/50 dark:bg-white/4 flex items-center justify-center mb-3">
                  <Mic size={18} className="text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground mb-3">{t.controlPanel.noTranscriptions}</p>
                <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                  {t.controlPanel.press && <span>{t.controlPanel.press}</span>}
                  <kbd className="inline-flex items-center h-5 px-1.5 rounded-sm bg-surface-1 dark:bg-white/6 border border-border text-[11px] font-mono font-medium">
                    {formatHotkeyLabel(hotkey)}
                  </kbd>
                  <span>{t.controlPanel.toStart}</span>
                </div>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-10 h-10 rounded-md bg-muted/50 dark:bg-white/4 flex items-center justify-center mb-3">
                  <FileText size={18} className="text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">{t.controlPanel.noMatching}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.controlPanel.adjustFilters}</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50 max-h-[calc(100vh-180px)] overflow-y-auto">
                {filteredHistory.map((item, index) => (
                  <TranscriptionItem
                    key={item.id}
                    item={item}
                    index={index}
                    total={filteredHistory.length}
                    onCopy={copyToClipboard}
                    onDelete={deleteTranscription}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
