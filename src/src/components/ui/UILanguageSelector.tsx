import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, Globe } from "lucide-react";
import { type SupportedLanguage } from "../../i18n/translations";
import { useTranslation } from "../../hooks/useTranslation";

interface UILanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (value: SupportedLanguage) => void;
  className?: string;
}

interface LanguageOption {
  value: SupportedLanguage;
  label: string;
  nativeName: string;
}

// Native names are fixed and should not change with UI language
const LANGUAGE_NATIVE_NAMES: Record<SupportedLanguage, string> = {
  'en': 'English',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  'ja': '日本語',
  'ko': '한국어',
};

function getLanguageDisplay(value: SupportedLanguage): string {
  return LANGUAGE_NATIVE_NAMES[value] || 'English';
}

export default function UILanguageSelector({
  value,
  onChange,
  className = "",
}: UILanguageSelectorProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Build language options from translations (with useMemo to avoid recreating on each render)
  const UI_LANGUAGE_OPTIONS = useMemo(() => {
    const options: LanguageOption[] = [
      { value: 'en', label: t.uiLanguages.en.label, nativeName: LANGUAGE_NATIVE_NAMES['en'] },
      { value: 'zh-CN', label: t.uiLanguages.zhCN.label, nativeName: LANGUAGE_NATIVE_NAMES['zh-CN'] },
      { value: 'zh-TW', label: t.uiLanguages.zhTW.label, nativeName: LANGUAGE_NATIVE_NAMES['zh-TW'] },
      { value: 'ja', label: t.uiLanguages.ja.label, nativeName: LANGUAGE_NATIVE_NAMES['ja'] },
      { value: 'ko', label: t.uiLanguages.ko.label, nativeName: LANGUAGE_NATIVE_NAMES['ko'] },
    ];
    return options;
  }, [t]);

  // Update highlighted index when value changes
  useEffect(() => {
    const currentIndex = UI_LANGUAGE_OPTIONS.findIndex(opt => opt.value === value);
    if (currentIndex !== -1) {
      setHighlightedIndex(currentIndex);
    }
  }, [value, UI_LANGUAGE_OPTIONS]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < UI_LANGUAGE_OPTIONS.length - 1 ? prev + 1 : 0));
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : UI_LANGUAGE_OPTIONS.length - 1));
        break;
      case "Enter":
        e.preventDefault();
        if (UI_LANGUAGE_OPTIONS[highlightedIndex]) {
          handleSelect(UI_LANGUAGE_OPTIONS[highlightedIndex].value);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        break;
    }
  };

  const handleSelect = (languageValue: SupportedLanguage) => {
    onChange(languageValue);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between px-3 py-2 border rounded-lg bg-white/5 dark:bg-white/3 text-left transition-all duration-200 ${
          isOpen
            ? "border-primary/50 ring-1 ring-primary/20 bg-white/8"
            : "border-white/10 dark:border-white/5 hover:border-white/20 hover:bg-white/8"
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t.uiLanguages.ariaLabel}
      >
        <span className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="truncate text-sm text-foreground">{getLanguageDisplay(value)}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute left-0 right-0 mt-1.5 bg-popover/95 backdrop-blur-xl border border-white/10 dark:border-white/5 rounded-xl shadow-xl overflow-hidden"
          style={{ zIndex: 100 }}
        >
          <div role="listbox" className="p-1">
            {UI_LANGUAGE_OPTIONS.map((language, index) => (
              <button
                key={language.value}
                type="button"
                onClick={() => handleSelect(language.value)}
                className={`w-full px-2.5 py-2 text-left text-sm rounded-md transition-colors ${
                  language.value === value
                    ? "bg-primary/15 text-primary font-medium"
                    : "text-foreground hover:bg-white/5"
                } ${index === highlightedIndex && language.value !== value ? "bg-white/5" : ""}`}
                role="option"
                aria-selected={language.value === value}
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-medium">{language.nativeName}</span>
                    <span className="text-xs text-muted-foreground">{language.label}</span>
                  </div>
                  {language.value === value && (
                    <Check className="w-4 h-4 flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
