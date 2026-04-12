import React, { useEffect } from "react";
import { Settings, Mic, Brain, User, Sparkles, Wrench, BookOpen, ShieldCheck, Globe, Tag } from "lucide-react";
import SidebarModal, { SidebarItem } from "./ui/SidebarModal";
import SettingsPage, { SettingsSectionType } from "./SettingsPage";
import { useTranslation } from "../hooks/useTranslation";

export type { SettingsSectionType };

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSection?: SettingsSectionType;
}

export default function SettingsModal({ open, onOpenChange, initialSection }: SettingsModalProps) {
  const { t } = useTranslation();

  const sidebarItems: SidebarItem<SettingsSectionType>[] = [
    {
      id: "general",
      label: t.settings.sections.general.label,
      icon: Settings,
      description: t.settings.sections.general.description,
      group: "App",
    },
    {
      id: "uiLanguage",
      label: t.settings.general.uiLanguage.title,
      icon: Globe,
      description: t.settings.general.uiLanguage.description,
      group: "App",
    },
    {
      id: "transcription",
      label: t.settings.sections.transcription.label,
      icon: Mic,
      description: t.settings.sections.transcription.description,
      group: "Speech",
    },
    {
      id: "dictionary",
      label: t.settings.sections.dictionary.label,
      icon: BookOpen,
      description: t.settings.sections.dictionary.description,
      group: "Speech",
    },
    {
      id: "tags",
      label: t.settings.sections.tags.label,
      icon: Tag,
      description: t.settings.sections.tags.description,
      group: "Speech",
    },
    {
      id: "aiModels",
      label: t.settings.sections.aiModels.label,
      icon: Brain,
      description: t.settings.sections.aiModels.description,
      group: "Intelligence",
    },
    {
      id: "agentConfig",
      label: t.settings.sections.agentConfig.label,
      icon: User,
      description: t.settings.sections.agentConfig.description,
      group: "Intelligence",
    },
    {
      id: "prompts",
      label: t.settings.sections.prompts.label,
      icon: Sparkles,
      description: t.settings.sections.prompts.description,
      group: "Intelligence",
    },
    {
      id: "permissions",
      label: t.settings.sections.permissions.label,
      icon: ShieldCheck,
      description: t.settings.sections.permissions.description,
      group: "System",
    },
    {
      id: "developer",
      label: t.settings.sections.developer.label,
      icon: Wrench,
      description: t.settings.sections.developer.description,
      group: "System",
    },
  ];

  const [activeSection, setActiveSection] = React.useState<SettingsSectionType>("general");

  // Navigate to initial section when modal opens
  useEffect(() => {
    if (open && initialSection) {
      setActiveSection(initialSection);
    }
  }, [open, initialSection]);

  return (
    <SidebarModal<SettingsSectionType>
      open={open}
      onOpenChange={onOpenChange}
      title={t.settings.title}
      sidebarItems={sidebarItems}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <SettingsPage activeSection={activeSection} />
    </SidebarModal>
  );
}
