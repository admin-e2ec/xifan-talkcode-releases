/**
 * i18n Translations - Multi-language support
 * Supports: English, Simplified Chinese, Traditional Chinese, Japanese, Korean
 */

export type SupportedLanguage = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko';

export interface Translations {
  common: {
    save: string;
    cancel: string;
    delete: string;
    add: string;
    remove: string;
    clear: string;
    search: string;
    loading: string;
    error: string;
    success: string;
    yes: string;
    no: string;
    ok: string;
    back: string;
    next: string;
    done: string;
    newVersion: string;
    note: string;
  };

  settings: {
    title: string;

    // Navigation sections
    sections: {
      general: {
        label: string;
        description: string;
      };
      transcription: {
        label: string;
        description: string;
      };
      dictionary: {
        label: string;
        description: string;
      };
      aiModels: {
        label: string;
        description: string;
      };
      agentConfig: {
        label: string;
        description: string;
      };
      prompts: {
        label: string;
        description: string;
      };
      permissions: {
        label: string;
        description: string;
      };
      developer: {
        label: string;
        description: string;
      };
      tags: {
        label: string;
        description: string;
      };
    };

    // General section
    general: {
      updates: {
        title: string;
        currentVersion: string;
        checkForUpdates: string;
        checking: string;
        updateAvailable: (version: string) => string;
        noUpdates: string;
        downloadUpdate: string;
        installing: string;
        installUpdate: string;
        installDescription: (version: string) => string;
        updateError: string;
        downloadFailed: string;
        installFailed: string;
        stillRunning: string;
        stillRunningDesc: string;
        devMode: string;
        latest: string;
        devBadge: string;
        updateBadge: string;
        latestBadge: string;
        updateAvailableTitle: string;
        updateAvailableDesc: string;
        noUpdatesDesc: string;
        checkFailed: string;
        checkFailedDesc: string;
        checkButton: string;
        downloading: string;
        downloadButton: string;
        installTitle: string;
        installDesc: string;
        installNote: string;
        installButton: string;
        installFailedDesc: string;
        restarting: string;
        whatsNew: string;
      };

      appearance: {
        title: string;
        description: string;
        theme: string;
        themeDescription: string;
        themeDesc: string;
        light: string;
        dark: string;
        auto: string;
      };

      uiLanguage: {
        title: string;
        description: string;
        label: string;
      };

      hotkey: {
        title: string;
        description: string;
        activationMode: string;
      };

      startup: {
        title: string;
        launchAtLogin: string;
        launchAtLoginDesc: string;
      };

      microphone: {
        title: string;
        description: string;
        preferBuiltIn: string;
        preferBuiltInDesc: string;
        selectDevice: string;
        systemDefault: string;
        refreshDevices: string;
        test: string;
      };

      vad: {
        title: string;
        description: string;
        enableLabel: string;
        enableDesc: string;
        sensitivity: string;
        lowSensitivity: string;
        mediumSensitivity: string;
        highSensitivity: string;
      };
    };

    // Transcription section
    transcription: {
      title: string;
      description: string;
      speechToText: {
        title: string;
        useLocal: string;
        useLocalDesc: string;
        provider: string;
        model: string;
        allowFallback: string;
        allowFallbackDesc: string;
      };

      strategy: {
        title: string;
        description?: string;
        auto: string;
        autoDesc: string;
        localOnly: string;
        localOnlyDesc: string;
        cloudOnly: string;
        cloudOnlyDesc: string;
        changeSuccess?: string;
        changeSuccessDesc?: (strategy: string) => string;
      };

      recognitionLanguage: {
        title: string;
        description: string;
      };
      systemLanguageDetected: string;
      autoDetectWarning: (lang: string) => string;
    };

    // Dictionary section
    dictionary: {
      title: string;
      description: string;
      addWord: string;
      placeholder: string;
      addWordTitle: string;
      placeholderExample: string;
      pressEnter: string;
      yourWords: string;
      clearAll: string;
      clearDictTitle: string;
      clearDictDesc: string;
      clearDictConfirm: string;
      noWordsYet: string;
      wordsWillAppear: string;
      removeWord: string;
      howItWorks: string;
      howItWorksDesc: string;
      howItWorksTip: string;
    };

    // Tags content section
    tags: {
      title: string;
      description: string;
    };

    // AI Models section
    aiModels: {
      title: string;
      description: string;
      useReasoning: string;
      useReasoningDesc: string;
      provider: string;
      model: string;
    };

    // Punctuation section
    punctuation: {
      title: string;
      description: string;
      enableLabel: string;
      enableDesc: string;
      strengthTitle: string;
      light: string;
      lightDesc: string;
      standard: string;
      standardDesc: string;
      detailed: string;
      detailedDesc: string;
    };

    // Agent Config section
    agentConfig: {
      title: string;
      description: string;
      agentName: string;
      agentNamePlaceholder: string;
      agentNameUpdated: string;
      agentNameUpdatedDesc: (name: string) => string;
      pickShortName: string;
      howItWorks: string;
      howItWorksDesc: (name: string) => string;
      examples: string;
      instruction: string;
      cleanup: string;
      exampleEmail: (name: string) => string;
      exampleProfessional: (name: string) => string;
      exampleBullets: (name: string) => string;
      exampleCleanup: string;
    };

    // Prompts section
    prompts: {
      title: string;
      description: string;
    };

    // Permissions section
    permissions: {
      title: string;
      description: string;
      microphoneTitle: string;
      microphoneDesc: string;
      accessibilityTitle: string;
      accessibilityDesc: string;
      test: string;
      testAndGrant: string;
      troubleshooting: string;
      resetAccessibility: string;
      resetAccessibilityDesc: string;
      troubleshoot: string;
    };

    // Developer section
    developer: {
      title: string;
      dataManagement: string;
      dataManagementDesc: string;
      modelCache: string;
      open: string;
      removing: string;
      clearCacheButton: string;
      resetAppData: string;
      resetAppDataDesc: string;
      resetAllTitle: string;
      resetAllDesc: string;
      deleteEverything: string;
      resetComplete: string;
      resetCompleteDesc: string;
      resetFailed: string;
      resetFailedDesc: (error: string) => string;
      reset: string;
      debug: {
        title: string;
        showLogs: string;
      };
      data: {
        title: string;
        clearCache: string;
        removeModels: string;
        removeModelsConfirm: string;
        removeModelsDesc: (path: string) => string;
      };
    };
  };

  app: {
    tooltips: {
      clickToSpeak: string;
      hotkeyToSpeak: (hotkey: string) => string;
      recording: string;
      processing: string;
      stopListening: string;
      startListening: string;
    };

    menus: {
      hideForNow: string;
      cancelRecording: string;
      cancelProcessing: string;
    };

    status: {
      recording: string;
      processing: string;
    };

    notifications: {
      hotkeyChanged: string;
      hotkeyUnavailable: string;
      hotkeyUnavailableDesc: string;
    };
  };

  onboarding: {
    steps: {
      welcome: {
        title: string;
        description: string;
      };
      setup: {
        title: string;
        description: string;
      };
      permissions: {
        title: string;
        description: string;
      };
      activation: {
        title: string;
        description: string;
      };
    };
    buttons: {
      next: string;
      back: string;
      getStarted: string;
      finish: string;
    };
  };

  languageSetup: {
    title: string;
    description: (lang: string) => string;
  };

  dialogs: {
    confirm: string;
    confirmDelete: string;
    areYouSure: string;
  };

  controlPanel: {
    title: string;
    clear: string;
    export: string;
    exportSuccess: string;
    exportedCount: (count: number) => string;
    loading: string;
    noTranscriptions: string;
    press: string;
    toStart: string;
    noMatching: string;
    adjustFilters: string;
    copied: string;
    copiedDesc: string;
    copyFailed: string;
    copyFailedDesc: string;
    clearHistory: string;
    clearHistoryDesc: string;
    historyCleared: string;
    historyClearedDesc: (count: number) => string;
    clearFailed: string;
    clearFailedDesc: string;
    deleteTranscription: string;
    deleteTranscriptionDesc: string;
    deleteFailed: string;
    deleteFailedAlreadyRemoved: string;
    deleteFailedTryAgain: string;
    unableToLoad: string;
    unableToLoadDesc: string;
    updateReady: string;
    updateReadyDesc: string;
    updateError: string;
    updateErrorDesc: string;
    installUpdate: string;
    installUpdateDesc: string;
    installFailed: string;
    installFailedDesc: string;
    downloadFailed: string;
    downloadFailedDesc: string;
    installing: string;
    updateAvailable: string;
    aiCTA: {
      title: string;
      description: string;
      button: string;
    };
    filter: {
      searchPlaceholder: string;
      sourceAll: string;
      sourceMic: string;
      sourceSystem: string;
      dateAll: string;
      dateToday: string;
      dateWeek: string;
      dateMonth: string;
    };
    more: string;
    less: string;
  };

  support: {
    contactSupport: string;
    submitBug: string;
  };

  titleBar: {
    quitTitle: string;
    quitDescription: string;
    quit: string;
  };

  models: {
    deleteModel: string;
    deleteModelDesc: string;
    downloadModel: string;
    downloading: string;
    downloaded: string;
    notDownloaded: string;
    modelSize: string;
    selectModel: string;
    availableModels: string;
  };

  tags: {
    manager: {
      title: string;
      existingTags: string;
      noTags: string;
      noTagsDesc: string;
      createTag: string;
      tagName: string;
      tagNamePlaceholder: string;
      selectColor: string;
      creating: string;
      createButton: string;
      tips: {
        title: string;
        tip1: string;
        tip2: string;
        tip3: string;
      };
      toast: {
        loadFailed: string;
        loadFailedDesc: string;
        emptyName: string;
        duplicateName: string;
        duplicateNameDesc: string;
        createSuccess: string;
        createSuccessDesc: (name: string) => string;
        createFailed: string;
        createFailedDesc: string;
      };
    };
    selector: {
      manageLabel: string;
      noTags: string;
      noTagsDesc: string;
      loading: string;
    };
    colors: {
      blue: string;
      green: string;
      yellow: string;
      red: string;
      purple: string;
      pink: string;
      cyan: string;
      gray: string;
    };
  };

  developer: {
    debugLogging: {
      title: string;
      desc: string;
      enabled: string;
      disabled: string;
      enabledDesc: string;
      disabledDesc: string;
      currentLogFile: string;
      openFolder: string;
      copyPath: string;
      whatGetsLogged: string;
      items: {
        audioProcessing: string;
        apiRequests: string;
        ffmpegOperations: string;
        systemDiagnostics: string;
        transcriptionPipeline: string;
        errorDetails: string;
      };
      performanceNote: string;
      sharingLogsTitle: string;
      sharingSteps: {
        step1: string;
        step2: string;
        step3: string;
      };
      logsPrivacy: string;
      toast: {
        errorLoading: string;
        errorLoadingDesc: string;
        enabled: string;
        enabledDesc: string;
        disabled: string;
        disabledDesc: string;
        toggleError: (error: string) => string;
        toggleErrorDesc: (error: string) => string;
        openFolderError: (error: string) => string;
        openFolderErrorDesc: (error: string) => string;
        copied: string;
        copiedDesc: string;
        copyFailed: string;
        copyFailedDesc: string;
      };
    };
    modelUsage: {
      title: string;
      exportCsv: string;
      localCalls: string;
      cloudCalls: string;
      fallbackCount: string;
      time: string;
      source: string;
      model: string;
      duration: string;
      fallback: string;
      noRecords: string;
      showing: (count: number) => string;
    };
  };

  modelDetails: {
    title: string;
    source: {
      local: string;
      cloud: string;
      cloudFallback: string;
      localFallback: string;
      unknown: string;
    };
    model: string;
    language: string;
    processingTime: string;
    duration: string;
    volume: string;
    reasoning: string;
    timestamp: string;
    close: string;
  };

  aiModels: {
    enableAI: string;
    enableAIDesc: string;
    cloud: string;
    local: string;
    cloudDesc: string;
    localDesc: string;
    provider: string;
    model: string;
    apiKey: string;
    apiKeyOptional: string;
    getApiKey: string;
    endpointUrl: string;
    endpointUrlPlaceholder: string;
    endpointUrlDesc: string;
    availableModels: string;
    selectModel: string;
    reset: string;
    refresh: string;
    loading: string;
    applyAndRefresh: string;
    modelsWillReload: string;
    enterEndpoint: string;
    fetchingModels: string;
    noModelsReturned: string;
    customApiKeyHelp: string;
    custom: string;
  };

  windowControls: {
    minimize: string;
    maximize: string;
    restore: string;
    close: string;
  };

  onboardingErrors: {
    hotkeyNotRegistered: string;
    hotkeyNotRegisteredDesc: string;
    hotkeyError: string;
    hotkeyErrorDesc: string;
  };

  eula: {
    title: string;
    subtitle: string;
    agree: string;
    decline: string;
    declineTitle: string;
    declineDescription: string;
    declineConfirm: string;
    lastUpdated: string;
    sections: Array<{
      heading: string;
      content: string;
    }>;
  };

  existingData: {
    title: string;
    description: string;
    foundItems: string;
    database: string;
    apiKeys: string;
    whisperModels: string;
    parakeetModels: string;
    llmModels: string;
    resetButton: string;
    keepButton: string;
    resetConfirmTitle: string;
    resetConfirmDescription: string;
    resetConfirmButton: string;
    resetting: string;
    resetSuccess: string;
    resetFailed: string;
  };

  uiLanguages: {
    en: {
      label: string;
      nativeName: string;
    };
    zhCN: {
      label: string;
      nativeName: string;
    };
    zhTW: {
      label: string;
      nativeName: string;
    };
    ja: {
      label: string;
      nativeName: string;
    };
    ko: {
      label: string;
      nativeName: string;
    };
    ariaLabel: string;
  };
}

const translations: Record<SupportedLanguage, Translations> = {
  'en': {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      add: 'Add',
      remove: 'Remove',
      clear: 'Clear',
      search: 'Search',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      yes: 'Yes',
      no: 'No',
      ok: 'OK',
      back: 'Back',
      next: 'Next',
      done: 'Done',
      newVersion: 'New version',
      note: 'Note',
    },

    settings: {
      title: 'Settings',

      sections: {
        general: {
          label: 'General',
          description: 'Appearance, hotkey & startup',
        },
        transcription: {
          label: 'Transcription',
          description: 'Speech-to-text engine',
        },
        dictionary: {
          label: 'Dictionary',
          description: 'Custom words & phrases',
        },
        aiModels: {
          label: 'AI Models',
          description: 'Text cleanup & enhancement',
        },
        agentConfig: {
          label: 'Agent',
          description: 'Voice agent setup',
        },
        prompts: {
          label: 'Prompts',
          description: 'System prompt studio',
        },
        permissions: {
          label: 'Permissions',
          description: 'Microphone & accessibility',
        },
        developer: {
          label: 'Developer',
          description: 'Logs, diagnostics & data',
        },
        tags: {
          label: 'Tags',
          description: 'Manage transcription tags',
        },
      },

      general: {
        updates: {
          title: 'Updates',
          currentVersion: 'Current version',
          checkForUpdates: 'Check for updates',
          checking: 'Checking...',
          updateAvailable: (v) => `Update available: v${v}`,
          noUpdates: 'No updates available',
          downloadUpdate: 'Download update',
          installing: 'Installing...',
          installUpdate: 'Install Update',
          installDescription: (v) => `Ready to install update${v ? ` v${v}` : ''}. The app will restart to complete installation.`,
          updateError: 'Update Error',
          downloadFailed: 'Download Failed',
          installFailed: 'Install Failed',
          stillRunning: 'Still Running',
          stillRunningDesc: "羲梵 TalkCode didn't restart automatically. Please quit the app manually to finish installing the update.",
          devMode: 'Development',
          latest: 'Up to date',
          devBadge: 'DEV',
          updateBadge: 'UPDATE',
          latestBadge: 'LATEST',
          updateAvailableTitle: 'Update Available',
          updateAvailableDesc: 'A new version is available',
          noUpdatesDesc: 'You are running the latest version.',
          checkFailed: 'Check Failed',
          checkFailedDesc: 'Failed to check for updates',
          checkButton: 'Check for Updates',
          downloading: 'Downloading',
          downloadButton: 'Download Update',
          installTitle: 'Install Update',
          installDesc: 'Ready to install update',
          installNote: 'The app will restart to complete installation.',
          installButton: 'Install & Restart',
          installFailedDesc: 'Failed to install update',
          restarting: 'Restarting...',
          whatsNew: "What's new in",
        },

        appearance: {
          title: 'Appearance',
          description: 'Control how 羲梵 TalkCode looks',
          theme: 'Theme',
          themeDescription: 'Choose light, dark, or match your system',
          themeDesc: 'Choose light, dark, or match your system',
          light: 'Light',
          dark: 'Dark',
          auto: 'Auto',
        },

        uiLanguage: {
          title: 'UI Language',
          description: 'Choose your preferred language for the user interface',
          label: 'Interface Language',
        },

        hotkey: {
          title: 'Dictation Hotkey',
          description: 'The key combination that starts and stops voice dictation',
          activationMode: 'Activation Mode',
        },

        startup: {
          title: 'Startup',
          launchAtLogin: 'Launch at login',
          launchAtLoginDesc: 'Automatically start 羲梵 TalkCode when you log in',
        },

        microphone: {
          title: 'Microphone',
          description: 'Configure microphone settings for voice input',
          preferBuiltIn: 'Prefer Built-in Microphone',
          preferBuiltInDesc: 'Use your device\'s built-in microphone instead of external devices',
          selectDevice: 'Select a microphone',
          systemDefault: 'System Default',
          refreshDevices: 'Refresh devices',
          test: 'Test Microphone',
        },

        vad: {
          title: 'Voice Activity Detection (VAD)',
          description: 'Automatically filter silence from recordings, reducing transcription costs by 30-50%',
          enableLabel: 'Enable silence filtering',
          enableDesc: 'Use AI to automatically detect and remove silence from recordings',
          sensitivity: 'Sensitivity',
          lowSensitivity: 'Low sensitivity - Filters more silence, suitable for quiet environments',
          mediumSensitivity: 'Medium sensitivity - Recommended setting',
          highSensitivity: 'High sensitivity - Retains more audio, suitable for noisy environments',
        },
      },

      transcription: {
        title: 'Transcription',
        description: 'Configure speech-to-text engine and recognition settings',

        speechToText: {
          title: 'Speech to Text',
          useLocal: 'Use Local Whisper',
          useLocalDesc: 'Run speech recognition locally on your device',
          provider: 'Provider',
          model: 'Model',
          allowFallback: 'Allow fallback',
          allowFallbackDesc: 'Use cloud transcription if local fails',
        },
      strategy: {
        title: 'Transcription Strategy',
        description: 'Choose how models are selected for transcription',
        auto: 'Auto Select',
        autoDesc: 'Automatically choose the best model (allows fallback)',
        localOnly: 'Local Only',
        localOnlyDesc: 'Always use local models (privacy first, no fallback)',
        cloudOnly: 'Cloud Only',
        cloudOnlyDesc: 'Always use cloud models (best quality, no fallback)',
        changeSuccess: 'Strategy Updated',
        changeSuccessDesc: (strategy) => `Transcription strategy has been changed to: ${strategy}`,
      },
        recognitionLanguage: {
          title: 'Recognition Language',
          description: 'Choose the language for speech recognition. For Chinese/Japanese/Korean, we recommend selecting the specific language for best accuracy.',
        },
        systemLanguageDetected: 'System language detected:',
        autoDetectWarning: (lang) => `⚠️ Auto-detect may not work well for ${lang}. Consider selecting it explicitly.`,
      },

      dictionary: {
        title: 'Custom Dictionary',
        description: 'Add words or phrases for better recognition',
        addWord: 'Add word',
        placeholder: 'Enter a word or phrase...',
        addWordTitle: 'Add a word or phrase',
        placeholderExample: 'e.g. 羲梵 TalkCode, Kubernetes, Dr. Martinez...',
        pressEnter: 'Press Enter to add',
        yourWords: 'Your words',
        clearAll: 'Clear all',
        clearDictTitle: 'Clear dictionary?',
        clearDictDesc: 'This will remove all words from your custom dictionary. This action cannot be undone.',
        clearDictConfirm: 'Clear All',
        noWordsYet: 'No words added yet',
        wordsWillAppear: 'Words you add will appear here',
        removeWord: 'Remove word',
        howItWorks: 'How it works',
        howItWorksDesc: 'Words in your dictionary are provided as context hints to the speech recognition model. This helps it correctly identify uncommon names, technical jargon, brand names, or anything that\'s frequently misrecognized.',
        howItWorksTip: 'Tip — For difficult words, add context phrases like "The word is Synty" alongside the word itself. Adding related terms (e.g. "Synty" and "SyntyStudios") also helps the model understand the intended spelling.',
      },

      tags: {
        title: 'Tag Management',
        description: 'Create and manage tags for transcriptions to easily categorize and filter',
      },

      aiModels: {
        title: 'AI Text Enhancement',
        description: 'Configure AI models for text cleanup and enhancement',
        useReasoning: 'Use AI to improve transcriptions',
        useReasoningDesc: 'Apply AI models to fix grammar and punctuation',
        provider: 'AI Provider',
        model: 'Model',
      },

      punctuation: {
        title: 'Auto Punctuation',
        description: 'Use AI to intelligently add punctuation marks, improving transcription readability',
        enableLabel: 'Enable auto punctuation',
        enableDesc: 'Automatically add punctuation after transcription',
        strengthTitle: 'Punctuation Strength',
        light: 'Light',
        lightDesc: 'Add basic punctuation only',
        standard: 'Standard',
        standardDesc: 'Add common punctuation (recommended)',
        detailed: 'Detailed',
        detailedDesc: 'Add complete punctuation',
      },

      agentConfig: {
        title: 'Agent Configuration',
        description: 'Configure your voice agent identity and behavior',
        agentName: 'Agent Name',
        agentNamePlaceholder: 'e.g. Jarvis, Nova, Atlas...',
        agentNameUpdated: 'Agent Name Updated',
        agentNameUpdatedDesc: (name) => `Your agent is now named "${name}". Address it by saying "Hey ${name}" followed by your instructions.`,
        pickShortName: 'Pick something short and natural to say aloud',
        howItWorks: 'How it works',
        howItWorksDesc: (name) => `When you say "Hey ${name}" followed by an instruction, the AI switches from cleanup mode to instruction mode. Without the trigger phrase, it simply cleans up your dictation.`,
        examples: 'Examples',
        instruction: 'Instruction',
        cleanup: 'Cleanup',
        exampleEmail: (name) => `Hey ${name}, write a formal email about the budget`,
        exampleProfessional: (name) => `Hey ${name}, make this more professional`,
        exampleBullets: (name) => `Hey ${name}, convert this to bullet points`,
        exampleCleanup: 'We should schedule a meeting for next week',
      },

      prompts: {
        title: 'Prompt Studio',
        description: 'Customize system prompts for AI text processing',
      },

      permissions: {
        title: 'Permissions',
        description: 'Manage microphone and accessibility permissions',
        microphoneTitle: 'Microphone',
        microphoneDesc: 'Required for voice recording and dictation',
        accessibilityTitle: 'Accessibility',
        accessibilityDesc: 'Required for auto-paste to work after transcription',
        test: 'Test',
        testAndGrant: 'Test & Grant',
        troubleshooting: 'Troubleshooting',
        resetAccessibility: 'Reset accessibility permissions',
        resetAccessibilityDesc: 'Fix issues after reinstalling or rebuilding the app by removing and re-adding 羲梵 TalkCode in System Settings',
        troubleshoot: 'Troubleshoot',
      },

      developer: {
        title: 'Developer',
        dataManagement: 'Data Management',
        dataManagementDesc: 'Manage cached models and application data',
        modelCache: 'Model cache',
        open: 'Open',
        removing: 'Removing...',
        clearCacheButton: 'Clear Cache',
        resetAppData: 'Reset app data',
        resetAppDataDesc: 'Permanently delete all settings, transcriptions, and cached data',
        resetAllTitle: 'Reset All App Data',
        resetAllDesc: 'This will permanently delete ALL 羲梵 TalkCode data including:\n\n- Database and transcriptions\n- Local storage settings\n- Downloaded models\n- Environment files\n\nYou will need to manually remove app permissions in System Settings.\n\nThis action cannot be undone.',
        deleteEverything: 'Delete Everything',
        resetComplete: 'Reset Complete',
        resetCompleteDesc: 'All app data has been removed. The app will reload.',
        resetFailed: 'Reset Failed',
        resetFailedDesc: (error) => `Failed to reset: ${error}`,
        reset: 'Reset',

        debug: {
          title: 'Debug',
          showLogs: 'Show logs',
        },

        data: {
          title: 'Data Management',
          clearCache: 'Clear cache',
          removeModels: 'Remove downloaded models',
          removeModelsConfirm: 'Remove downloaded models?',
          removeModelsDesc: (path) => `This deletes all locally cached Whisper models (${path}) and frees disk space. You can download them again from the model picker.`,
        },
      },
    },

    app: {
      tooltips: {
        clickToSpeak: 'Click to speak',
        hotkeyToSpeak: (h) => `${h} to speak`,
        recording: 'Recording...',
        processing: 'Processing...',
        stopListening: 'Stop listening',
        startListening: 'Start listening',
      },

      menus: {
        hideForNow: 'Hide this for now',
        cancelRecording: 'Cancel recording',
        cancelProcessing: 'Cancel processing',
      },

      status: {
        recording: 'Recording...',
        processing: 'Processing...',
      },

      notifications: {
        hotkeyChanged: 'Hotkey Changed',
        hotkeyUnavailable: 'Hotkey Unavailable',
        hotkeyUnavailableDesc: 'Could not register hotkey. Please set a different hotkey in Settings.',
      },
    },

    onboarding: {
      steps: {
        welcome: {
          title: 'Welcome',
          description: 'Welcome to 羲梵 TalkCode',
        },
        setup: {
          title: 'Setup',
          description: 'Let\'s get started',
        },
        permissions: {
          title: 'Permissions',
          description: 'Grant necessary permissions',
        },
        activation: {
          title: 'Activation',
          description: 'Choose how to activate voice input',
        },
      },
      buttons: {
        next: 'Next',
        back: 'Back',
        getStarted: 'Get Started',
        finish: 'Finish',
      },
    },

    languageSetup: {
      title: 'Language Setup',
      description: (lang) => `Voice recognition language has been automatically set to ${lang}. You can change this in Settings if needed.`,
    },

    dialogs: {
      confirm: 'Confirm',
      confirmDelete: 'Confirm Delete',
      areYouSure: 'Are you sure?',
    },

    controlPanel: {
      title: 'Transcriptions',
      clear: 'Clear',
      export: 'Export:',
      exportSuccess: 'Export Successful',
      exportedCount: (count) => `Exported ${count} transcription${count !== 1 ? 's' : ''}`,
      loading: 'Loading\u2026',
      noTranscriptions: 'No transcriptions yet',
      press: 'Press',
      toStart: 'to start',
      noMatching: 'No matching transcriptions',
      adjustFilters: 'Try adjusting your filters',
      copied: 'Copied!',
      copiedDesc: 'Text copied to your clipboard',
      copyFailed: 'Copy Failed',
      copyFailedDesc: 'Failed to copy text to clipboard',
      clearHistory: 'Clear History',
      clearHistoryDesc: 'Are you sure you want to clear all transcriptions? This cannot be undone.',
      historyCleared: 'History cleared',
      historyClearedDesc: (count) => `${count} transcription${count !== 1 ? 's' : ''} removed`,
      clearFailed: 'Failed to clear',
      clearFailedDesc: 'Please try again',
      deleteTranscription: 'Delete Transcription',
      deleteTranscriptionDesc: 'Are you certain you wish to remove this transcription from your records?',
      deleteFailed: 'Delete Failed',
      deleteFailedAlreadyRemoved: 'Failed to delete transcription. It may have already been removed.',
      deleteFailedTryAgain: 'Failed to delete transcription. Please try again.',
      unableToLoad: 'Unable to load history',
      unableToLoadDesc: 'Please try again in a moment.',
      updateReady: 'Update Ready',
      updateReadyDesc: "Click 'Install Update' to restart and apply the update.",
      updateError: 'Update Error',
      updateErrorDesc: 'Failed to update. Please try again later.',
      installUpdate: 'Install Update',
      installUpdateDesc: 'The update will be installed and the app will restart. Make sure you\'ve saved any work.',
      installFailed: 'Install Failed',
      installFailedDesc: 'Failed to install update. Please try again.',
      downloadFailed: 'Download Failed',
      downloadFailedDesc: 'Failed to download update. Please try again.',
      installing: 'Installing...',
      updateAvailable: 'Update Available',
      aiCTA: {
        title: 'Enhance your transcriptions with AI',
        description: 'Automatically fix grammar, punctuation, and formatting as you speak.',
        button: 'Enable AI Enhancement',
      },
      filter: {
        searchPlaceholder: 'Search transcriptions...',
        sourceAll: 'All',
        sourceMic: 'Microphone',
        sourceSystem: 'System Audio',
        dateAll: 'All Time',
        dateToday: 'Today',
        dateWeek: 'This Week',
        dateMonth: 'This Month',
      },
      more: 'More',
      less: 'Less',
    },

    support: {
      contactSupport: 'Contact Support',
      submitBug: 'Submit Bug',
    },

    titleBar: {
      quitTitle: 'Quit 羲梵 TalkCode?',
      quitDescription: 'This will close 羲梵 TalkCode and stop background processes.',
      quit: 'Quit',
    },

    models: {
      deleteModel: 'Delete Model',
      deleteModelDesc: 'Are you sure you want to delete this model? You\'ll need to re-download it if you want to use it again.',
      downloadModel: 'Download Model',
      downloading: 'Downloading...',
      downloaded: 'Downloaded',
      notDownloaded: 'Not Downloaded',
      modelSize: 'Model Size',
      selectModel: 'Select Model',
      availableModels: 'Available Models',
    },

    tags: {
      manager: {
        title: 'Tag Manager',
        existingTags: 'Existing Tags',
        noTags: 'No tags yet',
        noTagsDesc: 'Tags help you organize your transcriptions',
        createTag: 'Create New Tag',
        tagName: 'Tag Name',
        tagNamePlaceholder: 'Enter tag name',
        selectColor: 'Select Color',
        creating: 'Creating...',
        createButton: 'Create Tag',
        tips: {
          title: 'Tips',
          tip1: 'Use tags to categorize your transcriptions',
          tip2: 'You can assign multiple tags to each transcription',
          tip3: 'Click on a tag to filter transcriptions',
        },
        toast: {
          loadFailed: 'Failed to load',
          loadFailedDesc: 'Unable to load tag list',
          emptyName: 'Please enter a tag name',
          duplicateName: 'Tag already exists',
          duplicateNameDesc: 'This tag name is already in use',
          createSuccess: 'Tag created',
          createSuccessDesc: (name) => `Tag "${name}" has been created`,
          createFailed: 'Failed to create tag',
          createFailedDesc: 'Unable to create the tag',
        },
      },
      selector: {
        manageLabel: 'Manage Tags',
        noTags: 'No tags available',
        noTagsDesc: 'Please create tags in settings first',
        loading: 'Loading...',
      },
      colors: {
        blue: 'Blue',
        green: 'Green',
        yellow: 'Yellow',
        red: 'Red',
        purple: 'Purple',
        pink: 'Pink',
        cyan: 'Cyan',
        gray: 'Gray',
      },
    },

    developer: {
      debugLogging: {
        title: 'Debug Logging',
        desc: 'Capture detailed logs to help diagnose issues',
        enabled: 'Debug mode',
        disabled: 'Debug mode',
        enabledDesc: 'Logging audio processing, API requests, and system operations',
        disabledDesc: 'Enable to capture detailed diagnostic information',
        currentLogFile: 'Current log file',
        openFolder: 'Open Logs Folder',
        copyPath: 'Copy Path',
        whatGetsLogged: 'What gets logged',
        items: {
          audioProcessing: 'Audio processing',
          apiRequests: 'API requests',
          ffmpegOperations: 'FFmpeg operations',
          systemDiagnostics: 'System diagnostics',
          transcriptionPipeline: 'Transcription pipeline',
          errorDetails: 'Error details',
        },
        performanceNote: 'Debug logging writes to disk continuously and may slightly affect performance. Disable when not troubleshooting.',
        sharingLogsTitle: 'Sharing logs for support',
        sharingSteps: {
          step1: 'Reproduce the issue while debug mode is enabled',
          step2: 'Click "Open Logs Folder" above',
          step3: 'Attach the most recent log file to your bug report',
        },
        logsPrivacy: 'Logs do not contain API keys or sensitive data',
        toast: {
          errorLoading: 'Error loading debug state',
          errorLoadingDesc: 'Could not retrieve debug logging status',
          enabled: 'Debug Logging Enabled',
          enabledDesc: 'Detailed logs are now being written to disk',
          disabled: 'Debug Logging Disabled',
          disabledDesc: 'Debug logging has been turned off',
          toggleError: (error) => `Failed to toggle debug logging: ${error}`,
          toggleErrorDesc: (error) => `Failed to toggle debug logging: ${error}`,
          openFolderError: (error) => `Failed to open logs folder: ${error}`,
          openFolderErrorDesc: (error) => `Failed to open logs folder: ${error}`,
          copied: 'Copied',
          copiedDesc: 'Log file path copied to clipboard',
          copyFailed: 'Copy Failed',
          copyFailedDesc: 'Could not copy path to clipboard',
        },
      },
      modelUsage: {
        title: 'Model Usage Log',
        exportCsv: 'Export CSV',
        localCalls: 'Local Calls',
        cloudCalls: 'Cloud Calls',
        fallbackCount: 'Fallbacks',
        time: 'Time',
        source: 'Source',
        model: 'Model',
        duration: 'Duration',
        fallback: 'Fallback',
        noRecords: 'No records yet',
        showing: (count) => `Showing ${count} records`,
      },
    },

    aiModels: {
      enableAI: 'Enable AI Text Enhancement',
      enableAIDesc: 'Use AI to automatically improve your transcriptions with punctuation, capitalization, and formatting',
      cloud: 'Cloud',
      local: 'Local',
      cloudDesc: 'Use cloud-based AI models (requires API key)',
      localDesc: 'Use local AI models (runs on your device)',
      provider: 'Provider',
      model: 'Model',
      apiKey: 'API Key',
      apiKeyOptional: 'API Key (Optional)',
      getApiKey: 'Get API Key',
      endpointUrl: 'Endpoint URL',
      endpointUrlPlaceholder: 'https://api.example.com/v1',
      endpointUrlDesc: 'Enter your custom OpenAI-compatible API endpoint',
      availableModels: 'Available Models',
      selectModel: 'Select Model',
      reset: 'Reset',
      refresh: 'Refresh',
      loading: 'Loading...',
      applyAndRefresh: 'Apply & Refresh',
      modelsWillReload: 'Models will reload after applying',
      enterEndpoint: 'Enter an endpoint URL above',
      fetchingModels: 'Fetching models...',
      noModelsReturned: 'No models returned from endpoint',
      customApiKeyHelp: 'Some providers may require an API key',
      custom: 'Custom',
    },

    windowControls: {
      minimize: 'Minimize',
      maximize: 'Maximize',
      restore: 'Restore',
      close: 'Close',
    },

    onboardingErrors: {
      hotkeyNotRegistered: 'Hotkey Not Registered',
      hotkeyNotRegisteredDesc: 'We couldn\'t register that hotkey. Please check if another application is using it or try a different key.',
      hotkeyError: 'Hotkey Error',
      hotkeyErrorDesc: 'We couldn\'t register that key. Please choose another hotkey.',
    },
    eula: {
      title: 'End User License Agreement',
      subtitle: 'Please review the license agreement before using XiFan TalkCode',
      agree: 'I Agree',
      decline: 'Decline',
      declineTitle: 'Decline License Agreement?',
      declineDescription: 'If you decline the license agreement, XiFan TalkCode will close. You can accept the agreement next time you launch the application.',
      declineConfirm: 'Quit Application',
      lastUpdated: 'Last updated: February 2026',
      sections: [
        {
          heading: '1. License Grant',
          content: 'XiFan TalkCode Team grants you a personal, non-exclusive, non-transferable, revocable license to use XiFan TalkCode software ("Software") on your personal computer. This license does not permit you to redistribute, sublicense, or make the Software available to third parties. The Software is licensed, not sold.',
        },
        {
          heading: '2. Audio Data & Privacy',
          content: 'XiFan TalkCode is designed with privacy as a core principle. By default, all voice recognition processing occurs locally on your device using embedded speech-to-text engines (such as Whisper and Parakeet). If you choose to enable cloud-based transcription (via OpenAI, Groq, or custom API endpoints), your audio data will be transmitted to the respective third-party servers according to their privacy policies. You have full control over whether audio data leaves your device through the transcription settings. XiFan TalkCode does not collect, store, or transmit your audio recordings or transcriptions to our servers.',
        },
        {
          heading: '3. Data Collection & Storage',
          content: 'Audio is captured through your microphone only during active recording sessions that you explicitly initiate via hotkey or click. No background listening or passive audio capture occurs at any time. Transcription results are stored locally in a database on your device. If you enable AI-powered text processing features, your transcribed text may be sent to the AI service provider you have configured. Custom dictionary entries, application preferences, and API keys are stored locally on your device and are never transmitted to XiFan servers.',
        },
        {
          heading: '4. Intellectual Property',
          content: 'The Software, including its source code, design, icons, and documentation, is the intellectual property of the XiFan TalkCode Team and is protected under applicable copyright and intellectual property laws. You retain full ownership of all content you create using the Software, including all transcribed text and processed outputs.',
        },
        {
          heading: '5. Disclaimer of Warranties',
          content: 'THE SOFTWARE IS PROVIDED "AS IS" WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. The XiFan TalkCode Team does not warrant that the Software will be error-free, that speech recognition results will be accurate, or that the Software will operate without interruption.',
        },
        {
          heading: '6. Limitation of Liability',
          content: 'TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE XIFAN TALKCODE TEAM SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF OR RELATED TO YOUR USE OF THE SOFTWARE, INCLUDING BUT NOT LIMITED TO LOSS OF DATA, LOSS OF PROFITS, OR BUSINESS INTERRUPTION. In no event shall the total liability exceed the amount you have paid for the Software.',
        },
        {
          heading: '7. Termination',
          content: 'This license is effective until terminated. It will terminate automatically if you fail to comply with any term of this agreement. You may terminate this license at any time by uninstalling and deleting all copies of the Software from your devices. Upon termination, all rights granted to you under this agreement will cease immediately.',
        },
      ],
    },
    existingData: {
      title: 'Existing Configuration Detected',
      description: 'Previous configuration data was found on this device. You can reset everything to start fresh, or keep the existing data and continue.',
      foundItems: 'Found data:',
      database: 'Transcription history database',
      apiKeys: 'API keys and settings',
      whisperModels: 'Whisper speech recognition models',
      parakeetModels: 'Parakeet speech recognition models',
      llmModels: 'Local AI language models',
      resetButton: 'Reset & Start Fresh',
      keepButton: 'Keep Existing Data',
      resetConfirmTitle: 'Reset All Data?',
      resetConfirmDescription: 'This will permanently delete all existing configuration, API keys, downloaded models, and transcription history. This action cannot be undone.',
      resetConfirmButton: 'Reset Everything',
      resetting: 'Resetting...',
      resetSuccess: 'All data has been reset successfully.',
      resetFailed: 'Failed to reset data. Please try again.',
    },
    modelDetails: {
      title: 'Model Details',
      source: {
        local: 'Local',
        cloud: 'Cloud',
        cloudFallback: 'Cloud (Fallback)',
        localFallback: 'Local (Fallback)',
        unknown: 'Unknown',
      },
      model: 'Model',
      language: 'Language',
      processingTime: 'Processing Time',
      duration: 'Audio Duration',
      volume: 'Max Volume',
      reasoning: 'AI Enhanced',
      timestamp: 'Timestamp',
      close: 'Close',
    },
    uiLanguages: {
      en: {
        label: 'English',
        nativeName: 'English',
      },
      zhCN: {
        label: 'Simplified Chinese',
        nativeName: '简体中文',
      },
      zhTW: {
        label: 'Traditional Chinese',
        nativeName: '繁體中文',
      },
      ja: {
        label: 'Japanese',
        nativeName: '日本語',
      },
      ko: {
        label: 'Korean',
        nativeName: '한국어',
      },
      ariaLabel: 'Select UI Language',
    },
  },

  'zh-CN': {
    common: {
      save: '保存',
      cancel: '取消',
      delete: '删除',
      add: '添加',
      remove: '移除',
      clear: '清空',
      search: '搜索',
      loading: '加载中...',
      error: '错误',
      success: '成功',
      yes: '是',
      no: '否',
      ok: '确定',
      back: '返回',
      next: '下一步',
      done: '完成',
      newVersion: '新版本',
      note: '注意',
    },

    settings: {
      title: '设置',

      sections: {
        general: {
          label: '通用',
          description: '外观、热键和启动',
        },
        transcription: {
          label: '转录',
          description: '语音转文字引擎',
        },
        dictionary: {
          label: '词典',
          description: '自定义词汇和短语',
        },
        aiModels: {
          label: 'AI 模型',
          description: '文本清理和增强',
        },
        agentConfig: {
          label: '智能体',
          description: '语音智能体设置',
        },
        prompts: {
          label: '提示词',
          description: '系统提示词工作室',
        },
        permissions: {
          label: '权限',
          description: '麦克风和辅助功能',
        },
        developer: {
          label: '开发者',
          description: '日志、诊断和数据',
        },
        tags: {
          label: '标签管理',
          description: '管理转录记录的标签分类',
        },
      },

      general: {
        updates: {
          title: '更新',
          currentVersion: '当前版本',
          checkForUpdates: '检查更新',
          checking: '检查中...',
          updateAvailable: (v) => `有可用更新：v${v}`,
          noUpdates: '已是最新版本',
          downloadUpdate: '下载更新',
          installing: '安装中...',
          installUpdate: '安装更新',
          installDescription: (v) => `准备安装更新${v ? ` v${v}` : ''}。应用将重启以完成安装。`,
          updateError: '更新错误',
          downloadFailed: '下载失败',
          installFailed: '安装失败',
          stillRunning: '仍在运行',
          stillRunningDesc: '羲梵 TalkCode 未自动重启。请手动退出应用以完成更新安装。',
          devMode: '开发版',
          latest: '已是最新',
          devBadge: '开发',
          updateBadge: '更新',
          latestBadge: '最新',
          updateAvailableTitle: '有可用更新',
          updateAvailableDesc: '有新版本可用',
          noUpdatesDesc: '您正在运行最新版本。',
          checkFailed: '检查失败',
          checkFailedDesc: '无法检查更新',
          checkButton: '检查更新',
          downloading: '下载中',
          downloadButton: '下载更新',
          installTitle: '安装更新',
          installDesc: '准备安装更新',
          installNote: '应用将重启以完成安装。',
          installButton: '安装并重启',
          installFailedDesc: '更新安装失败',
          restarting: '重启中...',
          whatsNew: '更新内容',
        },

        appearance: {
          title: '外观',
          description: '控制 羲梵 TalkCode 的外观',
          theme: '主题',
          themeDescription: '选择浅色、深色或跟随系统',
          themeDesc: '选择浅色、深色或跟随系统',
          light: '浅色',
          dark: '深色',
          auto: '自动',
        },

        uiLanguage: {
          title: 'UI 语言',
          description: '选择界面显示语言',
          label: '界面语言',
        },

        hotkey: {
          title: '听写热键',
          description: '启动和停止语音听写的组合键',
          activationMode: '激活模式',
        },

        startup: {
          title: '启动',
          launchAtLogin: '登录时启动',
          launchAtLoginDesc: '登录时自动启动 羲梵 TalkCode',
        },

        microphone: {
          title: '麦克风',
          description: '配置语音输入的麦克风设置',
          preferBuiltIn: '优先使用内置麦克风',
          preferBuiltInDesc: '使用设备的内置麦克风而非外接设备',
          selectDevice: '选择麦克风',
          systemDefault: '系统默认',
          refreshDevices: '刷新设备',
          test: '测试麦克风',
        },

        vad: {
          title: '语音端点检测 (VAD)',
          description: '自动过滤录音中的静音段，降低转录成本 30-50%',
          enableLabel: '启用静音过滤',
          enableDesc: '使用 AI 模型自动检测并移除录音中的静音部分',
          sensitivity: '灵敏度',
          lowSensitivity: '低灵敏度 - 过滤更多静音，适合安静环境',
          mediumSensitivity: '中等灵敏度 - 推荐设置',
          highSensitivity: '高灵敏度 - 保留更多音频，适合嘈杂环境',
        },
      },

      transcription: {
        title: '转录',
        description: '配置语音转文字引擎和识别设置',

        speechToText: {
          title: '语音转文字',
          useLocal: '使用本地 Whisper',
          useLocalDesc: '在您的设备上本地运行语音识别',
          provider: '提供商',
          model: '模型',
          allowFallback: '允许回退',
          allowFallbackDesc: '本地失败时使用云端转录',
        },
      strategy: {
        title: '转录策略',
        description: '选择转录时的模型使用策略',
        auto: '自动选择',
        autoDesc: '自动选择最佳模型（允许回退）',
        localOnly: '仅本地',
        localOnlyDesc: '始终使用本地模型（隐私优先,禁用回退）',
        cloudOnly: '仅在线',
        cloudOnlyDesc: '始终使用云端模型（质量最佳,禁用回退）',
        changeSuccess: '策略已更新',
        changeSuccessDesc: (strategy) => `转录策略已切换为: ${strategy}`,
      },
        recognitionLanguage: {
          title: '识别语言',
          description: '选择语音识别的语言。对于中文/日文/韩文，我们建议明确选择特定语言以获得最佳准确度。',
        },
        systemLanguageDetected: '检测到系统语言：',
        autoDetectWarning: (lang) => `⚠️ 自动检测对${lang}可能效果不佳，建议明确选择。`,
      },

      dictionary: {
        title: '自定义词典',
        description: '添加词汇或短语以提高识别准确度',
        addWord: '添加词汇',
        placeholder: '输入词汇或短语...',
        addWordTitle: '添加词汇或短语',
        placeholderExample: '例如 羲梵 TalkCode、Kubernetes、Dr. Martinez...',
        pressEnter: '按 Enter 添加',
        yourWords: '您的词汇',
        clearAll: '全部清空',
        clearDictTitle: '清空词典？',
        clearDictDesc: '这将移除自定义词典中的所有词汇。此操作无法撤销。',
        clearDictConfirm: '全部清空',
        noWordsYet: '尚未添加词汇',
        wordsWillAppear: '您添加的词汇将显示在此处',
        removeWord: '移除词汇',
        howItWorks: '工作原理',
        howItWorksDesc: '词典中的词汇将作为上下文提示提供给语音识别模型。这有助于正确识别不常见的名称、技术术语、品牌名称或经常被错误识别的内容。',
        howItWorksTip: '提示 — 对于难以识别的词汇，可以添加上下文短语，如"这个词是 Synty"。同时添加相关术语（例如"Synty"和"SyntyStudios"）也有助于模型理解正确的拼写。',
      },

      tags: {
        title: '标签管理',
        description: '创建和管理转录记录的标签，便于分类和筛选',
      },

      aiModels: {
        title: 'AI 文本增强',
        description: '配置 AI 模型进行文本清理和增强',
        useReasoning: '使用 AI 改进转录',
        useReasoningDesc: '应用 AI 模型修正语法和标点',
        provider: 'AI 提供商',
        model: '模型',
      },

      punctuation: {
        title: '自动标点预测',
        description: '使用 AI 智能添加标点符号，提升转录文本的可读性',
        enableLabel: '启用自动标点',
        enableDesc: '转录完成后自动添加标点符号',
        strengthTitle: '标点强度',
        light: '轻量',
        lightDesc: '仅添加基本标点',
        standard: '标准',
        standardDesc: '添加常用标点（推荐）',
        detailed: '详细',
        detailedDesc: '添加完整标点',
      },

      agentConfig: {
        title: '智能体配置',
        description: '配置语音智能体的身份和行为',
        agentName: '智能体名称',
        agentNamePlaceholder: '例如 Jarvis、Nova、Atlas...',
        agentNameUpdated: '智能体名称已更新',
        agentNameUpdatedDesc: (name) => `您的智能体现已命名为"${name}"。通过说"Hey ${name}"然后跟上您的指令来唤醒它。`,
        pickShortName: '选择简短且自然的名称以便口头呼唤',
        howItWorks: '工作原理',
        howItWorksDesc: (name) => `当您说"Hey ${name}"并紧跟一条指令时，AI 将从整理模式切换到指令模式。如果没有触发短语，它将简单地整理您的口述内容。`,
        examples: '示例',
        instruction: '指令',
        cleanup: '整理',
        exampleEmail: (name) => `Hey ${name}，写一封关于预算的正式邮件`,
        exampleProfessional: (name) => `Hey ${name}，让这段文字更专业`,
        exampleBullets: (name) => `Hey ${name}，将这段内容转换为要点列表`,
        exampleCleanup: '我们应该安排下周开个会',
      },

      prompts: {
        title: '提示词工作室',
        description: '自定义 AI 文本处理的系统提示词',
      },

      permissions: {
        title: '权限管理',
        description: '管理麦克风和辅助功能权限',
        microphoneTitle: '麦克风',
        microphoneDesc: '语音录制和听写所需',
        accessibilityTitle: '辅助功能',
        accessibilityDesc: '转录后自动粘贴所需',
        test: '测试',
        testAndGrant: '测试并授权',
        troubleshooting: '故障排除',
        resetAccessibility: '重置辅助功能权限',
        resetAccessibilityDesc: '通过在系统设置中移除并重新添加 羲梵 TalkCode 来修复重装或重新编译后的问题',
        troubleshoot: '排查问题',
      },

      developer: {
        title: '开发者',
        dataManagement: '数据管理',
        dataManagementDesc: '管理缓存模型和应用数据',
        modelCache: '模型缓存',
        open: '打开',
        removing: '移除中...',
        clearCacheButton: '清空缓存',
        resetAppData: '重置应用数据',
        resetAppDataDesc: '永久删除所有设置、转录记录和缓存数据',
        resetAllTitle: '重置所有应用数据',
        resetAllDesc: '这将永久删除 羲梵 TalkCode 的所有数据，包括：\n\n- 数据库和转录记录\n- 本地存储设置\n- 已下载模型\n- 环境文件\n\n您需要在系统设置中手动移除应用权限。\n\n此操作无法撤销。',
        deleteEverything: '删除所有内容',
        resetComplete: '重置完成',
        resetCompleteDesc: '所有应用数据已被移除。应用将重新加载。',
        resetFailed: '重置失败',
        resetFailedDesc: (error) => `重置失败：${error}`,
        reset: '重置',

        debug: {
          title: '调试',
          showLogs: '显示日志',
        },

        data: {
          title: '数据管理',
          clearCache: '清空缓存',
          removeModels: '移除已下载模型',
          removeModelsConfirm: '移除已下载模型？',
          removeModelsDesc: (path) => `这将删除所有本地缓存的 Whisper 模型 (${path}) 并释放磁盘空间。您可以从模型选择器重新下载。`,
        },
      },
    },

    app: {
      tooltips: {
        clickToSpeak: '点击说话',
        hotkeyToSpeak: (h) => `按 ${h} 说话`,
        recording: '录音中...',
        processing: '处理中...',
        stopListening: '停止监听',
        startListening: '开始监听',
      },

      menus: {
        hideForNow: '暂时隐藏',
        cancelRecording: '取消录音',
        cancelProcessing: '取消处理',
      },

      status: {
        recording: '录音中...',
        processing: '处理中...',
      },

      notifications: {
        hotkeyChanged: '热键已更改',
        hotkeyUnavailable: '热键不可用',
        hotkeyUnavailableDesc: '无法注册热键。请在设置中设置不同的热键。',
      },
    },

    onboarding: {
      steps: {
        welcome: {
          title: '欢迎',
          description: '欢迎使用 羲梵 TalkCode',
        },
        setup: {
          title: '设置',
          description: '让我们开始吧',
        },
        permissions: {
          title: '权限',
          description: '授予必要权限',
        },
        activation: {
          title: '激活',
          description: '选择如何激活语音输入',
        },
      },
      buttons: {
        next: '下一步',
        back: '返回',
        getStarted: '开始使用',
        finish: '完成',
      },
    },

    languageSetup: {
      title: '语言设置',
      description: (lang) => `已自动设置语音识别语言为${lang}。如需更改，请在设置中调整。`,
    },

    dialogs: {
      confirm: '确认',
      confirmDelete: '确认删除',
      areYouSure: '您确定吗？',
    },

    controlPanel: {
      title: '转录记录',
      clear: '清空',
      export: '导出：',
      exportSuccess: '导出成功',
      exportedCount: (count) => `已导出 ${count} 条转录记录`,
      loading: '加载中…',
      noTranscriptions: '暂无转录记录',
      press: '按下',
      toStart: '开始录音',
      noMatching: '没有匹配的转录记录',
      adjustFilters: '尝试调整筛选条件',
      copied: '已复制！',
      copiedDesc: '文本已复制到剪贴板',
      copyFailed: '复制失败',
      copyFailedDesc: '无法将文本复制到剪贴板',
      clearHistory: '清空历史',
      clearHistoryDesc: '确定要清空所有转录记录吗？此操作无法撤销。',
      historyCleared: '历史已清空',
      historyClearedDesc: (count) => `已移除 ${count} 条转录记录`,
      clearFailed: '清空失败',
      clearFailedDesc: '请稍后重试',
      deleteTranscription: '删除转录',
      deleteTranscriptionDesc: '确定要从记录中删除这条转录吗？',
      deleteFailed: '删除失败',
      deleteFailedAlreadyRemoved: '无法删除转录记录，可能已被移除。',
      deleteFailedTryAgain: '无法删除转录记录，请重试。',
      unableToLoad: '无法加载历史',
      unableToLoadDesc: '请稍后重试。',
      updateReady: '更新就绪',
      updateReadyDesc: '点击"安装更新"以重启并应用更新。',
      updateError: '更新错误',
      updateErrorDesc: '更新失败，请稍后重试。',
      installUpdate: '安装更新',
      installUpdateDesc: '更新将被安装，应用将重启。请确保已保存所有工作。',
      installFailed: '安装失败',
      installFailedDesc: '无法安装更新，请重试。',
      downloadFailed: '下载失败',
      downloadFailedDesc: '无法下载更新，请重试。',
      installing: '安装中...',
      updateAvailable: '有可用更新',
      aiCTA: {
        title: '使用 AI 增强转录',
        description: '自动修正语法、标点和格式。',
        button: '启用 AI 增强',
      },
      filter: {
        searchPlaceholder: '搜索转录内容...',
        sourceAll: '全部',
        sourceMic: '麦克风',
        sourceSystem: '系统音频',
        dateAll: '全部时间',
        dateToday: '今天',
        dateWeek: '本周',
        dateMonth: '本月',
      },
      more: '展开',
      less: '收起',
    },

    support: {
      contactSupport: '联系支持',
      submitBug: '提交 Bug',
    },

    titleBar: {
      quitTitle: '退出 羲梵 TalkCode？',
      quitDescription: '这将关闭 羲梵 TalkCode 并停止后台进程。',
      quit: '退出',
    },

    models: {
      deleteModel: '删除模型',
      deleteModelDesc: '确定要删除此模型吗？如果以后还想使用，需要重新下载。',
      downloadModel: '下载模型',
      downloading: '下载中...',
      downloaded: '已下载',
      notDownloaded: '未下载',
      modelSize: '模型大小',
      selectModel: '选择模型',
      availableModels: '可用模型',
    },

    tags: {
      manager: {
        title: '标签管理',
        existingTags: '现有标签',
        noTags: '暂无标签',
        noTagsDesc: '标签可以帮助你整理转录内容',
        createTag: '创建新标签',
        tagName: '标签名称',
        tagNamePlaceholder: '输入标签名称',
        selectColor: '选择颜色',
        creating: '创建中...',
        createButton: '创建标签',
        tips: {
          title: '提示',
          tip1: '使用标签对转录内容进行分类',
          tip2: '每条转录可以添加多个标签',
          tip3: '点击标签可以过滤转录内容',
        },
        toast: {
          loadFailed: '加载失败',
          loadFailedDesc: '无法加载标签列表',
          emptyName: '请输入标签名称',
          duplicateName: '标签已存在',
          duplicateNameDesc: '该标签名称已被使用',
          createSuccess: '标签已创建',
          createSuccessDesc: (name) => `标签 "${name}" 已创建`,
          createFailed: '创建标签失败',
          createFailedDesc: '无法创建标签',
        },
      },
      selector: {
        manageLabel: '管理标签',
        noTags: '暂无标签',
        noTagsDesc: '请先在设置中创建标签',
        loading: '加载中...',
      },
      colors: {
        blue: '蓝色',
        green: '绿色',
        yellow: '黄色',
        red: '红色',
        purple: '紫色',
        pink: '粉色',
        cyan: '青色',
        gray: '灰色',
      },
    },

    developer: {
      debugLogging: {
        title: '调试日志',
        desc: '捕获详细日志以帮助诊断问题',
        enabled: '调试模式',
        disabled: '调试模式',
        enabledDesc: '正在记录音频处理、API 请求和系统操作',
        disabledDesc: '启用以捕获详细的诊断信息',
        currentLogFile: '当前日志文件',
        openFolder: '打开日志文件夹',
        copyPath: '复制路径',
        whatGetsLogged: '记录的内容',
        items: {
          audioProcessing: '音频处理',
          apiRequests: 'API 请求',
          ffmpegOperations: 'FFmpeg 操作',
          systemDiagnostics: '系统诊断',
          transcriptionPipeline: '转录管道',
          errorDetails: '错误详情',
        },
        performanceNote: '调试日志不断写入磁盘，可能会略微影响性能。在不进行故障排除时禁用。',
        sharingLogsTitle: '分享日志以获取支持',
        sharingSteps: {
          step1: '在启用调试模式的情况下重现问题',
          step2: '点击上面的"打开日志文件夹"',
          step3: '将最近的日志文件附加到您的错误报告中',
        },
        logsPrivacy: '日志不包含 API 密钥或敏感数据',
        toast: {
          errorLoading: '加载调试状态出错',
          errorLoadingDesc: '无法获取调试日志状态',
          enabled: '调试日志已启用',
          enabledDesc: '详细日志正在写入磁盘',
          disabled: '调试日志已禁用',
          disabledDesc: '调试日志已关闭',
          toggleError: (error) => `切换调试日志失败：${error}`,
          toggleErrorDesc: (error) => `切换调试日志失败：${error}`,
          openFolderError: (error) => `打开日志文件夹失败：${error}`,
          openFolderErrorDesc: (error) => `打开日志文件夹失败：${error}`,
          copied: '已复制',
          copiedDesc: '日志文件路径已复制到剪贴板',
          copyFailed: '复制失败',
          copyFailedDesc: '无法复制路径到剪贴板',
        },
      },
      modelUsage: {
        title: '模型使用日志',
        exportCsv: '导出 CSV',
        localCalls: '本地调用',
        cloudCalls: '云端调用',
        fallbackCount: '回退次数',
        time: '时间',
        source: '来源',
        model: '模型',
        duration: '时长',
        fallback: '回退',
        noRecords: '暂无记录',
        showing: (count) => `显示 ${count} 条记录`,
      },
    },

    aiModels: {
      enableAI: '启用 AI 文本增强',
      enableAIDesc: '使用 AI 自动改进转录内容的标点、大小写和格式',
      cloud: '云端',
      local: '本地',
      cloudDesc: '使用云端 AI 模型（需要 API 密钥）',
      localDesc: '使用本地 AI 模型（在您的设备上运行）',
      provider: '提供商',
      model: '模型',
      apiKey: 'API 密钥',
      apiKeyOptional: 'API 密钥（可选）',
      getApiKey: '获取 API 密钥',
      endpointUrl: '端点 URL',
      endpointUrlPlaceholder: 'https://api.example.com/v1',
      endpointUrlDesc: '输入您的自定义 OpenAI 兼容 API 端点',
      availableModels: '可用模型',
      selectModel: '选择模型',
      reset: '重置',
      refresh: '刷新',
      loading: '加载中...',
      applyAndRefresh: '应用并刷新',
      modelsWillReload: '应用后将重新加载模型',
      enterEndpoint: '请在上方输入端点 URL',
      fetchingModels: '正在获取模型...',
      noModelsReturned: '端点未返回任何模型',
      customApiKeyHelp: '某些提供商可能需要 API 密钥',
      custom: '自定义',
    },

    windowControls: {
      minimize: '最小化',
      maximize: '最大化',
      restore: '还原',
      close: '关闭',
    },

    onboardingErrors: {
      hotkeyNotRegistered: '热键未注册',
      hotkeyNotRegisteredDesc: '无法注册该热键。请检查是否被其他应用程序占用，或尝试使用其他按键。',
      hotkeyError: '热键错误',
      hotkeyErrorDesc: '无法注册该按键。请选择其他热键。',
    },
    eula: {
      title: '用户许可协议',
      subtitle: '使用羲梵 TalkCode 前，请阅读并同意以下许可协议',
      agree: '同意',
      decline: '拒绝',
      declineTitle: '拒绝许可协议？',
      declineDescription: '如果您拒绝许可协议，羲梵 TalkCode 将关闭。您可以在下次启动应用时重新查看并接受协议。',
      declineConfirm: '退出应用',
      lastUpdated: '最后更新：2026 年 2 月',
      sections: [
        {
          heading: '一、许可授予',
          content: '羲梵 TalkCode 团队授予您一份个人的、非独占的、不可转让的、可撤销的许可，允许您在个人计算机上使用羲梵 TalkCode 软件（以下简称"本软件"）。本许可不允许您重新分发、再许可或向第三方提供本软件。本软件仅授权使用，不构成销售。',
        },
        {
          heading: '二、音频数据与隐私',
          content: '羲梵 TalkCode 以隐私保护为核心设计理念。默认情况下，所有语音识别处理均在您的设备本地完成，使用内置语音转文字引擎（如 Whisper 和 Parakeet）。如果您选择启用云端转录（通过 OpenAI、Groq 或自定义 API 端点），您的音频数据将根据相应第三方的隐私政策被传输至其服务器。您可以通过转录设置完全控制音频数据是否离开您的设备。羲梵 TalkCode 不会收集、存储或向我们的服务器传输您的录音或转录内容。',
        },
        {
          heading: '三、数据收集与存储',
          content: '音频仅在您通过快捷键或点击主动发起录音时通过麦克风采集。任何时候都不会进行后台监听或被动音频采集。转录结果存储在您设备本地的数据库中。如果您启用了 AI 文本处理功能，转录文本可能会发送到您所配置的 AI 服务提供商。自定义词典、应用偏好设置和 API 密钥均存储在本地设备上，不会传输至羲梵服务器。',
        },
        {
          heading: '四、知识产权',
          content: '本软件及其源代码、设计、图标和文档均为羲梵 TalkCode 团队的知识产权，受适用的著作权和知识产权法保护。您使用本软件创建的所有内容（包括所有转录文本和处理输出）的所有权归您所有。',
        },
        {
          heading: '五、免责声明',
          content: '本软件按"现状"提供，不附带任何明示或暗示的保证，包括但不限于对适销性、特定用途适用性和非侵权性的保证。羲梵 TalkCode 团队不保证本软件无错误、语音识别结果准确，或本软件能够不间断运行。',
        },
        {
          heading: '六、责任限制',
          content: '在适用法律允许的最大范围内，羲梵 TalkCode 团队不对因您使用本软件而产生的或与之相关的任何间接、附带、特殊、后果性或惩罚性损害承担责任，包括但不限于数据丢失、利润损失或业务中断。在任何情况下，总责任不超过您为本软件支付的金额。',
        },
        {
          heading: '七、终止',
          content: '本许可自生效之日起有效，直至终止。如果您未能遵守本协议的任何条款，本许可将自动终止。您可以随时通过卸载并删除设备上本软件的所有副本来终止本许可。许可终止后，本协议授予您的所有权利将立即停止。',
        },
      ],
    },
    existingData: {
      title: '检测到已有配置',
      description: '在此设备上发现了之前的配置数据。您可以重置所有数据重新开始，或保留现有数据继续使用。',
      foundItems: '发现以下数据：',
      database: '转录历史数据库',
      apiKeys: 'API 密钥和设置',
      whisperModels: 'Whisper 语音识别模型',
      parakeetModels: 'Parakeet 语音识别模型',
      llmModels: '本地 AI 语言模型',
      resetButton: '重置并重新开始',
      keepButton: '保留现有数据',
      resetConfirmTitle: '重置所有数据？',
      resetConfirmDescription: '此操作将永久删除所有配置、API 密钥、已下载的模型和转录历史记录。此操作无法撤消。',
      resetConfirmButton: '重置所有数据',
      resetting: '正在重置...',
      resetSuccess: '所有数据已成功重置。',
      resetFailed: '重置数据失败，请重试。',
    },
    modelDetails: {
      title: '模型详情',
      source: {
        local: '本地',
        cloud: '在线',
        cloudFallback: '在线(回退)',
        localFallback: '本地(回退)',
        unknown: '未知',
      },
      model: '模型',
      language: '语言',
      processingTime: '处理时间',
      duration: '音频时长',
      volume: '最大音量',
      reasoning: 'AI 增强',
      timestamp: '时间戳',
      close: '关闭',
    },
    uiLanguages: {
      en: {
        label: '英语',
        nativeName: 'English',
      },
      zhCN: {
        label: '简体中文',
        nativeName: '简体中文',
      },
      zhTW: {
        label: '繁体中文',
        nativeName: '繁體中文',
      },
      ja: {
        label: '日语',
        nativeName: '日本語',
      },
      ko: {
        label: '韩语',
        nativeName: '한국어',
      },
      ariaLabel: '选择界面语言',
    },
  },

  'zh-TW': {
    common: {
      save: '儲存',
      cancel: '取消',
      delete: '刪除',
      add: '新增',
      remove: '移除',
      clear: '清空',
      search: '搜尋',
      loading: '載入中...',
      error: '錯誤',
      success: '成功',
      yes: '是',
      no: '否',
      ok: '確定',
      back: '返回',
      next: '下一步',
      done: '完成',
      newVersion: '新版本',
      note: '注意',
    },

    settings: {
      title: '設定',

      sections: {
        general: {
          label: '一般',
          description: '外觀、快速鍵與啟動',
        },
        transcription: {
          label: '轉錄',
          description: '語音轉文字引擎',
        },
        dictionary: {
          label: '詞典',
          description: '自訂詞彙和短語',
        },
        aiModels: {
          label: 'AI 模型',
          description: '文字清理與增強',
        },
        agentConfig: {
          label: '智慧體',
          description: '語音智慧體設定',
        },
        prompts: {
          label: '提示詞',
          description: '系統提示詞工作室',
        },
        permissions: {
          label: '權限',
          description: '麥克風與輔助功能',
        },
        developer: {
          label: '開發者',
          description: '日誌、診斷與資料',
        },
        tags: {
          label: '標籤管理',
          description: '管理轉錄記錄的標籤分類',
        },
      },

      general: {
        updates: {
          title: '更新',
          currentVersion: '目前版本',
          checkForUpdates: '檢查更新',
          checking: '檢查中...',
          updateAvailable: (v) => `有可用更新：v${v}`,
          noUpdates: '已是最新版本',
          downloadUpdate: '下載更新',
          installing: '安裝中...',
          installUpdate: '安裝更新',
          installDescription: (v) => `準備安裝更新${v ? ` v${v}` : ''}。應用程式將重新啟動以完成安裝。`,
          updateError: '更新錯誤',
          downloadFailed: '下載失敗',
          installFailed: '安裝失敗',
          stillRunning: '仍在執行',
          stillRunningDesc: '羲梵 TalkCode 未自動重新啟動。請手動結束應用程式以完成更新安裝。',
          devMode: '開發版',
          latest: '已是最新',
          devBadge: '開發',
          updateBadge: '更新',
          latestBadge: '最新',
          updateAvailableTitle: '有可用更新',
          updateAvailableDesc: '有新版本可用',
          noUpdatesDesc: '您正在執行最新版本。',
          checkFailed: '檢查失敗',
          checkFailedDesc: '無法檢查更新',
          checkButton: '檢查更新',
          downloading: '下載中',
          downloadButton: '下載更新',
          installTitle: '安裝更新',
          installDesc: '準備安裝更新',
          installNote: '應用程式將重新啟動以完成安裝。',
          installButton: '安裝並重新啟動',
          installFailedDesc: '更新安裝失敗',
          restarting: '重新啟動中...',
          whatsNew: '更新內容',
        },

        appearance: {
          title: '外觀',
          description: '控制 羲梵 TalkCode 的外觀',
          theme: '主題',
          themeDescription: '選擇淺色、深色或跟隨系統',
          themeDesc: '選擇淺色、深色或跟隨系統',
          light: '淺色',
          dark: '深色',
          auto: '自動',
        },

        uiLanguage: {
          title: 'UI 語言',
          description: '選擇介面顯示語言',
          label: '介面語言',
        },

        hotkey: {
          title: '聽寫快速鍵',
          description: '啟動和停止語音聽寫的組合鍵',
          activationMode: '啟動模式',
        },

        startup: {
          title: '啟動',
          launchAtLogin: '登入時啟動',
          launchAtLoginDesc: '登入時自動啟動 羲梵 TalkCode',
        },

        microphone: {
          title: '麥克風',
          description: '設定語音輸入的麥克風',
          preferBuiltIn: '優先使用內建麥克風',
          preferBuiltInDesc: '使用裝置的內建麥克風而非外接裝置',
          selectDevice: '選擇麥克風',
          systemDefault: '系統預設',
          refreshDevices: '重新整理裝置',
          test: '測試麥克風',
        },

        vad: {
          title: '語音端點偵測 (VAD)',
          description: '自動過濾錄音中的靜音段，降低轉錄成本 30-50%',
          enableLabel: '啟用靜音過濾',
          enableDesc: '使用 AI 模型自動偵測並移除錄音中的靜音部分',
          sensitivity: '靈敏度',
          lowSensitivity: '低靈敏度 - 過濾更多靜音，適合安靜環境',
          mediumSensitivity: '中等靈敏度 - 推薦設定',
          highSensitivity: '高靈敏度 - 保留更多音訊，適合嘈雜環境',
        },
      },

      transcription: {
        title: '轉錄',
        description: '設定語音轉文字引擎和辨識設定',

        speechToText: {
          title: '語音轉文字',
          useLocal: '使用本機 Whisper',
          useLocalDesc: '在您的裝置上本機執行語音辨識',
          provider: '供應商',
          model: '模型',
          allowFallback: '允許回退',
          allowFallbackDesc: '本機失敗時使用雲端轉錄',
        },
      strategy: {
        title: '轉錄策略',
        description: '選擇轉錄時的模型使用策略',
        auto: '自動選擇',
        autoDesc: '自動選擇最佳模型（允許回退）',
        localOnly: '僅本機',
        localOnlyDesc: '始終使用本機模型（隱私優先,停用回退）',
        cloudOnly: '僅線上',
        cloudOnlyDesc: '始終使用雲端模型（品質最佳,停用回退）',
        changeSuccess: '策略已更新',
        changeSuccessDesc: (strategy) => `轉錄策略已切換為: ${strategy}`,
      },
        recognitionLanguage: {
          title: '辨識語言',
          description: '選擇語音辨識的語言。對於中文/日文/韓文，我們建議明確選擇特定語言以獲得最佳準確度。',
        },
        systemLanguageDetected: '偵測到系統語言：',
        autoDetectWarning: (lang) => `⚠️ 自動偵測對${lang}可能效果不佳，建議明確選擇。`,
      },

      dictionary: {
        title: '自訂詞典',
        description: '新增詞彙或短語以提高辨識準確度',
        addWord: '新增詞彙',
        placeholder: '輸入詞彙或短語...',
        addWordTitle: '新增詞彙或短語',
        placeholderExample: '例如 羲梵 TalkCode、Kubernetes、Dr. Martinez...',
        pressEnter: '按 Enter 新增',
        yourWords: '您的詞彙',
        clearAll: '全部清空',
        clearDictTitle: '清空詞典？',
        clearDictDesc: '這將移除自訂詞典中的所有詞彙。此操作無法復原。',
        clearDictConfirm: '全部清空',
        noWordsYet: '尚未新增詞彙',
        wordsWillAppear: '您新增的詞彙將顯示在此處',
        removeWord: '移除詞彙',
        howItWorks: '運作原理',
        howItWorksDesc: '詞典中的詞彙將作為上下文提示提供給語音辨識模型。這有助於正確辨識不常見的名稱、技術術語、品牌名稱或經常被錯誤辨識的內容。',
        howItWorksTip: '提示 — 對於難以辨識的詞彙，可以新增上下文短語，如「這個詞是 Synty」。同時新增相關術語（例如「Synty」和「SyntyStudios」）也有助於模型理解正確的拼寫。',
      },

      tags: {
        title: '標籤管理',
        description: '建立和管理轉錄記錄的標籤，便於分類和篩選',
      },

      aiModels: {
        title: 'AI 文字增強',
        description: '設定 AI 模型進行文字清理和增強',
        useReasoning: '使用 AI 改進轉錄',
        useReasoningDesc: '套用 AI 模型修正語法和標點',
        provider: 'AI 供應商',
        model: '模型',
      },

      punctuation: {
        title: '自動標點預測',
        description: '使用 AI 智慧新增標點符號，提升轉錄文字的可讀性',
        enableLabel: '啟用自動標點',
        enableDesc: '轉錄完成後自動新增標點符號',
        strengthTitle: '標點強度',
        light: '輕量',
        lightDesc: '僅新增基本標點',
        standard: '標準',
        standardDesc: '新增常用標點（推薦）',
        detailed: '詳細',
        detailedDesc: '新增完整標點',
      },

      agentConfig: {
        title: '智慧體設定',
        description: '設定語音智慧體的身份和行為',
        agentName: '智慧體名稱',
        agentNamePlaceholder: '例如 Jarvis、Nova、Atlas...',
        agentNameUpdated: '智慧體名稱已更新',
        agentNameUpdatedDesc: (name) => `您的智慧體現已命名為「${name}」。透過說「Hey ${name}」然後跟上您的指令來喚醒它。`,
        pickShortName: '選擇簡短且自然的名稱以便口頭呼喚',
        howItWorks: '運作原理',
        howItWorksDesc: (name) => `當您說「Hey ${name}」並緊跟一條指令時，AI 將從整理模式切換到指令模式。如果沒有觸發短語，它將簡單地整理您的口述內容。`,
        examples: '範例',
        instruction: '指令',
        cleanup: '整理',
        exampleEmail: (name) => `Hey ${name}，寫一封關於預算的正式郵件`,
        exampleProfessional: (name) => `Hey ${name}，讓這段文字更專業`,
        exampleBullets: (name) => `Hey ${name}，將這段內容轉換為要點列表`,
        exampleCleanup: '我們應該安排下週開個會',
      },

      prompts: {
        title: '提示詞工作室',
        description: '自訂 AI 文字處理的系統提示詞',
      },

      permissions: {
        title: '權限管理',
        description: '管理麥克風和輔助功能權限',
        microphoneTitle: '麥克風',
        microphoneDesc: '語音錄製和聽寫所需',
        accessibilityTitle: '輔助功能',
        accessibilityDesc: '轉錄後自動貼上所需',
        test: '測試',
        testAndGrant: '測試並授權',
        troubleshooting: '疑難排解',
        resetAccessibility: '重設輔助功能權限',
        resetAccessibilityDesc: '透過在系統設定中移除並重新新增 羲梵 TalkCode 來修復重新安裝或重新建置後的問題',
        troubleshoot: '排查問題',
      },

      developer: {
        title: '開發者',
        dataManagement: '資料管理',
        dataManagementDesc: '管理快取模型和應用程式資料',
        modelCache: '模型快取',
        open: '開啟',
        removing: '移除中...',
        clearCacheButton: '清空快取',
        resetAppData: '重設應用程式資料',
        resetAppDataDesc: '永久刪除所有設定、轉錄記錄和快取資料',
        resetAllTitle: '重設所有應用程式資料',
        resetAllDesc: '這將永久刪除 羲梵 TalkCode 的所有資料，包括：\n\n- 資料庫和轉錄記錄\n- 本機儲存設定\n- 已下載模型\n- 環境檔案\n\n您需要在系統設定中手動移除應用程式權限。\n\n此操作無法復原。',
        deleteEverything: '刪除所有內容',
        resetComplete: '重設完成',
        resetCompleteDesc: '所有應用程式資料已被移除。應用程式將重新載入。',
        resetFailed: '重設失敗',
        resetFailedDesc: (error) => `重設失敗：${error}`,
        reset: '重設',

        debug: {
          title: '偵錯',
          showLogs: '顯示日誌',
        },

        data: {
          title: '資料管理',
          clearCache: '清空快取',
          removeModels: '移除已下載模型',
          removeModelsConfirm: '移除已下載模型？',
          removeModelsDesc: (path) => `這將刪除所有本機快取的 Whisper 模型 (${path}) 並釋放磁碟空間。您可以從模型選擇器重新下載。`,
        },
      },
    },

    app: {
      tooltips: {
        clickToSpeak: '點擊說話',
        hotkeyToSpeak: (h) => `按 ${h} 說話`,
        recording: '錄音中...',
        processing: '處理中...',
        stopListening: '停止監聽',
        startListening: '開始監聽',
      },

      menus: {
        hideForNow: '暫時隱藏',
        cancelRecording: '取消錄音',
        cancelProcessing: '取消處理',
      },

      status: {
        recording: '錄音中...',
        processing: '處理中...',
      },

      notifications: {
        hotkeyChanged: '快速鍵已變更',
        hotkeyUnavailable: '快速鍵不可用',
        hotkeyUnavailableDesc: '無法註冊快速鍵。請在設定中設定不同的快速鍵。',
      },
    },

    onboarding: {
      steps: {
        welcome: {
          title: '歡迎',
          description: '歡迎使用 羲梵 TalkCode',
        },
        setup: {
          title: '設定',
          description: '讓我們開始吧',
        },
        permissions: {
          title: '權限',
          description: '授予必要權限',
        },
        activation: {
          title: '啟用',
          description: '選擇如何啟用語音輸入',
        },
      },
      buttons: {
        next: '下一步',
        back: '返回',
        getStarted: '開始使用',
        finish: '完成',
      },
    },

    languageSetup: {
      title: '語言設定',
      description: (lang) => `已自動設定語音辨識語言為${lang}。如需變更，請在設定中調整。`,
    },

    dialogs: {
      confirm: '確認',
      confirmDelete: '確認刪除',
      areYouSure: '您確定嗎？',
    },

    controlPanel: {
      title: '轉錄記錄',
      clear: '清空',
      export: '匯出：',
      exportSuccess: '匯出成功',
      exportedCount: (count) => `已匯出 ${count} 條轉錄記錄`,
      loading: '載入中…',
      noTranscriptions: '暫無轉錄記錄',
      press: '按下',
      toStart: '開始錄音',
      noMatching: '沒有符合的轉錄記錄',
      adjustFilters: '嘗試調整篩選條件',
      copied: '已複製！',
      copiedDesc: '文字已複製到剪貼簿',
      copyFailed: '複製失敗',
      copyFailedDesc: '無法將文字複製到剪貼簿',
      clearHistory: '清空歷史',
      clearHistoryDesc: '確定要清空所有轉錄記錄嗎？此操作無法復原。',
      historyCleared: '歷史已清空',
      historyClearedDesc: (count) => `已移除 ${count} 條轉錄記錄`,
      clearFailed: '清空失敗',
      clearFailedDesc: '請稍後重試',
      deleteTranscription: '刪除轉錄',
      deleteTranscriptionDesc: '確定要從記錄中刪除這條轉錄嗎？',
      deleteFailed: '刪除失敗',
      deleteFailedAlreadyRemoved: '無法刪除轉錄記錄，可能已被移除。',
      deleteFailedTryAgain: '無法刪除轉錄記錄，請重試。',
      unableToLoad: '無法載入歷史',
      unableToLoadDesc: '請稍後重試。',
      updateReady: '更新就緒',
      updateReadyDesc: '點擊「安裝更新」以重新啟動並套用更新。',
      updateError: '更新錯誤',
      updateErrorDesc: '更新失敗，請稍後重試。',
      installUpdate: '安裝更新',
      installUpdateDesc: '更新將被安裝，應用程式將重新啟動。請確保已儲存所有工作。',
      installFailed: '安裝失敗',
      installFailedDesc: '無法安裝更新，請重試。',
      downloadFailed: '下載失敗',
      downloadFailedDesc: '無法下載更新，請重試。',
      installing: '安裝中...',
      updateAvailable: '有可用更新',
      aiCTA: {
        title: '使用 AI 增強轉錄',
        description: '自動修正語法、標點和格式。',
        button: '啟用 AI 增強',
      },
      filter: {
        searchPlaceholder: '搜尋轉錄內容...',
        sourceAll: '全部',
        sourceMic: '麥克風',
        sourceSystem: '系統音訊',
        dateAll: '全部時間',
        dateToday: '今天',
        dateWeek: '本週',
        dateMonth: '本月',
      },
      more: '展開',
      less: '收起',
    },

    support: {
      contactSupport: '聯絡支援',
      submitBug: '提交 Bug',
    },

    titleBar: {
      quitTitle: '結束 羲梵 TalkCode？',
      quitDescription: '這將關閉 羲梵 TalkCode 並停止背景程序。',
      quit: '結束',
    },

    models: {
      deleteModel: '刪除模型',
      deleteModelDesc: '確定要刪除此模型嗎？如果以後還想使用，需要重新下載。',
      downloadModel: '下載模型',
      downloading: '下載中...',
      downloaded: '已下載',
      notDownloaded: '未下載',
      modelSize: '模型大小',
      selectModel: '選擇模型',
      availableModels: '可用模型',
    },

    tags: {
      manager: {
        title: '標籤管理',
        existingTags: '現有標籤',
        noTags: '暫無標籤',
        noTagsDesc: '標籤可以幫助你整理轉錄內容',
        createTag: '建立新標籤',
        tagName: '標籤名稱',
        tagNamePlaceholder: '輸入標籤名稱',
        selectColor: '選擇顏色',
        creating: '建立中...',
        createButton: '建立標籤',
        tips: {
          title: '提示',
          tip1: '使用標籤對轉錄內容進行分類',
          tip2: '每條轉錄可以添加多個標籤',
          tip3: '點擊標籤可以篩選轉錄內容',
        },
        toast: {
          loadFailed: '載入失敗',
          loadFailedDesc: '無法載入標籤列表',
          emptyName: '請輸入標籤名稱',
          duplicateName: '標籤已存在',
          duplicateNameDesc: '該標籤名稱已被使用',
          createSuccess: '標籤已建立',
          createSuccessDesc: (name) => `標籤 "${name}" 已建立`,
          createFailed: '建立標籤失敗',
          createFailedDesc: '無法建立標籤',
        },
      },
      selector: {
        manageLabel: '管理標籤',
        noTags: '暫無標籤',
        noTagsDesc: '請先在設定中建立標籤',
        loading: '載入中...',
      },
      colors: {
        blue: '藍色',
        green: '綠色',
        yellow: '黃色',
        red: '紅色',
        purple: '紫色',
        pink: '粉紅色',
        cyan: '青色',
        gray: '灰色',
      },
    },

    developer: {
      debugLogging: {
        title: '除錯日誌',
        desc: '捕捉詳細日誌以幫助診斷問題',
        enabled: '除錯模式',
        disabled: '除錯模式',
        enabledDesc: '正在記錄音訊處理、API 請求和系統操作',
        disabledDesc: '啟用以捕捉詳細的診斷資訊',
        currentLogFile: '目前日誌檔案',
        openFolder: '開啟日誌資料夾',
        copyPath: '複製路徑',
        whatGetsLogged: '記錄的內容',
        items: {
          audioProcessing: '音訊處理',
          apiRequests: 'API 請求',
          ffmpegOperations: 'FFmpeg 操作',
          systemDiagnostics: '系統診斷',
          transcriptionPipeline: '轉錄管道',
          errorDetails: '錯誤詳情',
        },
        performanceNote: '除錯日誌不斷寫入磁碟，可能會略微影響效能。在不進行故障排除時請停用。',
        sharingLogsTitle: '分享日誌以獲取支援',
        sharingSteps: {
          step1: '在啟用除錯模式的情況下重現問題',
          step2: '點擊上面的「開啟日誌資料夾」',
          step3: '將最近的日誌檔案附加到您的錯誤報告中',
        },
        logsPrivacy: '日誌不包含 API 金鑰或敏感資料',
        toast: {
          errorLoading: '載入除錯狀態出錯',
          errorLoadingDesc: '無法取得除錯日誌狀態',
          enabled: '除錯日誌已啟用',
          enabledDesc: '詳細日誌正在寫入磁碟',
          disabled: '除錯日誌已停用',
          disabledDesc: '除錯日誌已關閉',
          toggleError: (error) => `切換除錯日誌失敗：${error}`,
          toggleErrorDesc: (error) => `切換除錯日誌失敗：${error}`,
          openFolderError: (error) => `開啟日誌資料夾失敗：${error}`,
          openFolderErrorDesc: (error) => `開啟日誌資料夾失敗：${error}`,
          copied: '已複製',
          copiedDesc: '日誌檔案路徑已複製到剪貼簿',
          copyFailed: '複製失敗',
          copyFailedDesc: '無法複製路徑到剪貼簿',
        },
      },
      modelUsage: {
        title: '模型使用日誌',
        exportCsv: '匯出 CSV',
        localCalls: '本機呼叫',
        cloudCalls: '雲端呼叫',
        fallbackCount: '回退次數',
        time: '時間',
        source: '來源',
        model: '模型',
        duration: '時長',
        fallback: '回退',
        noRecords: '暫無記錄',
        showing: (count) => `顯示 ${count} 條記錄`,
      },
    },

    aiModels: {
      enableAI: '啟用 AI 文字增強',
      enableAIDesc: '使用 AI 自動改進轉錄內容的標點、大小寫和格式',
      cloud: '雲端',
      local: '本機',
      cloudDesc: '使用雲端 AI 模型（需要 API 金鑰）',
      localDesc: '使用本機 AI 模型（在您的裝置上執行）',
      provider: '提供者',
      model: '模型',
      apiKey: 'API 金鑰',
      apiKeyOptional: 'API 金鑰（選填）',
      getApiKey: '取得 API 金鑰',
      endpointUrl: '端點 URL',
      endpointUrlPlaceholder: 'https://api.example.com/v1',
      endpointUrlDesc: '輸入您的自訂 OpenAI 相容 API 端點',
      availableModels: '可用模型',
      selectModel: '選擇模型',
      reset: '重設',
      refresh: '重新整理',
      loading: '載入中...',
      applyAndRefresh: '套用並重新整理',
      modelsWillReload: '套用後將重新載入模型',
      enterEndpoint: '請在上方輸入端點 URL',
      fetchingModels: '正在取得模型...',
      noModelsReturned: '端點未傳回任何模型',
      customApiKeyHelp: '某些提供者可能需要 API 金鑰',
      custom: '自訂',
    },

    windowControls: {
      minimize: '最小化',
      maximize: '最大化',
      restore: '還原',
      close: '關閉',
    },

    onboardingErrors: {
      hotkeyNotRegistered: '熱鍵未註冊',
      hotkeyNotRegisteredDesc: '無法註冊該熱鍵。請檢查是否被其他應用程式占用，或嘗試使用其他按鍵。',
      hotkeyError: '熱鍵錯誤',
      hotkeyErrorDesc: '無法註冊該按鍵。請選擇其他熱鍵。',
    },
    eula: {
      title: '使用者授權合約',
      subtitle: '使用羲梵 TalkCode 前，請閱讀並同意以下授權合約',
      agree: '同意',
      decline: '拒絕',
      declineTitle: '拒絕授權合約？',
      declineDescription: '如果您拒絕授權合約，羲梵 TalkCode 將關閉。您可以在下次啟動應用程式時重新查看並接受合約。',
      declineConfirm: '退出應用',
      lastUpdated: '最後更新：2026 年 2 月',
      sections: [
        {
          heading: '一、授權許可',
          content: '羲梵 TalkCode 團隊授予您一份個人的、非獨占的、不可轉讓的、可撤銷的授權，允許您在個人電腦上使用羲梵 TalkCode 軟體（以下簡稱「本軟體」）。本授權不允許您重新散布、再授權或向第三方提供本軟體。本軟體僅授權使用，不構成銷售。',
        },
        {
          heading: '二、音訊資料與隱私',
          content: '羲梵 TalkCode 以隱私保護為核心設計理念。預設情況下，所有語音辨識處理均在您的裝置本機完成，使用內建語音轉文字引擎（如 Whisper 和 Parakeet）。如果您選擇啟用雲端轉錄（透過 OpenAI、Groq 或自訂 API 端點），您的音訊資料將根據相應第三方的隱私政策被傳輸至其伺服器。您可以透過轉錄設定完全控制音訊資料是否離開您的裝置。羲梵 TalkCode 不會收集、儲存或向我們的伺服器傳輸您的錄音或轉錄內容。',
        },
        {
          heading: '三、資料收集與儲存',
          content: '音訊僅在您透過快捷鍵或點擊主動發起錄音時透過麥克風擷取。任何時候都不會進行背景監聽或被動音訊擷取。轉錄結果儲存在您裝置本機的資料庫中。如果您啟用了 AI 文字處理功能，轉錄文字可能會傳送到您所設定的 AI 服務提供商。自訂詞典、應用程式偏好設定和 API 金鑰均儲存在本機裝置上，不會傳輸至羲梵伺服器。',
        },
        {
          heading: '四、智慧財產權',
          content: '本軟體及其原始碼、設計、圖示和文件均為羲梵 TalkCode 團隊的智慧財產權，受適用的著作權和智慧財產權法保護。您使用本軟體建立的所有內容（包括所有轉錄文字和處理輸出）的所有權歸您所有。',
        },
        {
          heading: '五、免責聲明',
          content: '本軟體按「現狀」提供，不附帶任何明示或暗示的保證，包括但不限於對適銷性、特定用途適用性和非侵權性的保證。羲梵 TalkCode 團隊不保證本軟體無錯誤、語音辨識結果準確，或本軟體能夠不間斷運行。',
        },
        {
          heading: '六、責任限制',
          content: '在適用法律允許的最大範圍內，羲梵 TalkCode 團隊不對因您使用本軟體而產生的或與之相關的任何間接、附帶、特殊、後果性或懲罰性損害承擔責任，包括但不限於資料遺失、利潤損失或業務中斷。在任何情況下，總責任不超過您為本軟體支付的金額。',
        },
        {
          heading: '七、終止',
          content: '本授權自生效之日起有效，直至終止。如果您未能遵守本合約的任何條款，本授權將自動終止。您可以隨時透過解除安裝並刪除裝置上本軟體的所有副本來終止本授權。授權終止後，本合約授予您的所有權利將立即停止。',
        },
      ],
    },
    existingData: {
      title: '偵測到已有設定',
      description: '在此裝置上發現了先前的設定資料。您可以重置所有資料重新開始，或保留現有資料繼續使用。',
      foundItems: '發現以下資料：',
      database: '轉錄歷史資料庫',
      apiKeys: 'API 金鑰和設定',
      whisperModels: 'Whisper 語音辨識模型',
      parakeetModels: 'Parakeet 語音辨識模型',
      llmModels: '本機 AI 語言模型',
      resetButton: '重置並重新開始',
      keepButton: '保留現有資料',
      resetConfirmTitle: '重置所有資料？',
      resetConfirmDescription: '此操作將永久刪除所有設定、API 金鑰、已下載的模型和轉錄歷史記錄。此操作無法復原。',
      resetConfirmButton: '重置所有資料',
      resetting: '正在重置...',
      resetSuccess: '所有資料已成功重置。',
      resetFailed: '重置資料失敗，請重試。',
    },
    modelDetails: {
      title: '模型詳情',
      source: {
        local: '本機',
        cloud: '線上',
        cloudFallback: '線上(回退)',
        localFallback: '本機(回退)',
        unknown: '未知',
      },
      model: '模型',
      language: '語言',
      processingTime: '處理時間',
      duration: '音訊時長',
      volume: '最大音量',
      reasoning: 'AI 增強',
      timestamp: '時間戳記',
      close: '關閉',
    },
    uiLanguages: {
      en: {
        label: '英語',
        nativeName: 'English',
      },
      zhCN: {
        label: '簡體中文',
        nativeName: '简体中文',
      },
      zhTW: {
        label: '繁體中文',
        nativeName: '繁體中文',
      },
      ja: {
        label: '日語',
        nativeName: '日本語',
      },
      ko: {
        label: '韓語',
        nativeName: '한국어',
      },
      ariaLabel: '選擇介面語言',
    },
  },

  'ja': {
    common: {
      save: '保存',
      cancel: 'キャンセル',
      delete: '削除',
      add: '追加',
      remove: '削除',
      clear: 'クリア',
      search: '検索',
      loading: '読み込み中...',
      error: 'エラー',
      success: '成功',
      yes: 'はい',
      no: 'いいえ',
      ok: 'OK',
      back: '戻る',
      next: '次へ',
      done: '完了',
      newVersion: '新しいバージョン',
      note: '注意',
    },

    settings: {
      title: '設定',

      sections: {
        general: {
          label: '一般',
          description: '外観、ホットキー、起動',
        },
        transcription: {
          label: '文字起こし',
          description: '音声テキスト変換エンジン',
        },
        dictionary: {
          label: '辞書',
          description: 'カスタム単語とフレーズ',
        },
        aiModels: {
          label: 'AI モデル',
          description: 'テキストのクリーンアップと強化',
        },
        agentConfig: {
          label: 'エージェント',
          description: '音声エージェント設定',
        },
        prompts: {
          label: 'プロンプト',
          description: 'システムプロンプトスタジオ',
        },
        permissions: {
          label: '権限',
          description: 'マイクとアクセシビリティ',
        },
        developer: {
          label: '開発者',
          description: 'ログ、診断、データ',
        },
        tags: {
          label: 'タグ管理',
          description: '文字起こしのタグ分類を管理',
        },
      },

      general: {
        updates: {
          title: '更新',
          currentVersion: '現在のバージョン',
          checkForUpdates: '更新を確認',
          checking: '確認中...',
          updateAvailable: (v) => `アップデート可能: v${v}`,
          noUpdates: '最新バージョンです',
          downloadUpdate: '更新をダウンロード',
          installing: 'インストール中...',
          installUpdate: '更新をインストール',
          installDescription: (v) => `更新${v ? ` v${v}` : ''}をインストールする準備ができました。インストールを完了するためにアプリが再起動します。`,
          updateError: '更新エラー',
          downloadFailed: 'ダウンロード失敗',
          installFailed: 'インストール失敗',
          stillRunning: '実行中',
          stillRunningDesc: '羲梵 TalkCode は自動的に再起動しませんでした。更新のインストールを完了するには、手動でアプリを終了してください。',
          devMode: '開発版',
          latest: '最新版',
          devBadge: '開発',
          updateBadge: '更新',
          latestBadge: '最新',
          updateAvailableTitle: '更新が利用可能',
          updateAvailableDesc: '新しいバージョンが利用可能です',
          noUpdatesDesc: '最新バージョンを使用中です。',
          checkFailed: '確認失敗',
          checkFailedDesc: '更新の確認に失敗しました',
          checkButton: '更新を確認',
          downloading: 'ダウンロード中',
          downloadButton: '更新をダウンロード',
          installTitle: '更新をインストール',
          installDesc: '更新をインストールする準備ができました',
          installNote: 'インストールを完了するためにアプリが再起動します。',
          installButton: 'インストールして再起動',
          installFailedDesc: '更新のインストールに失敗しました',
          restarting: '再起動中...',
          whatsNew: '新機能',
        },

        appearance: {
          title: '外観',
          description: '羲梵 TalkCode の外観を制御',
          theme: 'テーマ',
          themeDescription: 'ライト、ダーク、またはシステムに合わせる',
          themeDesc: 'ライト、ダーク、またはシステムに合わせる',
          light: 'ライト',
          dark: 'ダーク',
          auto: '自動',
        },

        uiLanguage: {
          title: 'UI 言語',
          description: 'ユーザーインターフェースの表示言語を選択',
          label: 'インターフェース言語',
        },

        hotkey: {
          title: 'ディクテーションホットキー',
          description: '音声入力を開始・停止するキーの組み合わせ',
          activationMode: 'アクティベーションモード',
        },

        startup: {
          title: '起動',
          launchAtLogin: 'ログイン時に起動',
          launchAtLoginDesc: 'ログイン時に 羲梵 TalkCode を自動的に起動',
        },

        microphone: {
          title: 'マイク',
          description: '音声入力のマイク設定',
          preferBuiltIn: '内蔵マイクを優先',
          preferBuiltInDesc: '外部デバイスではなくデバイスの内蔵マイクを使用',
          selectDevice: 'マイクを選択',
          systemDefault: 'システムデフォルト',
          refreshDevices: 'デバイスを更新',
          test: 'マイクをテスト',
        },

        vad: {
          title: '音声アクティビティ検出 (VAD)',
          description: '録音から自動的にサイレンスをフィルタリングし、文字起こしコストを30-50%削減',
          enableLabel: 'サイレンスフィルタリングを有効化',
          enableDesc: 'AIを使用して録音からサイレンスを自動検出・除去',
          sensitivity: '感度',
          lowSensitivity: '低感度 - より多くのサイレンスをフィルタリング、静かな環境に適合',
          mediumSensitivity: '中感度 - 推奨設定',
          highSensitivity: '高感度 - より多くの音声を保持、騒がしい環境に適合',
        },
      },

      transcription: {
        title: '文字起こし',
        description: '音声テキスト変換エンジンと認識設定',

        speechToText: {
          title: '音声テキスト変換',
          useLocal: 'ローカル Whisper を使用',
          useLocalDesc: 'デバイス上でローカルに音声認識を実行',
          provider: 'プロバイダー',
          model: 'モデル',
          allowFallback: 'フォールバックを許可',
          allowFallbackDesc: 'ローカル失敗時にクラウド文字起こしを使用',
        },
      strategy: {
        title: '文字起こし戦略',
        description: '文字起こし時のモデル使用戦略を選択',
        auto: '自動選択',
        autoDesc: '最適なモデルを自動選択（フォールバック許可）',
        localOnly: 'ローカルのみ',
        localOnlyDesc: '常にローカルモデルを使用（プライバシー優先,フォールバック無効）',
        cloudOnly: 'クラウドのみ',
        cloudOnlyDesc: '常にクラウドモデルを使用（最高品質,フォールバック無効）',
        changeSuccess: '戦略が更新されました',
        changeSuccessDesc: (strategy) => `文字起こし戦略が次に変更されました: ${strategy}`,
      },
        recognitionLanguage: {
          title: '認識言語',
          description: '音声認識の言語を選択します。中国語/日本語/韓国語の場合、最高の精度を得るために特定の言語を選択することをお勧めします。',
        },
        systemLanguageDetected: 'システム言語を検出:',
        autoDetectWarning: (lang) => `⚠️ 自動検出は${lang}では正常に動作しない可能性があります。明示的に選択することを検討してください。`,
      },

      dictionary: {
        title: 'カスタム辞書',
        description: '認識精度を向上させるために単語やフレーズを追加',
        addWord: '単語を追加',
        placeholder: '単語またはフレーズを入力...',
        addWordTitle: '単語またはフレーズを追加',
        placeholderExample: '例: 羲梵 TalkCode、Kubernetes、Dr. Martinez...',
        pressEnter: 'Enterで追加',
        yourWords: '登録した単語',
        clearAll: 'すべてクリア',
        clearDictTitle: '辞書をクリアしますか？',
        clearDictDesc: 'カスタム辞書のすべての単語が削除されます。この操作は元に戻せません。',
        clearDictConfirm: 'すべてクリア',
        noWordsYet: 'まだ単語が追加されていません',
        wordsWillAppear: '追加した単語がここに表示されます',
        removeWord: '単語を削除',
        howItWorks: '仕組み',
        howItWorksDesc: '辞書の単語は音声認識モデルにコンテキストヒントとして提供されます。珍しい名前、技術用語、ブランド名、よく誤認識される言葉を正確に識別するのに役立ちます。',
        howItWorksTip: 'ヒント — 難しい単語には、単語自体に加えて「その単語はSynty」のようなコンテキストフレーズを追加してください。関連用語（例: 「Synty」と「SyntyStudios」）を追加すると、モデルが意図したスペルを理解するのに役立ちます。',
      },

      tags: {
        title: 'タグ管理',
        description: '文字起こしのタグを作成・管理して簡単に分類・フィルタリング',
      },

      aiModels: {
        title: 'AI テキスト強化',
        description: 'テキストのクリーンアップと強化のための AI モデル設定',
        useReasoning: 'AI で文字起こしを改善',
        useReasoningDesc: 'AI モデルを適用して文法と句読点を修正',
        provider: 'AI プロバイダー',
        model: 'モデル',
      },

      punctuation: {
        title: '自動句読点',
        description: 'AIを使用してインテリジェントに句読点を追加し、文字起こしの読みやすさを向上',
        enableLabel: '自動句読点を有効化',
        enableDesc: '文字起こし後に自動的に句読点を追加',
        strengthTitle: '句読点の強度',
        light: 'ライト',
        lightDesc: '基本的な句読点のみ追加',
        standard: 'スタンダード',
        standardDesc: '一般的な句読点を追加（推奨）',
        detailed: '詳細',
        detailedDesc: '完全な句読点を追加',
      },

      agentConfig: {
        title: 'エージェント設定',
        description: '音声エージェントのアイデンティティと動作を設定',
        agentName: 'エージェント名',
        agentNamePlaceholder: '例: Jarvis、Nova、Atlas...',
        agentNameUpdated: 'エージェント名が更新されました',
        agentNameUpdatedDesc: (name) => `エージェントの名前が「${name}」になりました。「ヘイ${name}」の後に指示を言ってください。`,
        pickShortName: '声に出して言いやすい短い名前を選んでください',
        howItWorks: '仕組み',
        howItWorksDesc: (name) => `「ヘイ${name}」の後に指示を言うと、AIはクリーンアップモードから指示モードに切り替わります。トリガーフレーズなしでは、単にディクテーションをクリーンアップします。`,
        examples: '例',
        instruction: '指示',
        cleanup: 'クリーンアップ',
        exampleEmail: (name) => `ヘイ${name}、予算についてフォーマルなメールを書いて`,
        exampleProfessional: (name) => `ヘイ${name}、もっとプロフェッショナルにして`,
        exampleBullets: (name) => `ヘイ${name}、箇条書きに変換して`,
        exampleCleanup: '来週の会議をスケジュールしましょう',
      },

      prompts: {
        title: 'プロンプトスタジオ',
        description: 'AI テキスト処理のシステムプロンプトをカスタマイズ',
      },

      permissions: {
        title: '権限',
        description: 'マイクとアクセシビリティの権限を管理',
        microphoneTitle: 'マイク',
        microphoneDesc: '音声録音とディクテーションに必要',
        accessibilityTitle: 'アクセシビリティ',
        accessibilityDesc: '文字起こし後の自動貼り付けに必要',
        test: 'テスト',
        testAndGrant: 'テストと許可',
        troubleshooting: 'トラブルシューティング',
        resetAccessibility: 'アクセシビリティ権限をリセット',
        resetAccessibilityDesc: 'アプリの再インストールまたは再ビルド後に、システム設定で羲梵 TalkCodeを削除して再追加して問題を修正',
        troubleshoot: 'トラブルシュート',
      },

      developer: {
        title: '開発者',
        dataManagement: 'データ管理',
        dataManagementDesc: 'キャッシュされたモデルとアプリケーションデータを管理',
        modelCache: 'モデルキャッシュ',
        open: '開く',
        removing: '削除中...',
        clearCacheButton: 'キャッシュをクリア',
        resetAppData: 'アプリデータをリセット',
        resetAppDataDesc: 'すべての設定、文字起こし、キャッシュデータを完全に削除',
        resetAllTitle: 'すべてのアプリデータをリセット',
        resetAllDesc: 'これにより、羲梵 TalkCodeのすべてのデータが完全に削除されます:\n\n- データベースと文字起こし\n- ローカルストレージ設定\n- ダウンロードしたモデル\n- 環境ファイル\n\nシステム設定でアプリの権限を手動で削除する必要があります。\n\nこの操作は元に戻せません。',
        deleteEverything: 'すべて削除',
        resetComplete: 'リセット完了',
        resetCompleteDesc: 'すべてのアプリデータが削除されました。アプリがリロードされます。',
        resetFailed: 'リセット失敗',
        resetFailedDesc: (error) => `リセットに失敗しました: ${error}`,
        reset: 'リセット',

        debug: {
          title: 'デバッグ',
          showLogs: 'ログを表示',
        },

        data: {
          title: 'データ管理',
          clearCache: 'キャッシュをクリア',
          removeModels: 'ダウンロードしたモデルを削除',
          removeModelsConfirm: 'ダウンロードしたモデルを削除しますか？',
          removeModelsDesc: (path) => `これにより、ローカルにキャッシュされたすべての Whisper モデル (${path}) が削除され、ディスク容量が解放されます。モデルピッカーから再度ダウンロードできます。`,
        },

        debugLogging: {
          title: 'デバッグログ',
          desc: '詳細なログをキャプチャして問題の診断に役立てる',
          enabled: 'デバッグモード',
          disabled: 'デバッグモード',
          enabledDesc: '音声処理、API リクエスト、およびシステム操作をログに記録',
          disabledDesc: '有効にして詳細な診断情報をキャプチャ',
          currentLogFile: '現在のログファイル',
          openFolder: 'ログフォルダを開く',
          copyPath: 'パスをコピー',
          whatGetsLogged: 'ログに記録される内容',
          items: {
            audioProcessing: '音声処理',
            apiRequests: 'API リクエスト',
            ffmpegOperations: 'FFmpeg 操作',
            systemDiagnostics: 'システム診断',
            transcriptionPipeline: '文字起こしパイプライン',
            errorDetails: 'エラーの詳細',
          },
          performanceNote: 'デバッグログは継続的にディスクに書き込まれ、パフォーマンスにわずかな影響を与える可能性があります。トラブルシューティング時以外は無効にしてください。',
          sharingLogsTitle: 'サポートのためのログの共有',
          sharingSteps: {
            step1: 'デバッグモードを有効にした状態で問題を再現する',
            step2: '上記の「ログフォルダを開く」をクリック',
            step3: '最新のログファイルをバグレポートに添付',
          },
          logsPrivacy: 'ログには API キーや機密データは含まれません',
          toast: {
            errorLoading: 'デバッグ状態の読み込みエラー',
            errorLoadingDesc: 'デバッグログの状態を取得できませんでした',
            enabled: 'デバッグログが有効になりました',
            enabledDesc: '詳細ログがディスクに書き込まれています',
            disabled: 'デバッグログが無効になりました',
            disabledDesc: 'デバッグログがオフになりました',
            toggleError: (error) => `デバッグログのトグルに失敗しました: ${error}`,
            toggleErrorDesc: (error) => `デバッグログのトグルに失敗しました: ${error}`,
            openFolderError: (error) => `ログフォルダを開くのに失敗しました: ${error}`,
            openFolderErrorDesc: (error) => `ログフォルダを開くのに失敗しました: ${error}`,
            copied: 'コピーしました',
            copiedDesc: 'ログファイルパスがクリップボードにコピーされました',
            copyFailed: 'コピー失敗',
            copyFailedDesc: 'パスをクリップボードにコピーできませんでした',
          },
        },
      },
    },

    app: {
      tooltips: {
        clickToSpeak: 'クリックして話す',
        hotkeyToSpeak: (h) => `${h} で話す`,
        recording: '録音中...',
        processing: '処理中...',
        stopListening: 'リスニングを停止',
        startListening: 'リスニングを開始',
      },

      menus: {
        hideForNow: '今は非表示',
        cancelRecording: '録音をキャンセル',
        cancelProcessing: '処理をキャンセル',
      },

      status: {
        recording: '録音中...',
        processing: '処理中...',
      },

      notifications: {
        hotkeyChanged: 'ホットキーが変更されました',
        hotkeyUnavailable: 'ホットキー使用不可',
        hotkeyUnavailableDesc: 'ホットキーを登録できませんでした。設定で別のホットキーを設定してください。',
      },
    },

    onboarding: {
      steps: {
        welcome: {
          title: 'ようこそ',
          description: '羲梵 TalkCode へようこそ',
        },
        setup: {
          title: 'セットアップ',
          description: '始めましょう',
        },
        permissions: {
          title: '権限',
          description: '必要な権限を付与',
        },
        activation: {
          title: 'アクティベーション',
          description: '音声入力の起動方法を選択',
        },
      },
      buttons: {
        next: '次へ',
        back: '戻る',
        getStarted: '始める',
        finish: '完了',
      },
    },

    languageSetup: {
      title: '言語設定',
      description: (lang) => `音声認識言語が自動的に${lang}に設定されました。必要に応じて設定で変更できます。`,
    },

    dialogs: {
      confirm: '確認',
      confirmDelete: '削除を確認',
      areYouSure: 'よろしいですか？',
    },

    controlPanel: {
      title: '文字起こし',
      clear: 'クリア',
      export: 'エクスポート：',
      exportSuccess: 'エクスポート成功',
      exportedCount: (count) => `${count}件の文字起こしをエクスポートしました`,
      loading: '読み込み中…',
      noTranscriptions: '文字起こしはまだありません',
      press: '',
      toStart: 'を押して開始',
      noMatching: '一致する文字起こしがありません',
      adjustFilters: 'フィルターを調整してみてください',
      copied: 'コピー完了！',
      copiedDesc: 'テキストをクリップボードにコピーしました',
      copyFailed: 'コピー失敗',
      copyFailedDesc: 'テキストをクリップボードにコピーできませんでした',
      clearHistory: '履歴をクリア',
      clearHistoryDesc: 'すべての文字起こしをクリアしますか？この操作は元に戻せません。',
      historyCleared: '履歴をクリアしました',
      historyClearedDesc: (count) => `${count}件の文字起こしを削除しました`,
      clearFailed: 'クリア失敗',
      clearFailedDesc: 'もう一度お試しください',
      deleteTranscription: '文字起こしを削除',
      deleteTranscriptionDesc: 'この文字起こしを記録から削除しますか？',
      deleteFailed: '削除失敗',
      deleteFailedAlreadyRemoved: '文字起こしを削除できませんでした。既に削除されている可能性があります。',
      deleteFailedTryAgain: '文字起こしを削除できませんでした。もう一度お試しください。',
      unableToLoad: '履歴を読み込めません',
      unableToLoadDesc: 'しばらくしてからもう一度お試しください。',
      updateReady: '更新準備完了',
      updateReadyDesc: '「更新をインストール」をクリックして再起動し、更新を適用します。',
      updateError: '更新エラー',
      updateErrorDesc: '更新に失敗しました。後でもう一度お試しください。',
      installUpdate: '更新をインストール',
      installUpdateDesc: '更新がインストールされ、アプリが再起動します。作業を保存してください。',
      installFailed: 'インストール失敗',
      installFailedDesc: '更新をインストールできませんでした。もう一度お試しください。',
      downloadFailed: 'ダウンロード失敗',
      downloadFailedDesc: '更新をダウンロードできませんでした。もう一度お試しください。',
      installing: 'インストール中...',
      updateAvailable: '更新あり',
      aiCTA: {
        title: 'AIで文字起こしを強化',
        description: '文法、句読点、書式を自動的に修正します。',
        button: 'AI強化を有効にする',
      },
      filter: {
        searchPlaceholder: '文字起こしを検索...',
        sourceAll: 'すべて',
        sourceMic: 'マイク',
        sourceSystem: 'システム音声',
        dateAll: '全期間',
        dateToday: '今日',
        dateWeek: '今週',
        dateMonth: '今月',
      },
      more: '続きを読む',
      less: '折りたたむ',
    },

    support: {
      contactSupport: 'サポートに連絡',
      submitBug: 'バグを報告',
    },

    titleBar: {
      quitTitle: '羲梵 TalkCode を終了しますか？',
      quitDescription: '羲梵 TalkCode を閉じ、バックグラウンドプロセスを停止します。',
      quit: '終了',
    },

    models: {
      deleteModel: 'モデルを削除',
      deleteModelDesc: 'このモデルを削除してもよろしいですか？再度使用する場合は、再ダウンロードが必要です。',
      downloadModel: 'モデルをダウンロード',
      downloading: 'ダウンロード中...',
      downloaded: 'ダウンロード済み',
      notDownloaded: '未ダウンロード',
      modelSize: 'モデルサイズ',
      selectModel: 'モデルを選択',
      availableModels: '利用可能なモデル',
    },

    tags: {
      manager: {
        title: 'タグ管理',
        existingTags: '既存のタグ',
        noTags: 'タグがありません',
        noTagsDesc: 'タグを使用して文字起こしを整理できます',
        createTag: '新しいタグを作成',
        tagName: 'タグ名',
        tagNamePlaceholder: 'タグ名を入力',
        selectColor: '色を選択',
        creating: '作成中...',
        createButton: 'タグを作成',
        tips: {
          title: 'ヒント',
          tip1: 'タグを使用して文字起こしを分類します',
          tip2: '各文字起こしに複数のタグを割り当てることができます',
          tip3: 'タグをクリックして文字起こしをフィルタリングします',
        },
        toast: {
          loadFailed: '読み込み失敗',
          loadFailedDesc: 'タグリストを読み込めません',
          emptyName: 'タグ名を入力してください',
          duplicateName: 'タグが既に存在します',
          duplicateNameDesc: 'このタグ名は既に使用されています',
          createSuccess: 'タグを作成しました',
          createSuccessDesc: (name) => `タグ「${name}」を作成しました`,
          createFailed: 'タグの作成に失敗しました',
          createFailedDesc: 'タグを作成できません',
        },
      },
      selector: {
        manageLabel: 'タグを管理',
        noTags: 'タグがありません',
        noTagsDesc: '設定で最初にタグを作成してください',
        loading: '読み込み中...',
      },
      colors: {
        blue: '青',
        green: '緑',
        yellow: '黄',
        red: '赤',
        purple: '紫',
        pink: 'ピンク',
        cyan: 'シアン',
        gray: 'グレー',
      },
    },

    developer: {
      debugLogging: {
        title: 'デバッグログ',
        enabled: 'デバッグログが有効になりました',
        disabled: 'デバッグログが無効になりました',
        enabledDesc: '詳細なログがディスクに書き込まれています',
        disabledDesc: 'デバッグログが無効になりました',
        currentLogFile: '現在のログファイル',
        openFolder: 'フォルダを開く',
        copyPath: 'パスをコピー',
        toast: {
          errorLoading: 'デバッグ状態の読み込みエラー',
          errorLoadingDesc: 'デバッグログの状態を取得できません',
          enabled: 'デバッグログが有効になりました',
          enabledDesc: '詳細なログがディスクに書き込まれています',
          disabled: 'デバッグログが無効になりました',
          disabledDesc: 'デバッグログが無効になりました',
          toggleError: 'エラー',
          toggleErrorDesc: (error) => `デバッグログの切り替えに失敗しました: ${error}`,
          openFolderError: 'エラー',
          openFolderErrorDesc: (error) => `ログフォルダを開けませんでした: ${error}`,
          copied: 'コピーしました',
          copiedDesc: 'ログファイルのパスをクリップボードにコピーしました',
          copyFailed: 'コピー失敗',
          copyFailedDesc: 'パスをクリップボードにコピーできません',
        },
      },
      modelUsage: {
        title: 'モデル使用ログ',
        exportCsv: 'CSV エクスポート',
        localCalls: 'ローカル呼び出し',
        cloudCalls: 'クラウド呼び出し',
        fallbackCount: 'フォールバック回数',
        time: '時刻',
        source: 'ソース',
        model: 'モデル',
        duration: '長さ',
        fallback: 'フォールバック',
        noRecords: 'まだ記録がありません',
        showing: (count) => `${count}件の記録を表示`,
      },
    },

    aiModels: {
      enableAI: 'AIテキスト強化を有効にする',
      enableAIDesc: 'AIを使用して、句読点、大文字小文字、書式を自動的に改善します',
      cloud: 'クラウド',
      local: 'ローカル',
      cloudDesc: 'クラウドベースのAIモデルを使用（APIキーが必要）',
      localDesc: 'ローカルAIモデルを使用（デバイス上で実行）',
      provider: 'プロバイダー',
      model: 'モデル',
      apiKey: 'APIキー',
      apiKeyOptional: 'APIキー（オプション）',
      getApiKey: 'APIキーを取得',
      endpointUrl: 'エンドポイントURL',
      endpointUrlPlaceholder: 'https://api.example.com/v1',
      endpointUrlDesc: 'カスタムOpenAI互換APIエンドポイントを入力',
      availableModels: '利用可能なモデル',
      selectModel: 'モデルを選択',
      reset: 'リセット',
      refresh: '更新',
      loading: '読み込み中...',
      applyAndRefresh: '適用して更新',
      modelsWillReload: '適用後にモデルが再読み込みされます',
      enterEndpoint: '上記のエンドポイントURLを入力してください',
      fetchingModels: 'モデルを取得中...',
      noModelsReturned: 'エンドポイントからモデルが返されませんでした',
      customApiKeyHelp: '一部のプロバイダーではAPIキーが必要な場合があります',
      custom: 'カスタム',
    },

    windowControls: {
      minimize: '最小化',
      maximize: '最大化',
      restore: '元に戻す',
      close: '閉じる',
    },

    onboardingErrors: {
      hotkeyNotRegistered: 'ホットキーが登録されていません',
      hotkeyNotRegisteredDesc: 'そのホットキーを登録できませんでした。他のアプリケーションが使用しているか確認するか、別のキーを試してください。',
      hotkeyError: 'ホットキーエラー',
      hotkeyErrorDesc: 'そのキーを登録できませんでした。別のホットキーを選択してください。',
    },
    eula: {
      title: 'エンドユーザーライセンス契約',
      subtitle: 'XiFan TalkCode をご利用になる前に、ライセンス契約をお読みください',
      agree: '同意する',
      decline: '同意しない',
      declineTitle: 'ライセンス契約に同意しませんか？',
      declineDescription: 'ライセンス契約に同意しない場合、XiFan TalkCode は終了します。次回アプリケーションを起動した際に、再度契約を確認して同意することができます。',
      declineConfirm: 'アプリケーションを終了',
      lastUpdated: '最終更新：2026年2月',
      sections: [
        {
          heading: '1. ライセンスの付与',
          content: 'XiFan TalkCode チームは、お客様に対し、XiFan TalkCode ソフトウェア（以下「本ソフトウェア」）をお客様の個人用コンピュータで使用するための、個人的、非独占的、譲渡不可、取消可能なライセンスを付与します。このライセンスは、本ソフトウェアの再配布、サブライセンス、または第三者への提供を許可するものではありません。本ソフトウェアは販売ではなく、ライセンスされるものです。',
        },
        {
          heading: '2. 音声データとプライバシー',
          content: 'XiFan TalkCode はプライバシーを基本理念として設計されています。デフォルトでは、すべての音声認識処理は内蔵の音声テキスト変換エンジン（Whisper や Parakeet など）を使用して、お客様のデバイス上でローカルに実行されます。クラウドベースの文字起こし（OpenAI、Groq、またはカスタム API エンドポイント経由）を有効にした場合、音声データは各サードパーティのプライバシーポリシーに従って、それぞれのサーバーに送信されます。お客様は文字起こし設定を通じて、音声データがデバイスから送信されるかどうかを完全に制御できます。XiFan TalkCode は、お客様の録音や文字起こしを当社のサーバーに収集、保存、送信することはありません。',
        },
        {
          heading: '3. データの収集と保存',
          content: '音声は、お客様がホットキーまたはクリックで録音を明示的に開始した場合にのみ、マイクを通じて取得されます。バックグラウンドでの監視や受動的な音声キャプチャは一切行われません。文字起こし結果はお客様のデバイス上のローカルデータベースに保存されます。AI テキスト処理機能を有効にした場合、文字起こしテキストがお客様が設定した AI サービスプロバイダーに送信される場合があります。カスタム辞書、アプリケーション設定、API キーはすべてローカルデバイスに保存され、XiFan サーバーに送信されることはありません。',
        },
        {
          heading: '4. 知的財産権',
          content: '本ソフトウェアのソースコード、デザイン、アイコン、ドキュメントを含む本ソフトウェアは、XiFan TalkCode チームの知的財産であり、適用される著作権法および知的財産権法によって保護されています。お客様が本ソフトウェアを使用して作成したすべてのコンテンツ（すべての文字起こしテキストおよび処理出力を含む）の所有権は、お客様に帰属します。',
        },
        {
          heading: '5. 保証の免責',
          content: '本ソフトウェアは、商品性、特定目的への適合性、および非侵害の保証を含むがこれに限定されない、明示または黙示を問わず、いかなる種類の保証もなく「現状のまま」提供されます。XiFan TalkCode チームは、本ソフトウェアにエラーがないこと、音声認識結果が正確であること、または本ソフトウェアが中断なく動作することを保証しません。',
        },
        {
          heading: '6. 責任の制限',
          content: '適用法が許容する最大限の範囲において、XiFan TalkCode チームは、データの損失、利益の損失、事業の中断を含むがこれに限定されない、お客様の本ソフトウェアの使用に起因するまたはそれに関連する間接的、付随的、特別、結果的、または懲罰的損害について一切の責任を負いません。いかなる場合も、総責任額はお客様が本ソフトウェアに対して支払った金額を超えないものとします。',
        },
        {
          heading: '7. 契約の終了',
          content: 'このライセンスは終了するまで有効です。お客様が本契約のいずれかの条項に違反した場合、このライセンスは自動的に終了します。お客様は、お客様のデバイスから本ソフトウェアのすべてのコピーをアンインストールおよび削除することにより、いつでもこのライセンスを終了できます。ライセンス終了後、本契約に基づいてお客様に付与されたすべての権利は直ちに消滅します。',
        },
      ],
    },
    existingData: {
      title: '既存の設定が検出されました',
      description: 'このデバイスに以前の設定データが見つかりました。すべてをリセットして最初からやり直すか、既存のデータを保持して続行できます。',
      foundItems: '検出されたデータ：',
      database: '文字起こし履歴データベース',
      apiKeys: 'APIキーと設定',
      whisperModels: 'Whisper 音声認識モデル',
      parakeetModels: 'Parakeet 音声認識モデル',
      llmModels: 'ローカルAI言語モデル',
      resetButton: 'リセットして最初から',
      keepButton: '既存のデータを保持',
      resetConfirmTitle: 'すべてのデータをリセットしますか？',
      resetConfirmDescription: 'この操作により、すべての設定、APIキー、ダウンロードしたモデル、文字起こし履歴が永久に削除されます。この操作は元に戻せません。',
      resetConfirmButton: 'すべてリセット',
      resetting: 'リセット中...',
      resetSuccess: 'すべてのデータが正常にリセットされました。',
      resetFailed: 'データのリセットに失敗しました。もう一度お試しください。',
    },
    modelDetails: {
      title: 'モデル詳細',
      source: {
        local: 'ローカル',
        cloud: 'クラウド',
        cloudFallback: 'クラウド(フォールバック)',
        localFallback: 'ローカル(フォールバック)',
        unknown: '不明',
      },
      model: 'モデル',
      language: '言語',
      processingTime: '処理時間',
      duration: '音声長',
      volume: '最大音量',
      reasoning: 'AI 強化',
      timestamp: 'タイムスタンプ',
      close: '閉じる',
    },
    uiLanguages: {
      en: {
        label: '英語',
        nativeName: 'English',
      },
      zhCN: {
        label: '簡体字中国語',
        nativeName: '简体中文',
      },
      zhTW: {
        label: '繁体字中国語',
        nativeName: '繁體中文',
      },
      ja: {
        label: '日本語',
        nativeName: '日本語',
      },
      ko: {
        label: '韓国語',
        nativeName: '한국어',
      },
      ariaLabel: 'UI言語を選択',
    },
  },

  'ko': {
    common: {
      save: '저장',
      cancel: '취소',
      delete: '삭제',
      add: '추가',
      remove: '제거',
      clear: '지우기',
      search: '검색',
      loading: '로딩 중...',
      error: '오류',
      success: '성공',
      yes: '예',
      no: '아니오',
      ok: '확인',
      back: '뒤로',
      next: '다음',
      done: '완료',
      newVersion: '새 버전',
      note: '주의',
    },

    settings: {
      title: '설정',

      sections: {
        general: {
          label: '일반',
          description: '외관, 단축키 및 시작',
        },
        transcription: {
          label: '전사',
          description: '음성-텍스트 변환 엔진',
        },
        dictionary: {
          label: '사전',
          description: '사용자 정의 단어 및 구문',
        },
        aiModels: {
          label: 'AI 모델',
          description: '텍스트 정리 및 개선',
        },
        agentConfig: {
          label: '에이전트',
          description: '음성 에이전트 설정',
        },
        prompts: {
          label: '프롬프트',
          description: '시스템 프롬프트 스튜디오',
        },
        permissions: {
          label: '권한',
          description: '마이크 및 접근성',
        },
        developer: {
          label: '개발자',
          description: '로그, 진단 및 데이터',
        },
        tags: {
          label: '태그 관리',
          description: '전사 기록의 태그 분류 관리',
        },
      },

      general: {
        updates: {
          title: '업데이트',
          currentVersion: '현재 버전',
          checkForUpdates: '업데이트 확인',
          checking: '확인 중...',
          updateAvailable: (v) => `업데이트 가능: v${v}`,
          noUpdates: '최신 버전입니다',
          downloadUpdate: '업데이트 다운로드',
          installing: '설치 중...',
          installUpdate: '업데이트 설치',
          installDescription: (v) => `업데이트${v ? ` v${v}` : ''}를 설치할 준비가 되었습니다. 설치를 완료하려면 앱이 다시 시작됩니다.`,
          updateError: '업데이트 오류',
          downloadFailed: '다운로드 실패',
          installFailed: '설치 실패',
          stillRunning: '실행 중',
          stillRunningDesc: '羲梵 TalkCode가 자동으로 재시작되지 않았습니다. 업데이트 설치를 완료하려면 수동으로 앱을 종료하세요.',
          devMode: '개발 버전',
          latest: '최신 버전',
          devBadge: '개발',
          updateBadge: '업데이트',
          latestBadge: '최신',
          updateAvailableTitle: '업데이트 가능',
          updateAvailableDesc: '새로운 버전을 사용할 수 있습니다',
          noUpdatesDesc: '최신 버전을 사용 중입니다.',
          checkFailed: '확인 실패',
          checkFailedDesc: '업데이트 확인에 실패했습니다',
          checkButton: '업데이트 확인',
          downloading: '다운로드 중',
          downloadButton: '업데이트 다운로드',
          installTitle: '업데이트 설치',
          installDesc: '업데이트 설치 준비가 완료되었습니다',
          installNote: '설치를 완료하려면 앱이 다시 시작됩니다.',
          installButton: '설치 및 재시작',
          installFailedDesc: '업데이트 설치에 실패했습니다',
          restarting: '재시작 중...',
          whatsNew: '새로운 기능',
        },

        appearance: {
          title: '외관',
          description: '羲梵 TalkCode의 외관 제어',
          theme: '테마',
          themeDescription: '라이트, 다크 또는 시스템과 일치',
          themeDesc: '라이트, 다크 또는 시스템과 일치',
          light: '라이트',
          dark: '다크',
          auto: '자동',
        },

        uiLanguage: {
          title: 'UI 언어',
          description: '사용자 인터페이스 표시 언어 선택',
          label: '인터페이스 언어',
        },

        hotkey: {
          title: '받아쓰기 단축키',
          description: '음성 입력을 시작하고 중지하는 키 조합',
          activationMode: '활성화 모드',
        },

        startup: {
          title: '시작',
          launchAtLogin: '로그인 시 실행',
          launchAtLoginDesc: '로그인할 때 羲梵 TalkCode를 자동으로 시작',
        },

        microphone: {
          title: '마이크',
          description: '음성 입력을 위한 마이크 설정',
          preferBuiltIn: '내장 마이크 우선',
          preferBuiltInDesc: '외부 장치 대신 장치의 내장 마이크 사용',
          selectDevice: '마이크 선택',
          systemDefault: '시스템 기본값',
          refreshDevices: '장치 새로 고침',
          test: '마이크 테스트',
        },

        vad: {
          title: '음성 활동 감지 (VAD)',
          description: '녹음에서 자동으로 무음을 필터링하여 전사 비용을 30-50% 절감',
          enableLabel: '무음 필터링 활성화',
          enableDesc: 'AI를 사용하여 녹음에서 무음을 자동 감지 및 제거',
          sensitivity: '감도',
          lowSensitivity: '낮은 감도 - 더 많은 무음을 필터링, 조용한 환경에 적합',
          mediumSensitivity: '중간 감도 - 권장 설정',
          highSensitivity: '높은 감도 - 더 많은 오디오를 보존, 시끄러운 환경에 적합',
        },
      },

      transcription: {
        title: '전사',
        description: '음성-텍스트 변환 엔진 및 인식 설정 구성',

        speechToText: {
          title: '음성-텍스트 변환',
          useLocal: '로컬 Whisper 사용',
          useLocalDesc: '기기에서 로컬로 음성 인식 실행',
          provider: '제공자',
          model: '모델',
          allowFallback: '대체 허용',
          allowFallbackDesc: '로컬 실패 시 클라우드 전사 사용',
        },
      strategy: {
        title: '전사 전략',
        description: '전사 시 모델 사용 전략 선택',
        auto: '자동 선택',
        autoDesc: '최적의 모델을 자동으로 선택 (폴백 허용)',
        localOnly: '로컬만',
        localOnlyDesc: '항상 로컬 모델 사용 (개인정보 우선,폴백 비활성화)',
        cloudOnly: '클라우드만',
        cloudOnlyDesc: '항상 클라우드 모델 사용 (최고 품질,폴백 비활성화)',
        changeSuccess: '전략이 업데이트되었습니다',
        changeSuccessDesc: (strategy) => `전사 전략이 다음으로 변경되었습니다: ${strategy}`,
      },
        recognitionLanguage: {
          title: '인식 언어',
          description: '음성 인식 언어를 선택하세요. 중국어/일본어/한국어의 경우 최상의 정확도를 위해 특정 언어를 선택하는 것이 좋습니다.',
        },
        systemLanguageDetected: '시스템 언어 감지됨:',
        autoDetectWarning: (lang) => `⚠️ 자동 감지는 ${lang}에서 잘 작동하지 않을 수 있습니다. 명시적으로 선택하는 것을 고려하세요.`,
      },

      dictionary: {
        title: '사용자 정의 사전',
        description: '인식 정확도 향상을 위해 단어나 구문 추가',
        addWord: '단어 추가',
        placeholder: '단어 또는 구문 입력...',
        addWordTitle: '단어 또는 구문 추가',
        placeholderExample: '예: 羲梵 TalkCode, Kubernetes, Dr. Martinez...',
        pressEnter: 'Enter 키로 추가',
        yourWords: '등록된 단어',
        clearAll: '모두 지우기',
        clearDictTitle: '사전을 지우시겠습니까?',
        clearDictDesc: '사용자 정의 사전의 모든 단어가 삭제됩니다. 이 작업은 되돌릴 수 없습니다.',
        clearDictConfirm: '모두 지우기',
        noWordsYet: '아직 추가된 단어가 없습니다',
        wordsWillAppear: '추가한 단어가 여기에 표시됩니다',
        removeWord: '단어 제거',
        howItWorks: '작동 방식',
        howItWorksDesc: '사전의 단어는 음성 인식 모델에 컨텍스트 힌트로 제공됩니다. 이를 통해 흔하지 않은 이름, 기술 용어, 브랜드명 또는 자주 잘못 인식되는 단어를 정확하게 식별할 수 있습니다.',
        howItWorksTip: '팁 — 어려운 단어의 경우, 단어 자체와 함께 "그 단어는 Synty입니다"와 같은 컨텍스트 구문을 추가하세요. 관련 용어(예: "Synty"와 "SyntyStudios")를 추가하면 모델이 의도한 철자를 이해하는 데 도움이 됩니다.',
      },

      aiModels: {
        title: 'AI 텍스트 개선',
        description: '텍스트 정리 및 개선을 위한 AI 모델 설정',
        useReasoning: 'AI로 전사 개선',
        useReasoningDesc: 'AI 모델을 적용하여 문법 및 구두점 수정',
        provider: 'AI 제공자',
        model: '모델',
      },

      tags: {
        title: '태그 관리',
        description: '전사 기록의 태그를 생성 및 관리하여 쉽게 분류 및 필터링',
      },

      punctuation: {
        title: '자동 구두점',
        description: 'AI를 사용하여 지능적으로 구두점을 추가하여 전사 가독성 향상',
        enableLabel: '자동 구두점 활성화',
        enableDesc: '전사 후 자동으로 구두점 추가',
        strengthTitle: '구두점 강도',
        light: '라이트',
        lightDesc: '기본 구두점만 추가',
        standard: '스탠다드',
        standardDesc: '일반적인 구두점 추가 (권장)',
        detailed: '상세',
        detailedDesc: '완전한 구두점 추가',
      },

      agentConfig: {
        title: '에이전트 설정',
        description: '음성 에이전트의 신원과 동작 설정',
        agentName: '에이전트 이름',
        agentNamePlaceholder: '예: Jarvis, Nova, Atlas...',
        agentNameUpdated: '에이전트 이름 업데이트됨',
        agentNameUpdatedDesc: (name) => `에이전트 이름이 "${name}"으로 변경되었습니다. "헤이 ${name}"이라고 말한 후 지시를 내리세요.`,
        pickShortName: '말하기 쉬운 짧은 이름을 선택하세요',
        howItWorks: '작동 방식',
        howItWorksDesc: (name) => `"헤이 ${name}" 다음에 지시를 말하면, AI가 정리 모드에서 지시 모드로 전환됩니다. 트리거 문구 없이는 단순히 받아쓰기를 정리합니다.`,
        examples: '예시',
        instruction: '지시',
        cleanup: '정리',
        exampleEmail: (name) => `헤이 ${name}, 예산에 대한 공식 이메일을 작성해`,
        exampleProfessional: (name) => `헤이 ${name}, 더 전문적으로 만들어`,
        exampleBullets: (name) => `헤이 ${name}, 글머리 기호로 변환해`,
        exampleCleanup: '다음 주에 회의를 잡읍시다',
      },

      prompts: {
        title: '프롬프트 스튜디오',
        description: 'AI 텍스트 처리를 위한 시스템 프롬프트 사용자 정의',
      },

      permissions: {
        title: '권한',
        description: '마이크 및 접근성 권한 관리',
        microphoneTitle: '마이크',
        microphoneDesc: '음성 녹음 및 받아쓰기에 필요',
        accessibilityTitle: '접근성',
        accessibilityDesc: '전사 후 자동 붙여넣기에 필요',
        test: '테스트',
        testAndGrant: '테스트 및 권한 부여',
        troubleshooting: '문제 해결',
        resetAccessibility: '접근성 권한 재설정',
        resetAccessibilityDesc: '시스템 설정에서 羲梵 TalkCode를 제거하고 다시 추가하여 앱 재설치 또는 재빌드 후 문제 수정',
        troubleshoot: '문제 해결',
      },

      developer: {
        title: '개발자',
        dataManagement: '데이터 관리',
        dataManagementDesc: '캐시된 모델 및 애플리케이션 데이터 관리',
        modelCache: '모델 캐시',
        open: '열기',
        removing: '제거 중...',
        clearCacheButton: '캐시 지우기',
        resetAppData: '앱 데이터 초기화',
        resetAppDataDesc: '모든 설정, 전사 기록 및 캐시 데이터를 영구적으로 삭제',
        resetAllTitle: '모든 앱 데이터 초기화',
        resetAllDesc: '羲梵 TalkCode의 모든 데이터가 영구적으로 삭제됩니다:\n\n- 데이터베이스 및 전사 기록\n- 로컬 저장소 설정\n- 다운로드한 모델\n- 환경 파일\n\n시스템 설정에서 앱 권한을 수동으로 제거해야 합니다.\n\n이 작업은 되돌릴 수 없습니다.',
        deleteEverything: '모두 삭제',
        resetComplete: '초기화 완료',
        resetCompleteDesc: '모든 앱 데이터가 삭제되었습니다. 앱이 다시 로드됩니다.',
        resetFailed: '초기화 실패',
        resetFailedDesc: (error) => `초기화 실패: ${error}`,
        reset: '초기화',

        debug: {
          title: '디버그',
          showLogs: '로그 표시',
        },

        data: {
          title: '데이터 관리',
          clearCache: '캐시 지우기',
          removeModels: '다운로드한 모델 제거',
          removeModelsConfirm: '다운로드한 모델을 제거하시겠습니까?',
          removeModelsDesc: (path) => `로컬로 캐시된 모든 Whisper 모델 (${path})을 삭제하고 디스크 공간을 확보합니다. 모델 선택기에서 다시 다운로드할 수 있습니다.`,
        },

        debugLogging: {
          title: '디버그 로깅',
          desc: '문제 진단에 도움이 되도록 상세 로그 캡처',
          enabled: '디버그 모드',
          disabled: '디버그 모드',
          enabledDesc: '오디오 처리, API 요청 및 시스템 작업 로깅',
          disabledDesc: '활성화하여 상세한 진단 정보 캡처',
          currentLogFile: '현재 로그 파일',
          openFolder: '로그 폴더 열기',
          copyPath: '경로 복사',
          whatGetsLogged: '로깅되는 내용',
          items: {
            audioProcessing: '오디오 처리',
            apiRequests: 'API 요청',
            ffmpegOperations: 'FFmpeg 작업',
            systemDiagnostics: '시스템 진단',
            transcriptionPipeline: '문자 변환 파이프라인',
            errorDetails: '오류 세부 정보',
          },
          performanceNote: '디버그 로깅은 디스크에 지속적으로 쓰이며 성능에 약간의 영향을 미칠 수 있습니다. 문제 해결 중이 아닐 때는 비활성화하세요.',
          sharingLogsTitle: '지원을 위한 로그 공유',
          sharingSteps: {
            step1: '디버그 모드를 활성화한 상태에서 문제 재현',
            step2: '위의 "로그 폴더 열기" 클릭',
            step3: '가장 최근의 로그 파일을 버그 보고서에 첨부',
          },
          logsPrivacy: '로그에는 API 키나 민감한 데이터가 포함되지 않습니다',
          toast: {
            errorLoading: '디버그 상태 로드 오류',
            errorLoadingDesc: '디버그 로깅 상태를 검색할 수 없습니다',
            enabled: '디버그 로깅이 활성화됨',
            enabledDesc: '상세 로그가 디스크에 기록 중입니다',
            disabled: '디버그 로깅이 비활성화됨',
            disabledDesc: '디버그 로깅이 꺼졌습니다',
            toggleError: (error) => `디버그 로깅 토글 실패: ${error}`,
            toggleErrorDesc: (error) => `디버그 로깅 토글 실패: ${error}`,
            openFolderError: (error) => `로그 폴더 열기 실패: ${error}`,
            openFolderErrorDesc: (error) => `로그 폴더 열기 실패: ${error}`,
            copied: '복사됨',
            copiedDesc: '로그 파일 경로가 클립보드에 복사되었습니다',
            copyFailed: '복사 실패',
            copyFailedDesc: '클립보드에 경로를 복사할 수 없습니다',
          },
        },
      },
    },

    app: {
      tooltips: {
        clickToSpeak: '클릭하여 말하기',
        hotkeyToSpeak: (h) => `${h}로 말하기`,
        recording: '녹음 중...',
        processing: '처리 중...',
        stopListening: '듣기 중지',
        startListening: '듣기 시작',
      },

      menus: {
        hideForNow: '지금은 숨기기',
        cancelRecording: '녹음 취소',
        cancelProcessing: '처리 취소',
      },

      status: {
        recording: '녹음 중...',
        processing: '처리 중...',
      },

      notifications: {
        hotkeyChanged: '단축키 변경됨',
        hotkeyUnavailable: '단축키 사용 불가',
        hotkeyUnavailableDesc: '단축키를 등록할 수 없습니다. 설정에서 다른 단축키를 설정하세요.',
      },
    },

    onboarding: {
      steps: {
        welcome: {
          title: '환영합니다',
          description: '羲梵 TalkCode에 오신 것을 환영합니다',
        },
        setup: {
          title: '설정',
          description: '시작하겠습니다',
        },
        permissions: {
          title: '권한',
          description: '필요한 권한 부여',
        },
        activation: {
          title: '활성화',
          description: '음성 입력 활성화 방법 선택',
        },
      },
      buttons: {
        next: '다음',
        back: '뒤로',
        getStarted: '시작하기',
        finish: '완료',
      },
    },

    languageSetup: {
      title: '언어 설정',
      description: (lang) => `음성 인식 언어가 자동으로 ${lang}(으)로 설정되었습니다. 필요한 경우 설정에서 변경할 수 있습니다.`,
    },

    dialogs: {
      confirm: '확인',
      confirmDelete: '삭제 확인',
      areYouSure: '확실합니까?',
    },

    controlPanel: {
      title: '전사 기록',
      clear: '지우기',
      export: '내보내기:',
      exportSuccess: '내보내기 성공',
      exportedCount: (count) => `${count}개의 전사 기록을 내보냈습니다`,
      loading: '로딩 중…',
      noTranscriptions: '전사 기록이 없습니다',
      press: '',
      toStart: '을(를) 눌러 시작',
      noMatching: '일치하는 전사 기록이 없습니다',
      adjustFilters: '필터를 조정해 보세요',
      copied: '복사 완료!',
      copiedDesc: '텍스트가 클립보드에 복사되었습니다',
      copyFailed: '복사 실패',
      copyFailedDesc: '클립보드에 텍스트를 복사할 수 없습니다',
      clearHistory: '기록 지우기',
      clearHistoryDesc: '모든 전사 기록을 지우시겠습니까? 이 작업은 되돌릴 수 없습니다.',
      historyCleared: '기록 삭제됨',
      historyClearedDesc: (count) => `${count}개의 전사 기록이 삭제되었습니다`,
      clearFailed: '지우기 실패',
      clearFailedDesc: '다시 시도해 주세요',
      deleteTranscription: '전사 삭제',
      deleteTranscriptionDesc: '이 전사 기록을 삭제하시겠습니까?',
      deleteFailed: '삭제 실패',
      deleteFailedAlreadyRemoved: '전사 기록을 삭제할 수 없습니다. 이미 삭제되었을 수 있습니다.',
      deleteFailedTryAgain: '전사 기록을 삭제할 수 없습니다. 다시 시도해 주세요.',
      unableToLoad: '기록을 불러올 수 없습니다',
      unableToLoadDesc: '잠시 후 다시 시도해 주세요.',
      updateReady: '업데이트 준비 완료',
      updateReadyDesc: "'업데이트 설치'를 클릭하여 재시작하고 업데이트를 적용합니다.",
      updateError: '업데이트 오류',
      updateErrorDesc: '업데이트에 실패했습니다. 나중에 다시 시도해 주세요.',
      installUpdate: '업데이트 설치',
      installUpdateDesc: '업데이트가 설치되고 앱이 재시작됩니다. 작업을 저장했는지 확인하세요.',
      installFailed: '설치 실패',
      installFailedDesc: '업데이트를 설치할 수 없습니다. 다시 시도해 주세요.',
      downloadFailed: '다운로드 실패',
      downloadFailedDesc: '업데이트를 다운로드할 수 없습니다. 다시 시도해 주세요.',
      installing: '설치 중...',
      updateAvailable: '업데이트 가능',
      aiCTA: {
        title: 'AI로 전사 품질 향상',
        description: '문법, 구두점, 서식을 자동으로 수정합니다.',
        button: 'AI 향상 활성화',
      },
      filter: {
        searchPlaceholder: '전사 기록 검색...',
        sourceAll: '전체',
        sourceMic: '마이크',
        sourceSystem: '시스템 오디오',
        dateAll: '전체 기간',
        dateToday: '오늘',
        dateWeek: '이번 주',
        dateMonth: '이번 달',
      },
      more: '더 보기',
      less: '접기',
    },

    support: {
      contactSupport: '지원 문의',
      submitBug: '버그 제출',
    },

    titleBar: {
      quitTitle: '羲梵 TalkCode를 종료하시겠습니까?',
      quitDescription: '羲梵 TalkCode를 닫고 백그라운드 프로세스를 중지합니다.',
      quit: '종료',
    },

    models: {
      deleteModel: '모델 삭제',
      deleteModelDesc: '이 모델을 삭제하시겠습니까? 나중에 사용하려면 다시 다운로드해야 합니다.',
      downloadModel: '모델 다운로드',
      downloading: '다운로드 중...',
      downloaded: '다운로드됨',
      notDownloaded: '다운로드 안 됨',
      modelSize: '모델 크기',
      selectModel: '모델 선택',
      availableModels: '사용 가능한 모델',
    },

    tags: {
      manager: {
        title: '태그 관리',
        existingTags: '기존 태그',
        noTags: '태그 없음',
        noTagsDesc: '태그를 사용하여 전사 내용을 정리할 수 있습니다',
        createTag: '새 태그 만들기',
        tagName: '태그 이름',
        tagNamePlaceholder: '태그 이름 입력',
        selectColor: '색상 선택',
        creating: '만드는 중...',
        createButton: '태그 만들기',
        tips: {
          title: '팁',
          tip1: '태그를 사용하여 전사 내용을 분류합니다',
          tip2: '각 전사에 여러 태그를 할당할 수 있습니다',
          tip3: '태그를 클릭하여 전사 필터링',
        },
        toast: {
          loadFailed: '로드 실패',
          loadFailedDesc: '태그 목록을 로드할 수 없습니다',
          emptyName: '태그 이름을 입력하세요',
          duplicateName: '태그가 이미 존재합니다',
          duplicateNameDesc: '이 태그 이름은 이미 사용 중입니다',
          createSuccess: '태그 생성됨',
          createSuccessDesc: (name) => `태그 "${name}"이(가) 생성되었습니다`,
          createFailed: '태그 생성 실패',
          createFailedDesc: '태그를 생성할 수 없습니다',
        },
      },
      selector: {
        manageLabel: '태그 관리',
        noTags: '태그 없음',
        noTagsDesc: '설정에서 먼저 태그를 만들어주세요',
        loading: '로드 중...',
      },
      colors: {
        blue: '파란색',
        green: '녹색',
        yellow: '노란색',
        red: '빨간색',
        purple: '보라색',
        pink: '분홍색',
        cyan: '청록색',
        gray: '회색',
      },
    },

    developer: {
      debugLogging: {
        title: '디버그 로깅',
        enabled: '디버그 로깅 활성화됨',
        disabled: '디버그 로깅 비활성화됨',
        enabledDesc: '자세한 로그가 디스크에 기록 중입니다',
        disabledDesc: '디버그 로깅이 비활성화되었습니다',
        currentLogFile: '현재 로그 파일',
        openFolder: '폴더 열기',
        copyPath: '경로 복사',
        toast: {
          errorLoading: '디버그 상태 로드 오류',
          errorLoadingDesc: '디버그 로깅 상태를 가져올 수 없습니다',
          enabled: '디버그 로깅 활성화됨',
          enabledDesc: '자세한 로그가 디스크에 기록 중입니다',
          disabled: '디버그 로깅 비활성화됨',
          disabledDesc: '디버그 로깅이 비활성화되었습니다',
          toggleError: '오류',
          toggleErrorDesc: (error) => `디버그 로깅 전환 실패: ${error}`,
          openFolderError: '오류',
          openFolderErrorDesc: (error) => `로그 폴더를 열 수 없습니다: ${error}`,
          copied: '복사됨',
          copiedDesc: '로그 파일 경로가 클립보드에 복사되었습니다',
          copyFailed: '복사 실패',
          copyFailedDesc: '경로를 클립보드에 복사할 수 없습니다',
        },
      },
      modelUsage: {
        title: '모델 사용 로그',
        exportCsv: 'CSV 내보내기',
        localCalls: '로컬 호출',
        cloudCalls: '클라우드 호출',
        fallbackCount: '폴백 횟수',
        time: '시간',
        source: '출처',
        model: '모델',
        duration: '길이',
        fallback: '폴백',
        noRecords: '기록 없음',
        showing: (count) => `${count}개 기록 표시 중`,
      },
    },

    aiModels: {
      enableAI: 'AI 텍스트 향상 활성화',
      enableAIDesc: 'AI를 사용하여 구두점, 대소문자, 형식을 자동으로 개선합니다',
      cloud: '클라우드',
      local: '로컬',
      cloudDesc: '클라우드 기반 AI 모델 사용(API 키 필요)',
      localDesc: '로컬 AI 모델 사용(장치에서 실행)',
      provider: '공급자',
      model: '모델',
      apiKey: 'API 키',
      apiKeyOptional: 'API 키(선택사항)',
      getApiKey: 'API 키 받기',
      endpointUrl: '엔드포인트 URL',
      endpointUrlPlaceholder: 'https://api.example.com/v1',
      endpointUrlDesc: '사용자 지정 OpenAI 호환 API 엔드포인트를 입력합니다',
      availableModels: '사용 가능한 모델',
      selectModel: '모델 선택',
      reset: '재설정',
      refresh: '새로 고침',
      loading: '로드 중...',
      applyAndRefresh: '적용 및 새로 고침',
      modelsWillReload: '적용 후 모델이 다시 로드됩니다',
      enterEndpoint: '위의 엔드포인트 URL을 입력하세요',
      fetchingModels: '모델을 가져오는 중...',
      noModelsReturned: '엔드포인트에서 반환된 모델이 없습니다',
      customApiKeyHelp: '일부 공급자는 API 키가 필요할 수 있습니다',
      custom: '사용자 지정',
    },

    windowControls: {
      minimize: '최소화',
      maximize: '최대화',
      restore: '복원',
      close: '닫기',
    },

    onboardingErrors: {
      hotkeyNotRegistered: '핫키가 등록되지 않음',
      hotkeyNotRegisteredDesc: '해당 핫키를 등록할 수 없습니다. 다른 응용 프로그램에서 사용 중인지 확인하거나 다른 키를 시도하세요.',
      hotkeyError: '핫키 오류',
      hotkeyErrorDesc: '해당 키를 등록할 수 없습니다. 다른 핫키를 선택하세요.',
    },
    eula: {
      title: '최종 사용자 라이선스 계약',
      subtitle: 'XiFan TalkCode를 사용하기 전에 라이선스 계약을 검토해 주세요',
      agree: '동의합니다',
      decline: '거부',
      declineTitle: '라이선스 계약을 거부하시겠습니까?',
      declineDescription: '라이선스 계약을 거부하면 XiFan TalkCode가 종료됩니다. 다음에 애플리케이션을 실행할 때 다시 계약을 확인하고 동의할 수 있습니다.',
      declineConfirm: '애플리케이션 종료',
      lastUpdated: '최종 업데이트: 2026년 2월',
      sections: [
        {
          heading: '1. 라이선스 부여',
          content: 'XiFan TalkCode 팀은 귀하에게 XiFan TalkCode 소프트웨어(이하 "본 소프트웨어")를 개인 컴퓨터에서 사용할 수 있는 개인적, 비독점적, 양도 불가능한, 취소 가능한 라이선스를 부여합니다. 이 라이선스는 본 소프트웨어를 재배포, 재라이선스 또는 제3자에게 제공하는 것을 허용하지 않습니다. 본 소프트웨어는 판매가 아닌 라이선스입니다.',
        },
        {
          heading: '2. 오디오 데이터 및 개인정보',
          content: 'XiFan TalkCode는 개인정보 보호를 핵심 설계 원칙으로 합니다. 기본적으로 모든 음성 인식 처리는 내장 음성-텍스트 변환 엔진(Whisper 및 Parakeet 등)을 사용하여 귀하의 기기에서 로컬로 수행됩니다. 클라우드 기반 전사(OpenAI, Groq 또는 사용자 정의 API 엔드포인트)를 활성화하면, 오디오 데이터가 해당 제3자의 개인정보 보호정책에 따라 해당 서버로 전송됩니다. 전사 설정을 통해 오디오 데이터가 기기에서 전송되는지 여부를 완전히 제어할 수 있습니다. XiFan TalkCode는 귀하의 녹음이나 전사 내용을 당사 서버에 수집, 저장 또는 전송하지 않습니다.',
        },
        {
          heading: '3. 데이터 수집 및 저장',
          content: '오디오는 귀하가 핫키 또는 클릭으로 녹음을 명시적으로 시작한 경우에만 마이크를 통해 캡처됩니다. 백그라운드 모니터링이나 수동 오디오 캡처는 절대 수행되지 않습니다. 전사 결과는 귀하의 기기에 있는 로컬 데이터베이스에 저장됩니다. AI 텍스트 처리 기능을 활성화하면, 전사된 텍스트가 귀하가 구성한 AI 서비스 제공업체로 전송될 수 있습니다. 사용자 정의 사전, 애플리케이션 환경설정 및 API 키는 모두 로컬 기기에 저장되며 XiFan 서버로 전송되지 않습니다.',
        },
        {
          heading: '4. 지적 재산권',
          content: '본 소프트웨어의 소스 코드, 디자인, 아이콘 및 문서를 포함한 본 소프트웨어는 XiFan TalkCode 팀의 지적 재산이며, 적용 가능한 저작권법 및 지적 재산권법에 의해 보호됩니다. 귀하가 본 소프트웨어를 사용하여 생성한 모든 콘텐츠(모든 전사 텍스트 및 처리 출력 포함)에 대한 소유권은 귀하에게 있습니다.',
        },
        {
          heading: '5. 보증 면책',
          content: '본 소프트웨어는 상품성, 특정 목적에 대한 적합성 및 비침해에 대한 보증을 포함하되 이에 국한되지 않는, 명시적이든 묵시적이든 어떠한 종류의 보증도 없이 "있는 그대로" 제공됩니다. XiFan TalkCode 팀은 본 소프트웨어에 오류가 없거나, 음성 인식 결과가 정확하거나, 본 소프트웨어가 중단 없이 작동할 것을 보증하지 않습니다.',
        },
        {
          heading: '6. 책임 제한',
          content: '적용 법률이 허용하는 최대 범위 내에서, XiFan TalkCode 팀은 데이터 손실, 이익 손실 또는 사업 중단을 포함하되 이에 국한되지 않는, 귀하의 본 소프트웨어 사용으로 인해 또는 이와 관련하여 발생하는 간접적, 부수적, 특별, 결과적 또는 징벌적 손해에 대해 책임을 지지 않습니다. 어떠한 경우에도 총 책임은 귀하가 본 소프트웨어에 대해 지불한 금액을 초과하지 않습니다.',
        },
        {
          heading: '7. 계약 종료',
          content: '이 라이선스는 종료될 때까지 유효합니다. 귀하가 본 계약의 조건을 준수하지 않을 경우 이 라이선스는 자동으로 종료됩니다. 귀하는 기기에서 본 소프트웨어의 모든 사본을 제거하고 삭제하여 언제든지 이 라이선스를 종료할 수 있습니다. 라이선스가 종료되면 본 계약에 따라 귀하에게 부여된 모든 권리는 즉시 소멸됩니다.',
        },
      ],
    },
    existingData: {
      title: '기존 설정 감지됨',
      description: '이 기기에서 이전 설정 데이터가 발견되었습니다. 모든 것을 초기화하고 새로 시작하거나, 기존 데이터를 유지하고 계속할 수 있습니다.',
      foundItems: '발견된 데이터:',
      database: '전사 기록 데이터베이스',
      apiKeys: 'API 키 및 설정',
      whisperModels: 'Whisper 음성 인식 모델',
      parakeetModels: 'Parakeet 음성 인식 모델',
      llmModels: '로컬 AI 언어 모델',
      resetButton: '초기화하고 새로 시작',
      keepButton: '기존 데이터 유지',
      resetConfirmTitle: '모든 데이터를 초기화하시겠습니까?',
      resetConfirmDescription: '이 작업은 모든 설정, API 키, 다운로드한 모델 및 전사 기록을 영구적으로 삭제합니다. 이 작업은 되돌릴 수 없습니다.',
      resetConfirmButton: '모두 초기화',
      resetting: '초기화 중...',
      resetSuccess: '모든 데이터가 성공적으로 초기화되었습니다.',
      resetFailed: '데이터 초기화에 실패했습니다. 다시 시도해 주세요.',
    },
    modelDetails: {
      title: '모델 세부정보',
      source: {
        local: '로컬',
        cloud: '클라우드',
        cloudFallback: '클라우드(폴백)',
        localFallback: '로컬(폴백)',
        unknown: '알 수 없음',
      },
      model: '모델',
      language: '언어',
      processingTime: '처리 시간',
      duration: '오디오 길이',
      volume: '최대 볼륨',
      reasoning: 'AI 향상',
      timestamp: '타임스탬프',
      close: '닫기',
    },
    uiLanguages: {
      en: {
        label: '영어',
        nativeName: 'English',
      },
      zhCN: {
        label: '중국어 간체',
        nativeName: '简体中文',
      },
      zhTW: {
        label: '중국어 번체',
        nativeName: '繁體中文',
      },
      ja: {
        label: '일본어',
        nativeName: '日本語',
      },
      ko: {
        label: '한국어',
        nativeName: '한국어',
      },
      ariaLabel: 'UI 언어 선택',
    },
  },
};

export default translations;
