import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { RefreshCw, Download, Mic, Shield, FolderOpen, Sun, Moon, Monitor } from "lucide-react";
import { cn } from "./lib/utils";
import MarkdownRenderer from "./ui/MarkdownRenderer";
import MicPermissionWarning from "./ui/MicPermissionWarning";
import MicrophoneSettings from "./ui/MicrophoneSettings";
import MicrophoneCalibration from "./ui/MicrophoneCalibration";
import PermissionCard from "./ui/PermissionCard";
import PasteToolsInfo from "./ui/PasteToolsInfo";
import TranscriptionModelPicker from "./TranscriptionModelPicker";
import { ConfirmDialog, AlertDialog } from "./ui/dialog";
import { useSettings } from "../hooks/useSettings";
import { useDialogs } from "../hooks/useDialogs";
import { useAgentName } from "../utils/agentName";
import { useWhisper } from "../hooks/useWhisper";
import { usePermissions } from "../hooks/usePermissions";
import { useClipboard } from "../hooks/useClipboard";
import { useUpdater } from "../hooks/useUpdater";

import PromptStudio from "./ui/PromptStudio";
import ReasoningModelSelector from "./ReasoningModelSelector";

import { HotkeyInput } from "./ui/HotkeyInput";
import { useHotkeyRegistration } from "../hooks/useHotkeyRegistration";
import { ActivationModeSelector } from "./ui/ActivationModeSelector";
import { Toggle } from "./ui/toggle";
import DeveloperSection from "./DeveloperSection";
import { useTheme } from "../hooks/useTheme";
import { SettingsRow } from "./ui/SettingsSection";
import LanguageSelector from "./ui/LanguageSelector";
import UILanguageSelector from "./ui/UILanguageSelector";
import { useTranslation } from "../hooks/useTranslation";
import TagManager from "./TagManager";

export type SettingsSectionType =
  | "general"
  | "uiLanguage"
  | "transcription"
  | "dictionary"
  | "tags"
  | "aiModels"
  | "agentConfig"
  | "prompts"
  | "permissions"
  | "developer";

interface SettingsPageProps {
  activeSection?: SettingsSectionType;
}

// ── Reusable layout primitives ──────────────────────────────────────

function SettingsPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-border/50 dark:border-border-subtle/70 bg-card/50 dark:bg-surface-2/50 backdrop-blur-sm divide-y divide-border/30 dark:divide-border-subtle/50 ${className}`}
    >
      {children}
    </div>
  );
}

function SettingsPanelRow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`px-4 py-3 ${className}`}>{children}</div>;
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-[13px] font-semibold text-foreground tracking-tight">{title}</h3>
      {description && (
        <p className="text-[11px] text-muted-foreground/80 mt-0.5 leading-relaxed">{description}</p>
      )}
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────

export default function SettingsPage({ activeSection = "general" }: SettingsPageProps) {
  const {
    confirmDialog,
    alertDialog,
    showConfirmDialog,
    showAlertDialog,
    hideConfirmDialog,
    hideAlertDialog,
  } = useDialogs();

  const {
    useLocalWhisper,
    whisperModel,
    localTranscriptionProvider,
    parakeetModel,
    cloudTranscriptionProvider,
    cloudTranscriptionModel,
    cloudTranscriptionBaseUrl,
    cloudReasoningBaseUrl,
    customDictionary,
    useReasoningModel,
    reasoningModel,
    reasoningProvider,
    openaiApiKey,
    anthropicApiKey,
    geminiApiKey,
    groqApiKey,
    dictationKey,
    activationMode,
    setActivationMode,
    preferBuiltInMic,
    selectedMicDeviceId,
    setPreferBuiltInMic,
    setSelectedMicDeviceId,
    enableVad,
    setEnableVad,
    vadSensitivity,
    setVadSensitivity,
    setUseLocalWhisper,
    setWhisperModel,
    setLocalTranscriptionProvider,
    setParakeetModel,
    setCloudTranscriptionProvider,
    setCloudTranscriptionModel,
    setCloudTranscriptionBaseUrl,
    setCloudReasoningBaseUrl,
    setCustomDictionary,
    setUseReasoningModel,
    setReasoningModel,
    setReasoningProvider,
    setOpenaiApiKey,
    setAnthropicApiKey,
    setGeminiApiKey,
    setGroqApiKey,
    customTranscriptionApiKey,
    setCustomTranscriptionApiKey,
    customReasoningApiKey,
    setCustomReasoningApiKey,
    setDictationKey,
    preferredLanguage,
    setPreferredLanguage,
    enablePunctuation,
    setEnablePunctuation,
    punctuationStrength,
    setPunctuationStrength,
    updateTranscriptionSettings,
    updateReasoningSettings,
  } = useSettings();

  const [currentVersion, setCurrentVersion] = useState<string>("");
  const [isRemovingModels, setIsRemovingModels] = useState(false);
  const cachePathHint =
    typeof navigator !== "undefined" && /Windows/i.test(navigator.userAgent)
      ? "%USERPROFILE%\\.cache\\xifan-talkcode\\whisper-models"
      : "~/.cache/xifan-talkcode/whisper-models";

  const {
    status: updateStatus,
    info: updateInfo,
    downloadProgress: updateDownloadProgress,
    isChecking: checkingForUpdates,
    isDownloading: downloadingUpdate,
    isInstalling: installInitiated,
    checkForUpdates,
    downloadUpdate,
    installUpdate: installUpdateAction,
    getAppVersion,
    error: updateError,
  } = useUpdater();

  const isUpdateAvailable =
    !updateStatus.isDevelopment && (updateStatus.updateAvailable || updateStatus.updateDownloaded);

  const whisperHook = useWhisper();
  const permissionsHook = usePermissions(showAlertDialog);
  useClipboard(showAlertDialog);
  const { agentName, setAgentName } = useAgentName();
  const { theme, setTheme } = useTheme();
  const { t, currentLanguage, changeLanguage } = useTranslation();
  const installTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { registerHotkey, isRegistering: isHotkeyRegistering } = useHotkeyRegistration({
    onSuccess: (registeredHotkey) => {
      setDictationKey(registeredHotkey);
    },
    showSuccessToast: false,
    showErrorToast: true,
    showAlert: showAlertDialog,
  });

  const [isUsingGnomeHotkeys, setIsUsingGnomeHotkeys] = useState(false);

  const platform = useMemo(() => {
    if (typeof window !== "undefined" && window.electronAPI?.getPlatform) {
      return window.electronAPI.getPlatform();
    }
    return "linux";
  }, []);

  const [newDictionaryWord, setNewDictionaryWord] = useState("");
  const [transcriptionStrategy, setTranscriptionStrategy] = useState<'auto' | 'local-only' | 'cloud-only'>(
    () => {
      const saved = localStorage.getItem('transcriptionStrategy');
      return (saved as 'auto' | 'local-only' | 'cloud-only') || 'auto';
    }
  );

  const handleStrategyChange = useCallback((newStrategy: 'auto' | 'local-only' | 'cloud-only') => {
    setTranscriptionStrategy(newStrategy);
    localStorage.setItem('transcriptionStrategy', newStrategy);

    showAlertDialog({
      title: t.settings.transcription.strategy?.changeSuccess || '策略已更新',
      description: t.settings.transcription.strategy?.changeSuccessDesc?.(
        t.settings.transcription.strategy?.[newStrategy] || newStrategy
      ) || `已切换为: ${newStrategy}`,
    });
  }, [t, showAlertDialog]);

  const handleAddDictionaryWord = useCallback(() => {
    const word = newDictionaryWord.trim();
    if (word && !customDictionary.includes(word)) {
      setCustomDictionary([...customDictionary, word]);
      setNewDictionaryWord("");
    }
  }, [newDictionaryWord, customDictionary, setCustomDictionary]);

  const handleRemoveDictionaryWord = useCallback(
    (wordToRemove: string) => {
      setCustomDictionary(customDictionary.filter((word) => word !== wordToRemove));
    },
    [customDictionary, setCustomDictionary]
  );

  const [autoStartEnabled, setAutoStartEnabled] = useState(false);
  const [autoStartLoading, setAutoStartLoading] = useState(true);

  useEffect(() => {
    if (platform === "linux") {
      setAutoStartLoading(false);
      return;
    }
    const loadAutoStart = async () => {
      if (window.electronAPI?.getAutoStartEnabled) {
        try {
          const enabled = await window.electronAPI.getAutoStartEnabled();
          setAutoStartEnabled(enabled);
        } catch (error) {
          console.error("Failed to get auto-start status:", error);
        }
      }
      setAutoStartLoading(false);
    };
    loadAutoStart();
  }, [platform]);

  const handleAutoStartChange = async (enabled: boolean) => {
    if (window.electronAPI?.setAutoStartEnabled) {
      try {
        setAutoStartLoading(true);
        const result = await window.electronAPI.setAutoStartEnabled(enabled);
        if (result.success) {
          setAutoStartEnabled(enabled);
        }
      } catch (error) {
        console.error("Failed to set auto-start:", error);
      } finally {
        setAutoStartLoading(false);
      }
    }
  };

  useEffect(() => {
    let mounted = true;

    const timer = setTimeout(async () => {
      if (!mounted) return;

      const version = await getAppVersion();
      if (version && mounted) setCurrentVersion(version);

      if (mounted) {
        whisperHook.checkWhisperInstallation();
      }
    }, 100);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [whisperHook, getAppVersion]);

  useEffect(() => {
    const checkHotkeyMode = async () => {
      try {
        const info = await window.electronAPI?.getHotkeyModeInfo();
        if (info?.isUsingGnome) {
          setIsUsingGnomeHotkeys(true);
          setActivationMode("tap");
        }
      } catch (error) {
        console.error("Failed to check hotkey mode:", error);
      }
    };
    checkHotkeyMode();
  }, [setActivationMode]);

  useEffect(() => {
    if (updateError) {
      showAlertDialog({
        title: t.settings.general.updates.updateError,
        description:
          updateError.message ||
          t.settings.general.updates.downloadFailed,
      });
    }
  }, [updateError, showAlertDialog]);

  useEffect(() => {
    if (installInitiated) {
      if (installTimeoutRef.current) {
        clearTimeout(installTimeoutRef.current);
      }
      installTimeoutRef.current = setTimeout(() => {
        showAlertDialog({
          title: t.settings.general.updates.stillRunning,
          description: t.settings.general.updates.stillRunningDesc,
        });
      }, 10000);
    } else if (installTimeoutRef.current) {
      clearTimeout(installTimeoutRef.current);
      installTimeoutRef.current = null;
    }

    return () => {
      if (installTimeoutRef.current) {
        clearTimeout(installTimeoutRef.current);
        installTimeoutRef.current = null;
      }
    };
  }, [installInitiated, showAlertDialog]);

  const resetAccessibilityPermissions = () => {
    showConfirmDialog({
      title: t.settings.permissions.resetAccessibility,
      description: t.settings.permissions.resetAccessibilityDesc,
      onConfirm: () => {
        permissionsHook.openAccessibilitySettings();
      },
    });
  };

  const handleRemoveModels = useCallback(() => {
    if (isRemovingModels) return;

    showConfirmDialog({
      title: t.settings.developer.data.removeModelsConfirm,
      description: t.settings.developer.data.removeModelsDesc(cachePathHint),
      confirmText: t.settings.developer.data.removeModels,
      variant: "destructive",
      onConfirm: () => {
        setIsRemovingModels(true);
        window.electronAPI
          ?.deleteAllWhisperModels?.()
          .then((result) => {
            if (!result?.success) {
              showAlertDialog({
                title: t.settings.developer.resetFailed,
                description:
                  result?.error || t.common.error,
              });
              return;
            }

            window.dispatchEvent(new Event("xifan-talkcode-models-cleared"));

            showAlertDialog({
              title: t.settings.developer.resetComplete,
              description: t.settings.developer.resetCompleteDesc,
            });
          })
          .catch((error) => {
            showAlertDialog({
              title: t.settings.developer.resetFailed,
              description: error?.message || t.common.error,
            });
          })
          .finally(() => {
            setIsRemovingModels(false);
          });
      },
    });
  }, [isRemovingModels, cachePathHint, showConfirmDialog, showAlertDialog]);

  const renderSectionContent = () => {
    switch (activeSection) {
      // ───────────────────────────────────────────────────
      // GENERAL — Updates, Appearance, Hotkey, Startup, Mic
      // ───────────────────────────────────────────────────
      case "general":
        return (
          <div className="space-y-6">
            {/* Updates */}
            <div>
              <SectionHeader title={t.settings.general.updates.title} />
              <SettingsPanel>
                <SettingsPanelRow>
                  <SettingsRow
                    label={t.settings.general.updates.currentVersion}
                    description={
                      updateStatus.isDevelopment
                        ? t.settings.general.updates.devMode
                        : isUpdateAvailable
                          ? t.settings.general.updates.updateAvailable
                          : t.settings.general.updates.latest
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[13px] tabular-nums text-muted-foreground font-mono">
                        {currentVersion || "..."}
                      </span>
                      {updateStatus.isDevelopment ? (
                        <Badge variant="warning">{t.settings.general.updates.devBadge}</Badge>
                      ) : isUpdateAvailable ? (
                        <Badge variant="success">{t.settings.general.updates.updateBadge}</Badge>
                      ) : (
                        <Badge variant="outline">{t.settings.general.updates.latestBadge}</Badge>
                      )}
                    </div>
                  </SettingsRow>
                </SettingsPanelRow>

                <SettingsPanelRow>
                  <div className="space-y-2.5">
                    <Button
                      onClick={async () => {
                        try {
                          const result = await checkForUpdates();
                          if (result?.updateAvailable) {
                            showAlertDialog({
                              title: t.settings.general.updates.updateAvailableTitle,
                              description: `${t.settings.general.updates.updateAvailableDesc}: v${result.version || t.common.newVersion}`,
                            });
                          } else {
                            showAlertDialog({
                              title: t.settings.general.updates.noUpdates,
                              description: result?.message || t.settings.general.updates.noUpdatesDesc,
                            });
                          }
                        } catch (error: any) {
                          showAlertDialog({
                            title: t.settings.general.updates.checkFailed,
                            description: `${t.settings.general.updates.checkFailedDesc}: ${error.message}`,
                          });
                        }
                      }}
                      disabled={checkingForUpdates || updateStatus.isDevelopment}
                      variant="outline"
                      className="w-full"
                      size="sm"
                    >
                      <RefreshCw
                        size={13}
                        className={`mr-1.5 ${checkingForUpdates ? "animate-spin" : ""}`}
                      />
                      {checkingForUpdates ? t.settings.general.updates.checking : t.settings.general.updates.checkButton}
                    </Button>

                    {isUpdateAvailable && !updateStatus.updateDownloaded && (
                      <div className="space-y-2">
                        <Button
                          onClick={async () => {
                            try {
                              await downloadUpdate();
                            } catch (error: any) {
                              showAlertDialog({
                                title: t.settings.general.updates.downloadFailed,
                                description: `${t.settings.general.updates.downloadFailedDesc}: ${error.message}`,
                              });
                            }
                          }}
                          disabled={downloadingUpdate}
                          variant="success"
                          className="w-full"
                          size="sm"
                        >
                          <Download
                            size={13}
                            className={`mr-1.5 ${downloadingUpdate ? "animate-pulse" : ""}`}
                          />
                          {downloadingUpdate
                            ? `${t.settings.general.updates.downloading}... ${Math.round(updateDownloadProgress)}%`
                            : `${t.settings.general.updates.downloadButton}${updateInfo?.version ? ` v${updateInfo.version}` : ""}`}
                        </Button>

                        {downloadingUpdate && (
                          <div className="h-1 w-full overflow-hidden rounded-full bg-muted/50">
                            <div
                              className="h-full bg-success transition-all duration-200 rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(0, updateDownloadProgress))}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {updateStatus.updateDownloaded && (
                      <Button
                        onClick={() => {
                          showConfirmDialog({
                            title: t.settings.general.updates.installTitle,
                            description: `${t.settings.general.updates.installDesc}${updateInfo?.version ? ` v${updateInfo.version}` : ""}. ${t.settings.general.updates.installNote}`,
                            confirmText: t.settings.general.updates.installButton,
                            onConfirm: async () => {
                              try {
                                await installUpdateAction();
                              } catch (error: any) {
                                showAlertDialog({
                                  title: t.settings.general.updates.installFailed,
                                  description: `${t.settings.general.updates.installFailedDesc}: ${error.message}`,
                                });
                              }
                            },
                          });
                        }}
                        disabled={installInitiated}
                        className="w-full"
                        size="sm"
                      >
                        <RefreshCw
                          size={14}
                          className={`mr-2 ${installInitiated ? "animate-spin" : ""}`}
                        />
                        {installInitiated ? t.settings.general.updates.restarting : t.settings.general.updates.installButton}
                      </Button>
                    )}
                  </div>

                  {updateInfo?.releaseNotes && (
                    <div className="mt-4 pt-4 border-t border-border/30">
                      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
                        {t.settings.general.updates.whatsNew} v{updateInfo.version}
                      </p>
                      <div className="text-[12px] text-muted-foreground">
                        <MarkdownRenderer content={updateInfo.releaseNotes} />
                      </div>
                    </div>
                  )}
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* Appearance */}
            <div>
              <SectionHeader title={t.settings.general.appearance.title} description={t.settings.general.appearance.description} />
              <SettingsPanel>
                <SettingsPanelRow>
                  <SettingsRow label={t.settings.general.appearance.theme} description={t.settings.general.appearance.themeDesc}>
                    <div className="inline-flex items-center gap-px p-0.5 bg-muted/60 dark:bg-surface-2 rounded-md">
                      {(
                        [
                          { value: "light", icon: Sun, label: t.settings.general.appearance.light },
                          { value: "dark", icon: Moon, label: t.settings.general.appearance.dark },
                          { value: "auto", icon: Monitor, label: t.settings.general.appearance.auto },
                        ] as const
                      ).map((option) => {
                        const Icon = option.icon;
                        const isSelected = theme === option.value;
                        return (
                          <button
                            key={option.value}
                            onClick={() => setTheme(option.value)}
                            className={`
                              flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[11px] font-medium
                              transition-all duration-100
                              ${
                                isSelected
                                  ? "bg-background dark:bg-surface-raised text-foreground shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              }
                            `}
                          >
                            <Icon className={`w-3 h-3 ${isSelected ? "text-primary" : ""}`} />
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </SettingsRow>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* Dictation Hotkey */}
            <div>
              <SectionHeader
                title={t.settings.general.hotkey.title}
                description={t.settings.general.hotkey.description}
              />
              <SettingsPanel>
                <SettingsPanelRow>
                  <HotkeyInput
                    value={dictationKey}
                    onChange={async (newHotkey) => {
                      await registerHotkey(newHotkey);
                    }}
                    disabled={isHotkeyRegistering}
                  />
                </SettingsPanelRow>

                {!isUsingGnomeHotkeys && (
                  <SettingsPanelRow>
                    <p className="text-[11px] font-medium text-muted-foreground/80 mb-2">
                      {t.settings.general.hotkey.activationMode}
                    </p>
                    <ActivationModeSelector value={activationMode} onChange={setActivationMode} />
                  </SettingsPanelRow>
                )}
              </SettingsPanel>
            </div>

            {/* Startup */}
            {platform !== "linux" && (
              <div>
                <SectionHeader title={t.settings.general.startup.title} />
                <SettingsPanel>
                  <SettingsPanelRow>
                    <SettingsRow
                      label={t.settings.general.startup.launchAtLogin}
                      description={t.settings.general.startup.launchAtLoginDesc}
                    >
                      <Toggle
                        checked={autoStartEnabled}
                        onChange={(checked: boolean) => handleAutoStartChange(checked)}
                        disabled={autoStartLoading}
                      />
                    </SettingsRow>
                  </SettingsPanelRow>
                </SettingsPanel>
              </div>
            )}

            {/* Microphone */}
            <div>
              <SectionHeader
                title={t.settings.general.microphone.title}
                description={t.settings.general.microphone.description}
              />
              <SettingsPanel>
                <SettingsPanelRow>
                  <MicrophoneSettings
                    preferBuiltInMic={preferBuiltInMic}
                    selectedMicDeviceId={selectedMicDeviceId}
                    onPreferBuiltInChange={setPreferBuiltInMic}
                    onDeviceSelect={setSelectedMicDeviceId}
                  />
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* Microphone Test & Calibration */}
            <div>
              <SettingsPanel>
                <SettingsPanelRow>
                  <MicrophoneCalibration />
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* VAD (Voice Activity Detection) */}
            <div>
              <SectionHeader
                title={t.settings.general.vad.title}
                description={t.settings.general.vad.description}
              />
              <SettingsPanel>
                <SettingsPanelRow>
                  <SettingsRow
                    label={t.settings.general.vad.enableLabel}
                    description={t.settings.general.vad.enableDesc}
                  >
                    <Toggle
                      checked={enableVad}
                      onChange={(checked: boolean) => setEnableVad(checked)}
                    />
                  </SettingsRow>
                </SettingsPanelRow>

                {enableVad && (
                  <SettingsPanelRow>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-medium text-foreground/90">
                          {t.settings.general.vad.sensitivity}
                        </label>
                        <span className="text-[11px] text-muted-foreground/80">
                          {vadSensitivity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={vadSensitivity}
                        onChange={(e) => setVadSensitivity(parseInt(e.target.value, 10))}
                        className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                        aria-label="VAD sensitivity"
                      />
                      <p className="text-[10px] text-muted-foreground/70 leading-relaxed">
                        {vadSensitivity < 30 && t.settings.general.vad.lowSensitivity}
                        {vadSensitivity >= 30 && vadSensitivity <= 70 && t.settings.general.vad.mediumSensitivity}
                        {vadSensitivity > 70 && t.settings.general.vad.highSensitivity}
                      </p>
                    </div>
                  </SettingsPanelRow>
                )}
              </SettingsPanel>
            </div>
          </div>
        );

      // ───────────────────────────────────────────────────
      // UI LANGUAGE
      // ───────────────────────────────────────────────────
      case "uiLanguage":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.general.uiLanguage.title}
              description={t.settings.general.uiLanguage.description}
            />
            <SettingsPanel>
              <SettingsPanelRow>
                <SettingsRow
                  label={t.settings.general.uiLanguage.label}
                  description={t.settings.general.uiLanguage.description}
                >
                  <UILanguageSelector
                    value={currentLanguage}
                    onChange={changeLanguage}
                    className="w-48"
                  />
                </SettingsRow>
              </SettingsPanelRow>
            </SettingsPanel>
          </div>
        );

      // ───────────────────────────────────────────────────
      // TRANSCRIPTION
      // ───────────────────────────────────────────────────
      case "transcription":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.transcription.title}
              description={t.settings.transcription.description}
            />

            {/* Transcription Strategy Selector */}
            <div>
              <SectionHeader
                title={t.settings.transcription.strategy?.title || '转录策略'}
                description={t.settings.transcription.strategy?.description || '选择模型使用策略'}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Auto */}
                <div
                  className={cn(
                    "relative rounded-lg border p-4 cursor-pointer transition-all",
                    "hover:bg-muted/50",
                    transcriptionStrategy === 'auto' ? "border-primary bg-primary/5" : "border-border"
                  )}
                  onClick={() => handleStrategyChange('auto')}
                >
                  <div className="text-sm font-medium mb-1">
                    {t.settings.transcription.strategy?.auto || '自动选择'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t.settings.transcription.strategy?.autoDesc || '根据设置智能选择'}
                  </div>
                  {transcriptionStrategy === 'auto' && (
                    <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>

                {/* Local Only */}
                <div
                  className={cn(
                    "relative rounded-lg border p-4 cursor-pointer transition-all",
                    "hover:bg-muted/50",
                    transcriptionStrategy === 'local-only' ? "border-primary bg-primary/5" : "border-border"
                  )}
                  onClick={() => handleStrategyChange('local-only')}
                >
                  <div className="text-sm font-medium mb-1">
                    {t.settings.transcription.strategy?.localOnly || '仅本地'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t.settings.transcription.strategy?.localOnlyDesc || '始终使用本地模型'}
                  </div>
                  {transcriptionStrategy === 'local-only' && (
                    <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>

                {/* Cloud Only */}
                <div
                  className={cn(
                    "relative rounded-lg border p-4 cursor-pointer transition-all",
                    "hover:bg-muted/50",
                    transcriptionStrategy === 'cloud-only' ? "border-primary bg-primary/5" : "border-border"
                  )}
                  onClick={() => handleStrategyChange('cloud-only')}
                >
                  <div className="text-sm font-medium mb-1">
                    {t.settings.transcription.strategy?.cloudOnly || '仅在线'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t.settings.transcription.strategy?.cloudOnlyDesc || '始终使用在线模型'}
                  </div>
                  {transcriptionStrategy === 'cloud-only' && (
                    <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>
              </div>
            </div>

            <TranscriptionModelPicker
              selectedCloudProvider={cloudTranscriptionProvider}
              onCloudProviderSelect={setCloudTranscriptionProvider}
              selectedCloudModel={cloudTranscriptionModel}
              onCloudModelSelect={setCloudTranscriptionModel}
              selectedLocalModel={
                localTranscriptionProvider === "nvidia" ? parakeetModel : whisperModel
              }
              onLocalModelSelect={(modelId) => {
                if (localTranscriptionProvider === "nvidia") {
                  setParakeetModel(modelId);
                } else {
                  setWhisperModel(modelId);
                }
              }}
              selectedLocalProvider={localTranscriptionProvider}
              onLocalProviderSelect={setLocalTranscriptionProvider}
              useLocalWhisper={useLocalWhisper}
              onModeChange={(isLocal) => {
                setUseLocalWhisper(isLocal);
                updateTranscriptionSettings({ useLocalWhisper: isLocal });
              }}
              openaiApiKey={openaiApiKey}
              setOpenaiApiKey={setOpenaiApiKey}
              groqApiKey={groqApiKey}
              setGroqApiKey={setGroqApiKey}
              customTranscriptionApiKey={customTranscriptionApiKey}
              setCustomTranscriptionApiKey={setCustomTranscriptionApiKey}
              cloudTranscriptionBaseUrl={cloudTranscriptionBaseUrl}
              setCloudTranscriptionBaseUrl={setCloudTranscriptionBaseUrl}
              variant="settings"
            />

            {/* Language Selection */}
            <div>
              <SectionHeader
                title={t.settings.transcription.recognitionLanguage.title}
                description={t.settings.transcription.recognitionLanguage.description}
              />
              <SettingsPanel>
                <SettingsPanelRow>
                  <div className="w-full max-w-md space-y-2">
                    <LanguageSelector
                      value={preferredLanguage}
                      onChange={setPreferredLanguage}
                      className="w-full"
                    />
                    {(() => {
                      try {
                        const systemLang = navigator.language.split('-')[0].toLowerCase();
                        const languageNames = {
                          'zh': '中文 (Chinese)',
                          'ja': '日本語 (Japanese)',
                          'ko': '한국어 (Korean)',
                          'en': 'English',
                        };
                        const detectedLang = languageNames[systemLang] || systemLang;

                        return (
                          <div className="text-xs text-muted-foreground">
                            <span>{t.settings.transcription.systemLanguageDetected} </span>
                            <span className="font-medium">{detectedLang}</span>
                            {['zh', 'ja', 'ko'].includes(systemLang) && preferredLanguage === 'auto' && (
                              <div className="mt-1 text-amber-600 dark:text-amber-400">
                                {t.settings.transcription.autoDetectWarning(detectedLang)}
                              </div>
                            )}
                          </div>
                        );
                      } catch (e) {
                        return null;
                      }
                    })()}
                  </div>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>
          </div>
        );

      // ───────────────────────────────────────────────────
      // DICTIONARY
      // ───────────────────────────────────────────────────
      case "dictionary":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.dictionary.title}
              description={t.settings.dictionary.description}
            />

            {/* Add Words */}
            <SettingsPanel>
              <SettingsPanelRow>
                <div className="space-y-2">
                  <p className="text-[12px] font-medium text-foreground">{t.settings.dictionary.addWordTitle}</p>
                  <div className="flex gap-2">
                    <Input
                      placeholder={t.settings.dictionary.placeholderExample}
                      value={newDictionaryWord}
                      onChange={(e) => setNewDictionaryWord(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleAddDictionaryWord();
                        }
                      }}
                      className="flex-1 h-8 text-[12px]"
                    />
                    <Button
                      onClick={handleAddDictionaryWord}
                      disabled={!newDictionaryWord.trim()}
                      size="sm"
                      className="h-8"
                    >
                      {t.common.add}
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground/50">{t.settings.dictionary.pressEnter}</p>
                </div>
              </SettingsPanelRow>
            </SettingsPanel>

            {/* Word List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[12px] font-medium text-foreground">
                  {t.settings.dictionary.yourWords}
                  {customDictionary.length > 0 && (
                    <span className="ml-1.5 text-muted-foreground/50 font-normal text-[11px]">
                      {customDictionary.length}
                    </span>
                  )}
                </p>
                {customDictionary.length > 0 && (
                  <button
                    onClick={() => {
                      showConfirmDialog({
                        title: t.settings.dictionary.clearDictTitle,
                        description: t.settings.dictionary.clearDictDesc,
                        confirmText: t.settings.dictionary.clearDictConfirm,
                        variant: "destructive",
                        onConfirm: () => setCustomDictionary([]),
                      });
                    }}
                    className="text-[10px] text-muted-foreground/40 hover:text-destructive transition-colors"
                  >
                    {t.settings.dictionary.clearAll}
                  </button>
                )}
              </div>

              {customDictionary.length > 0 ? (
                <SettingsPanel>
                  <SettingsPanelRow>
                    <div className="flex flex-wrap gap-1">
                      {customDictionary.map((word) => (
                        <span
                          key={word}
                          className="group inline-flex items-center gap-0.5 pl-2 pr-1 py-0.5 bg-primary/5 dark:bg-primary/10 text-foreground rounded-[5px] text-[11px] border border-border/30 dark:border-border-subtle transition-all hover:border-destructive/40 hover:bg-destructive/5"
                        >
                          {word}
                          <button
                            onClick={() => handleRemoveDictionaryWord(word)}
                            className="ml-0.5 p-0.5 rounded-sm text-muted-foreground/40 hover:text-destructive transition-colors"
                            title={t.settings.dictionary.removeWord}
                          >
                            <svg
                              width="9"
                              height="9"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            >
                              <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  </SettingsPanelRow>
                </SettingsPanel>
              ) : (
                <div className="rounded-lg border border-dashed border-border/40 dark:border-border-subtle py-6 flex flex-col items-center justify-center text-center">
                  <p className="text-[11px] text-muted-foreground/50">{t.settings.dictionary.noWordsYet}</p>
                  <p className="text-[10px] text-muted-foreground/40 mt-0.5">
                    {t.settings.dictionary.wordsWillAppear}
                  </p>
                </div>
              )}
            </div>

            {/* How it works */}
            <div>
              <SectionHeader title={t.settings.dictionary.howItWorks} />
              <SettingsPanel>
                <SettingsPanelRow>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">
                    {t.settings.dictionary.howItWorksDesc}
                  </p>
                </SettingsPanelRow>
                <SettingsPanelRow>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">
                    {t.settings.dictionary.howItWorksTip}
                  </p>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>
          </div>
        );

      // ───────────────────────────────────────────────────
      // TAGS
      // ───────────────────────────────────────────────────
      case "tags":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.tags.title}
              description={t.settings.tags.description}
            />

            <TagManager />
          </div>
        );

      // ───────────────────────────────────────────────────
      // AI MODELS
      // ───────────────────────────────────────────────────
      case "aiModels":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.aiModels.title}
              description={t.settings.aiModels.description}
            />

            <ReasoningModelSelector
              useReasoningModel={useReasoningModel}
              setUseReasoningModel={(value) => {
                setUseReasoningModel(value);
                updateReasoningSettings({ useReasoningModel: value });
              }}
              setCloudReasoningBaseUrl={setCloudReasoningBaseUrl}
              cloudReasoningBaseUrl={cloudReasoningBaseUrl}
              reasoningModel={reasoningModel}
              setReasoningModel={setReasoningModel}
              localReasoningProvider={reasoningProvider}
              setLocalReasoningProvider={setReasoningProvider}
              openaiApiKey={openaiApiKey}
              setOpenaiApiKey={setOpenaiApiKey}
              anthropicApiKey={anthropicApiKey}
              setAnthropicApiKey={setAnthropicApiKey}
              geminiApiKey={geminiApiKey}
              setGeminiApiKey={setGeminiApiKey}
              groqApiKey={groqApiKey}
              setGroqApiKey={setGroqApiKey}
              customReasoningApiKey={customReasoningApiKey}
              setCustomReasoningApiKey={setCustomReasoningApiKey}
              showAlertDialog={showAlertDialog}
            />

            {/* 自动标点预测 */}
            <div>
              <SectionHeader
                title={t.settings.punctuation.title}
                description={t.settings.punctuation.description}
              />

              {/* 启用开关 */}
              <SettingsPanel>
                <SettingsPanelRow>
                  <SettingsRow
                    label={t.settings.punctuation.enableLabel}
                    description={t.settings.punctuation.enableDesc}
                  >
                    <Toggle
                      checked={enablePunctuation}
                      onChange={(checked: boolean) => setEnablePunctuation(checked)}
                    />
                  </SettingsRow>
                </SettingsPanelRow>
              </SettingsPanel>

              {/* 标点强度选择 */}
              {enablePunctuation && (
                <div className="mt-3">
                  <SectionHeader title={t.settings.punctuation.strengthTitle} />
                  <SettingsPanel>
                    <SettingsPanelRow>
                      <div className="space-y-2">
                        {[
                          { value: 'light', label: t.settings.punctuation.light, desc: t.settings.punctuation.lightDesc },
                          { value: 'standard', label: t.settings.punctuation.standard, desc: t.settings.punctuation.standardDesc },
                          { value: 'detailed', label: t.settings.punctuation.detailed, desc: t.settings.punctuation.detailedDesc },
                        ].map((option) => (
                          <label
                            key={option.value}
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                              punctuationStrength === option.value
                                ? 'border-primary bg-primary/5'
                                : 'border-border/30 hover:border-border'
                            }`}
                          >
                            <input
                              type="radio"
                              name="punctuationStrength"
                              value={option.value}
                              checked={punctuationStrength === option.value}
                              onChange={(e) => setPunctuationStrength(e.target.value as 'light' | 'standard' | 'detailed')}
                              className="mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="text-[12px] font-medium">{option.label}</div>
                              <div className="text-[11px] text-muted-foreground">{option.desc}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </SettingsPanelRow>
                  </SettingsPanel>
                </div>
              )}
            </div>
          </div>
        );

      // ───────────────────────────────────────────────────
      // AGENT CONFIG
      // ───────────────────────────────────────────────────
      case "agentConfig":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.agentConfig.title}
              description={t.settings.agentConfig.description}
            />

            {/* Agent Name */}
            <div>
              <p className="text-[13px] font-medium text-foreground mb-3">{t.settings.agentConfig.agentName}</p>
              <SettingsPanel>
                <SettingsPanelRow>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder={t.settings.agentConfig.agentNamePlaceholder}
                        value={agentName}
                        onChange={(e) => setAgentName(e.target.value)}
                        className="flex-1 text-center text-base font-mono"
                      />
                      <Button
                        onClick={() => {
                          setAgentName(agentName.trim());
                          showAlertDialog({
                            title: t.settings.agentConfig.agentNameUpdated,
                            description: t.settings.agentConfig.agentNameUpdatedDesc(agentName.trim()),
                          });
                        }}
                        disabled={!agentName.trim()}
                        size="sm"
                      >
                        {t.common.save}
                      </Button>
                    </div>
                    <p className="text-[11px] text-muted-foreground/60">
                      {t.settings.agentConfig.pickShortName}
                    </p>
                  </div>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* How it works */}
            <div>
              <SectionHeader title={t.settings.agentConfig.howItWorks} />
              <SettingsPanel>
                <SettingsPanelRow>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">
                    {t.settings.agentConfig.howItWorksDesc(agentName)}
                  </p>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>

            {/* Examples */}
            <div>
              <SectionHeader title={t.settings.agentConfig.examples} />
              <SettingsPanel>
                <SettingsPanelRow>
                  <div className="space-y-2.5">
                    {[
                      {
                        input: t.settings.agentConfig.exampleEmail(agentName),
                        mode: t.settings.agentConfig.instruction,
                        modeKey: "Instruction",
                      },
                      {
                        input: t.settings.agentConfig.exampleProfessional(agentName),
                        mode: t.settings.agentConfig.instruction,
                        modeKey: "Instruction",
                      },
                      {
                        input: t.settings.agentConfig.exampleBullets(agentName),
                        mode: t.settings.agentConfig.instruction,
                        modeKey: "Instruction",
                      },
                      { input: t.settings.agentConfig.exampleCleanup, mode: t.settings.agentConfig.cleanup, modeKey: "Cleanup" },
                    ].map((example, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span
                          className={`shrink-0 mt-0.5 text-[10px] font-medium uppercase tracking-wider px-1.5 py-px rounded ${
                            example.modeKey === "Instruction"
                              ? "bg-primary/10 text-primary dark:bg-primary/15"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {example.mode}
                        </span>
                        <p className="text-[12px] text-muted-foreground leading-relaxed">
                          "{example.input}"
                        </p>
                      </div>
                    ))}
                  </div>
                </SettingsPanelRow>
              </SettingsPanel>
            </div>
          </div>
        );

      // ───────────────────────────────────────────────────
      // PROMPTS
      // ───────────────────────────────────────────────────
      case "prompts":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.prompts.title}
              description={t.settings.prompts.description}
            />

            <PromptStudio />
          </div>
        );

      // ───────────────────────────────────────────────────
      // PERMISSIONS (new — extracted from General)
      // ───────────────────────────────────────────────────
      case "permissions":
        return (
          <div className="space-y-5">
            <SectionHeader
              title={t.settings.permissions.title}
              description={t.settings.permissions.description}
            />

            {/* Permission Cards - matching onboarding style */}
            <div className="space-y-3">
              <PermissionCard
                icon={Mic}
                title={t.settings.permissions.microphoneTitle}
                description={t.settings.permissions.microphoneDesc}
                granted={permissionsHook.micPermissionGranted}
                onRequest={permissionsHook.requestMicPermission}
                buttonText={t.settings.permissions.test}
                onOpenSettings={permissionsHook.openMicPrivacySettings}
              />

              {platform === "darwin" && (
                <PermissionCard
                  icon={Shield}
                  title={t.settings.permissions.accessibilityTitle}
                  description={t.settings.permissions.accessibilityDesc}
                  granted={permissionsHook.accessibilityPermissionGranted}
                  onRequest={permissionsHook.testAccessibilityPermission}
                  buttonText={t.settings.permissions.testAndGrant}
                  onOpenSettings={permissionsHook.openAccessibilitySettings}
                />
              )}
            </div>

            {/* Error state for microphone */}
            {!permissionsHook.micPermissionGranted && permissionsHook.micPermissionError && (
              <MicPermissionWarning
                error={permissionsHook.micPermissionError}
                onOpenSoundSettings={permissionsHook.openSoundInputSettings}
                onOpenPrivacySettings={permissionsHook.openMicPrivacySettings}
              />
            )}

            {/* Linux paste tools info */}
            {platform === "linux" &&
              permissionsHook.pasteToolsInfo &&
              !permissionsHook.pasteToolsInfo.available && (
                <PasteToolsInfo
                  pasteToolsInfo={permissionsHook.pasteToolsInfo}
                  isChecking={permissionsHook.isCheckingPasteTools}
                  onCheck={permissionsHook.checkPasteToolsAvailability}
                />
              )}

            {/* Troubleshooting section for macOS */}
            {platform === "darwin" && (
              <div>
                <p className="text-[13px] font-medium text-foreground mb-3">{t.settings.permissions.troubleshooting}</p>
                <SettingsPanel>
                  <SettingsPanelRow>
                    <SettingsRow
                      label={t.settings.permissions.resetAccessibility}
                      description={t.settings.permissions.resetAccessibilityDesc}
                    >
                      <Button
                        onClick={resetAccessibilityPermissions}
                        variant="ghost"
                        size="sm"
                        className="text-foreground/70 hover:text-foreground"
                      >
                        {t.settings.permissions.troubleshoot}
                      </Button>
                    </SettingsRow>
                  </SettingsPanelRow>
                </SettingsPanel>
              </div>
            )}
          </div>
        );

      // ───────────────────────────────────────────────────
      // DEVELOPER (+ data management moved here)
      // ───────────────────────────────────────────────────
      case "developer":
        return (
          <div className="space-y-6">
            <DeveloperSection />

            {/* Data Management — moved from General */}
            <div className="border-t border-border/40 pt-8">
              <SectionHeader
                title={t.settings.developer.dataManagement}
                description={t.settings.developer.dataManagementDesc}
              />

              <div className="space-y-4">
                <SettingsPanel>
                  <SettingsPanelRow>
                    <SettingsRow label={t.settings.developer.modelCache} description={cachePathHint}>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.electronAPI?.openWhisperModelsFolder?.()}
                        >
                          <FolderOpen className="mr-1.5 h-3.5 w-3.5" />
                          {t.settings.developer.open}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={handleRemoveModels}
                          disabled={isRemovingModels}
                        >
                          {isRemovingModels ? t.settings.developer.removing : t.settings.developer.clearCacheButton}
                        </Button>
                      </div>
                    </SettingsRow>
                  </SettingsPanelRow>
                </SettingsPanel>

                <SettingsPanel>
                  <SettingsPanelRow>
                    <SettingsRow
                      label={t.settings.developer.resetAppData}
                      description={t.settings.developer.resetAppDataDesc}
                    >
                      <Button
                        onClick={() => {
                          showConfirmDialog({
                            title: t.settings.developer.resetAllTitle,
                            description: t.settings.developer.resetAllDesc,
                            onConfirm: () => {
                              window.electronAPI
                                ?.cleanupApp()
                                .then(() => {
                                  showAlertDialog({
                                    title: t.settings.developer.resetComplete,
                                    description: t.settings.developer.resetCompleteDesc,
                                  });
                                  setTimeout(() => {
                                    window.location.reload();
                                  }, 1000);
                                })
                                .catch((error) => {
                                  showAlertDialog({
                                    title: t.settings.developer.resetFailed,
                                    description: t.settings.developer.resetFailedDesc(error.message),
                                  });
                                });
                            },
                            variant: "destructive",
                            confirmText: t.settings.developer.deleteEverything,
                          });
                        }}
                        variant="outline"
                        size="sm"
                        className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive"
                      >
                        {t.settings.developer.reset}
                      </Button>
                    </SettingsRow>
                  </SettingsPanelRow>
                </SettingsPanel>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => !open && hideConfirmDialog()}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={confirmDialog.onConfirm}
        variant={confirmDialog.variant}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
      />

      <AlertDialog
        open={alertDialog.open}
        onOpenChange={(open) => !open && hideAlertDialog()}
        title={alertDialog.title}
        description={alertDialog.description}
        onOk={() => {}}
      />

      {renderSectionContent()}
    </>
  );
}
