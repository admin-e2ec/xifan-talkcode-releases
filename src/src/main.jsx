import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import ControlPanel from "./components/ControlPanel.tsx";
import OnboardingFlow from "./components/OnboardingFlow.tsx";
import EulaScreen from "./components/EulaScreen.tsx";
import ExistingDataScreen from "./components/ExistingDataScreen.tsx";
import { ToastProvider } from "./components/ui/Toast.tsx";
import { useTheme } from "./hooks/useTheme";
import { TranslationProvider } from "./hooks/useTranslation";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[ErrorBoundary] Render error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, fontFamily: "system-ui, sans-serif", color: "#333" }}>
          <h2 style={{ color: "#dc2626", marginBottom: 12 }}>Something went wrong</h2>
          <pre style={{
            background: "#f5f5f5",
            padding: 16,
            borderRadius: 8,
            fontSize: 13,
            overflow: "auto",
            maxHeight: 300,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}>
            {this.state.error?.message}
            {"\n\n"}
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 16,
              padding: "8px 16px",
              background: "#2C5FED",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppRouter() {
  // Initialize theme system
  useTheme();

  const [showEula, setShowEula] = useState(false);
  const [showExistingData, setShowExistingData] = useState(false);
  const [existingUserData, setExistingUserData] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if this is the control panel window
  const isControlPanel =
    window.location.pathname.includes("control") || window.location.search.includes("panel=true");

  // Check if this is the dictation panel (main app)
  const isDictationPanel = !isControlPanel;

  useEffect(() => {
    // Check if EULA has been accepted
    const eulaAccepted = localStorage.getItem("eulaAccepted") === "true";
    // Check if onboarding has been completed
    const onboardingCompleted = localStorage.getItem("onboardingCompleted") === "true";
    // Clamp step to valid range (0-5) for current 6-step onboarding
    const rawStep = parseInt(localStorage.getItem("onboardingCurrentStep") || "0");
    const currentStep = Math.max(0, Math.min(rawStep, 5));

    if (isControlPanel && !eulaAccepted) {
      // Show EULA before anything else
      setShowEula(true);
      setIsLoading(false);
    } else if (isControlPanel && !onboardingCompleted) {
      // Check for existing user data before onboarding
      checkExistingData().then(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }

    // Hide dictation panel window unless onboarding is complete or we're past the permissions step
    if (isDictationPanel && !onboardingCompleted && currentStep < 4) {
      window.electronAPI?.hideWindow?.();
      setIsLoading(false);
    }
  }, [isControlPanel, isDictationPanel]);

  const checkExistingData = async () => {
    try {
      const result = await window.electronAPI?.checkExistingUserData?.();
      if (result?.hasData) {
        setExistingUserData(result);
        setShowExistingData(true);
      } else {
        setShowOnboarding(true);
      }
    } catch {
      // If check fails, proceed to onboarding
      setShowOnboarding(true);
    }
  };

  const handleEulaAccept = () => {
    localStorage.setItem("eulaAccepted", "true");
    setShowEula(false);
    // Check if onboarding still needs to happen
    const onboardingCompleted = localStorage.getItem("onboardingCompleted") === "true";
    if (!onboardingCompleted) {
      checkExistingData();
    }
  };

  const handleExistingDataReset = () => {
    setShowExistingData(false);
    setExistingUserData(null);
    setShowOnboarding(true);
  };

  const handleExistingDataKeep = () => {
    setShowExistingData(false);
    setExistingUserData(null);
    setShowOnboarding(true);
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    localStorage.setItem("onboardingCompleted", "true");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading XiFan TalkCode...</p>
        </div>
      </div>
    );
  }

  // EULA gate: shown before onboarding
  if (isControlPanel && showEula) {
    return <EulaScreen onAccept={handleEulaAccept} />;
  }

  // Existing data detection: shown after EULA, before onboarding
  if (isControlPanel && showExistingData && existingUserData) {
    return (
      <ExistingDataScreen
        data={existingUserData}
        onReset={handleExistingDataReset}
        onKeep={handleExistingDataKeep}
      />
    );
  }

  if (isControlPanel && showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  return isControlPanel ? <ControlPanel /> : <App />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <TranslationProvider>
        <ToastProvider>
          <AppRouter />
        </ToastProvider>
      </TranslationProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
