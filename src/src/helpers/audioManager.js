import ReasoningService from "../services/ReasoningService";
import { API_ENDPOINTS, buildApiUrl, normalizeBaseUrl } from "../config/constants";
import logger from "../utils/logger";
import { isBuiltInMicrophone } from "../utils/audioDeviceUtils";
import { isSecureEndpoint } from "../utils/urlUtils";
import { VadProcessor } from "./vadProcessor";
import { VadAudioBuffer } from "./vadAudioBuffer";

const SHORT_CLIP_DURATION_SECONDS = 2.5;
const REASONING_CACHE_TTL = 30000; // 30 seconds

const PLACEHOLDER_KEYS = {
  openai: "your_openai_api_key_here",
  groq: "your_groq_api_key_here",
};

const isValidApiKey = (key, provider = "openai") => {
  if (!key || key.trim() === "") return false;
  const placeholder = PLACEHOLDER_KEYS[provider] || PLACEHOLDER_KEYS.openai;
  return key !== placeholder;
};

class AudioManager {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isRecording = false;
    this.isProcessing = false;
    this.onStateChange = null;
    this.onError = null;
    this.onTranscriptionComplete = null;
    this.cachedApiKey = null;
    this.cachedApiKeyProvider = null;
    this.cachedTranscriptionEndpoint = null;
    this.cachedEndpointProvider = null;
    this.cachedEndpointBaseUrl = null;
    this.recordingStartTime = null;
    this.reasoningAvailabilityCache = { value: false, expiresAt: 0 };
    this.cachedReasoningPreference = null;
    this.audioContext = null;
    this.analyser = null;
    this.maxVolume = 0;
    this.vadProcessor = null;
    this.vadBuffer = null;
    this.vadEnabled = false;
    this.isBluetoothDevice = false;
    this.currentDeviceLabel = "";
    this.currentStream = null;
    this._visibilityHandler = null;
    this._deviceChangeHandler = null;
  }

  /**
   * Check if a device is a Bluetooth audio device
   */
  isBluetoothMicrophone(label) {
    if (!label) return false;
    const lowerLabel = label.toLowerCase();

    // Exclude USB devices first (they're not Bluetooth even if brand matches)
    if (lowerLabel.includes("usb")) {
      return false;
    }

    // Common Bluetooth device patterns
    const bluetoothPatterns = [
      "bluetooth",
      "bt audio",
      "wireless",
      "airpods",
      "buds",
      "headset",
      "headphone",
      "earphone",
      "jabra",
      "bose",
      "sony wh-",
      "sony wf-",
      "beats",
      "galaxy buds",
      "powerbeats",
      "anker",
      "soundcore",
      "jbl ",
      "marshall",
      "sennheiser",
      "shure",
      "eksa",  // EKSA gaming headsets (e.g., EKSA-H5)
    ];

    // Check for explicit Bluetooth patterns first
    if (bluetoothPatterns.some((pattern) => lowerLabel.includes(pattern))) {
      return true;
    }

    // Check for Audio-Technica Bluetooth models (they have "bt" in the model name)
    if (lowerLabel.includes("audio-technica") && lowerLabel.includes("bt")) {
      return true;
    }

    return false;
  }

  getCustomDictionaryPrompt() {
    try {
      const raw = localStorage.getItem("customDictionary");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.join(", ");
    } catch {
      // ignore parse errors
    }
    return null;
  }

  setCallbacks({ onStateChange, onError, onTranscriptionComplete }) {
    this.onStateChange = onStateChange;
    this.onError = onError;
    this.onTranscriptionComplete = onTranscriptionComplete;
  }

  async getAudioConstraints() {
    // Default to system default device (false) - forcing built-in mic causes
    // issues when user has Bluetooth/external mic as system default
    const preferBuiltIn = localStorage.getItem("preferBuiltInMic") === "true";
    const selectedDeviceId = localStorage.getItem("selectedMicDeviceId") || "";

    // Read optimized audio settings from calibration
    let optimizedSettings = {};
    try {
      const settingsRaw = localStorage.getItem("optimizedAudioSettings");
      if (settingsRaw) {
        optimizedSettings = JSON.parse(settingsRaw);
      }
    } catch (error) {
      logger.debug("Failed to parse optimizedAudioSettings", { error: error.message }, "audio");
    }

    // Base audio constraints for better quality
    // Apply calibration overrides if available
    const baseConstraints = {
      sampleRate: { ideal: 48000 },
      channelCount: { ideal: 1 },
      echoCancellation: optimizedSettings.echoCancellation !== undefined
        ? optimizedSettings.echoCancellation
        : true,
      noiseSuppression: optimizedSettings.noiseSuppression !== undefined
        ? optimizedSettings.noiseSuppression
        : true,
      autoGainControl: optimizedSettings.autoGainControl !== undefined
        ? optimizedSettings.autoGainControl
        : true,
    };

    if (preferBuiltIn) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter((d) => d.kind === "audioinput");
        const builtInMic = audioInputs.find((d) => isBuiltInMicrophone(d.label));

        if (builtInMic) {
          logger.debug(
            "Using built-in microphone",
            { deviceId: builtInMic.deviceId, label: builtInMic.label },
            "audio"
          );
          return {
            audio: {
              ...baseConstraints,
              deviceId: { exact: builtInMic.deviceId },
            },
          };
        }
      } catch (error) {
        logger.debug(
          "Failed to enumerate devices for built-in mic detection",
          { error: error.message },
          "audio"
        );
      }
    }

    // Use selected device if specified and not preferring built-in
    if (!preferBuiltIn && selectedDeviceId) {
      logger.debug("Using selected microphone", { deviceId: selectedDeviceId }, "audio");
      return {
        audio: {
          ...baseConstraints,
          deviceId: { exact: selectedDeviceId },
        },
      };
    }

    // Fall back to default device
    logger.debug("Using default microphone", {}, "audio");
    return { audio: baseConstraints };
  }

  async startRecording() {
    try {
      if (this.isRecording || this.isProcessing || this.mediaRecorder?.state === "recording") {
        return false;
      }

      const constraints = await this.getAudioConstraints();
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.currentStream = stream;

      // Activate powerSaveBlocker to prevent app suspension in clamshell mode
      // (MacBook lid closed with external display). Without this, Chromium throttles
      // the renderer process and suspends AudioContext, causing silent recordings.
      if (window.electronAPI?.powerSaveBlockerStart) {
        window.electronAPI.powerSaveBlockerStart().catch((err) => {
          logger.warn("Failed to start powerSaveBlocker", { error: err.message }, "audio");
        });
      }

      // Initialize VAD if enabled
      this.vadEnabled = localStorage.getItem('enableVad') === 'true';
      if (this.vadEnabled) {
        try {
          if (!this.vadProcessor) {
            const vadSensitivity = parseInt(localStorage.getItem('vadSensitivity') || '50', 10);
            const positiveSpeechThreshold = 0.35 + (vadSensitivity / 100) * 0.3;
            const negativeSpeechThreshold = positiveSpeechThreshold - 0.15;

            this.vadProcessor = new VadProcessor({
              sampleRate: 16000,
              frameSamples: 512,
              positiveSpeechThreshold,
              negativeSpeechThreshold,
              preSpeechPadFrames: 10,
              redemptionFrames: 5,
            });
            await this.vadProcessor.init();
            logger.info("VAD initialized successfully", {
              positiveSpeechThreshold,
              negativeSpeechThreshold,
            }, "audio");
          }
          this.vadBuffer = new VadAudioBuffer(512);
        } catch (error) {
          logger.warn("VAD initialization failed, continuing without VAD", { error: error.message }, "audio");
          this.vadEnabled = false;
          this.vadProcessor = null;
          this.vadBuffer = null;
        }
      }

      // Log which microphone is actually being used and detect Bluetooth devices
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        const settings = audioTrack.getSettings();
        this.currentDeviceLabel = audioTrack.label || "";
        this.isBluetoothDevice = this.isBluetoothMicrophone(audioTrack.label);

        logger.info(
          "Recording started with microphone",
          {
            label: audioTrack.label,
            deviceId: settings.deviceId?.slice(0, 20) + "...",
            sampleRate: settings.sampleRate,
            channelCount: settings.channelCount,
            isBluetoothDevice: this.isBluetoothDevice,
          },
          "audio"
        );

        if (this.isBluetoothDevice) {
          logger.info(
            "Bluetooth device detected - using relaxed volume detection",
            { label: audioTrack.label },
            "audio"
          );
        }

        // Monitor track mute/unmute events.
        // When the MacBook lid closes in clamshell mode, macOS reconfigures audio
        // devices which may cause the MediaStreamTrack to become muted.
        audioTrack.onmute = () => {
          logger.warn(
            "Audio track muted (possible clamshell mode or device disconnect)",
            { label: audioTrack.label, readyState: audioTrack.readyState },
            "audio"
          );
        };
        audioTrack.onunmute = () => {
          logger.info(
            "Audio track unmuted (device reconnected)",
            { label: audioTrack.label },
            "audio"
          );
        };
        // If the track ends entirely (device disconnected), attempt to re-acquire
        audioTrack.onended = () => {
          logger.warn(
            "Audio track ended unexpectedly",
            { label: audioTrack.label, isRecording: this.isRecording },
            "audio"
          );
          if (this.isRecording) {
            this._handleStreamLost();
          }
        };
      }

      // Listen for visibility changes (clamshell mode causes page to go hidden).
      // When the page becomes visible again, resume the AudioContext.
      this._visibilityHandler = () => {
        if (document.visibilityState === "visible" && this.isRecording) {
          logger.info("Page became visible during recording, resuming AudioContext", {}, "audio");
          if (this.audioContext?.state === "suspended") {
            this.audioContext.resume().then(() => {
              logger.info("AudioContext resumed after visibility change", {}, "audio");
            }).catch((err) => {
              logger.warn("Failed to resume AudioContext", { error: err.message }, "audio");
            });
          }
        }
      };
      document.addEventListener("visibilitychange", this._visibilityHandler);

      // Listen for audio device changes (e.g., Bluetooth reconnect after lid close/open).
      // If the current track has ended, try to re-acquire the stream with the same constraints.
      this._deviceChangeHandler = async () => {
        if (!this.isRecording) return;
        const track = this.currentStream?.getAudioTracks()[0];
        if (!track || track.readyState === "ended") {
          logger.info("Device change detected with dead track, re-acquiring stream", {}, "audio");
          await this._handleStreamLost();
        } else {
          logger.debug("Device change detected, current track still alive", {
            label: track.label,
            readyState: track.readyState,
            muted: track.muted,
          }, "audio");
        }
      };
      navigator.mediaDevices.addEventListener("devicechange", this._deviceChangeHandler);

      // Select audio recording format
      // Note: audio/webm;codecs=pcm has decoding issues with Web Audio API's decodeAudioData
      // which can produce silent WAV files. Opus is more reliably decoded.
      let mediaRecorder;
      let mimeType;

      // Try different MIME types in order of preference
      const mimeTypes = [
        'audio/webm;codecs=opus',   // Most compatible - reliable decoding
        'audio/webm',               // Default webm
        'audio/webm;codecs=pcm',    // PCM audio (may cause silent WAV after conversion)
        'audio/mp4',                // Safari fallback
      ];

      for (const type of mimeTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          mimeType = type;
          logger.debug(
            "Selected MIME type",
            { mimeType: type },
            "audio"
          );
          break;
        }
      }

      if (mimeType) {
        mediaRecorder = new MediaRecorder(stream, { mimeType });
      } else {
        mediaRecorder = new MediaRecorder(stream);
        mimeType = mediaRecorder.mimeType || "audio/webm";
        logger.warn(
          "No preferred MIME type supported, using default",
          { mimeType },
          "audio"
        );
      }

      this.mediaRecorder = mediaRecorder;
      this.audioChunks = [];
      this.recordingStartTime = Date.now();
      this.recordingMimeType = mimeType;
      this.maxVolume = 0;

      // Set up audio level monitoring
      try {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // AudioContext starts in 'suspended' state in Chromium/Electron.
        // Must resume() before the analyser can process audio data.
        if (this.audioContext.state === 'suspended') {
          await this.audioContext.resume();
        }
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 2048;

        // Apply audio gain from calibration if available
        let optimizedSettings = {};
        try {
          const settingsRaw = localStorage.getItem("optimizedAudioSettings");
          if (settingsRaw) {
            optimizedSettings = JSON.parse(settingsRaw);
          }
        } catch (error) {
          logger.debug("Failed to parse optimizedAudioSettings for gain", { error: error.message }, "audio");
        }

        if (optimizedSettings.audioGain !== undefined && optimizedSettings.audioGain !== 0) {
          // Create GainNode and apply calibration gain
          const gainNode = this.audioContext.createGain();
          // Convert dB to linear: gain = 10^(dB/20)
          gainNode.gain.value = Math.pow(10, optimizedSettings.audioGain / 20);
          logger.info(
            "Applying calibrated audio gain",
            { gainDb: optimizedSettings.audioGain, gainLinear: gainNode.gain.value.toFixed(3) },
            "audio"
          );
          source.connect(gainNode);
          gainNode.connect(this.analyser);
        } else {
          source.connect(this.analyser);
        }

        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const vadDataArray = new Float32Array(512);

        const checkVolume = async () => {
          if (!this.isRecording) return;

          this.analyser.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            const value = (dataArray[i] - 128) / 128.0;
            sum += value * value;
          }
          const rms = Math.sqrt(sum / bufferLength);
          const volume = Math.max(0, Math.min(100, rms * 100));

          if (volume > this.maxVolume) {
            this.maxVolume = volume;
          }

          // VAD processing
          if (this.vadEnabled && this.vadProcessor && this.vadBuffer) {
            try {
              this.analyser.getFloatTimeDomainData(vadDataArray);
              const probability = await this.vadProcessor.processFrame(vadDataArray);
              const isSpeech = probability >= this.vadProcessor.config.positiveSpeechThreshold;
              this.vadBuffer.addFrame(new Float32Array(vadDataArray), isSpeech);
            } catch (error) {
              logger.debug("VAD processing error", { error: error.message }, "audio");
            }
          }

          requestAnimationFrame(checkVolume);
        };

        checkVolume();
      } catch (error) {
        logger.warn(
          "Failed to set up audio level monitoring",
          { error: error.message },
          "audio"
        );
      }

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = async () => {
        this.isRecording = false;
        this.isProcessing = true;
        this.onStateChange?.({ isRecording: false, isProcessing: true });

        let audioBlob = new Blob(this.audioChunks, { type: this.recordingMimeType });

        // VAD post-processing: trim silence
        if (this.vadEnabled && this.vadBuffer) {
          try {
            const trimmedAudio = this.vadBuffer.getTrimmedAudio(10, 10);
            if (trimmedAudio.length > 0) {
              const originalSize = audioBlob.size;
              audioBlob = this.float32ToWavBlob(trimmedAudio, 16000);
              logger.info(
                "VAD trimming applied",
                {
                  originalSize,
                  trimmedSize: audioBlob.size,
                  reduction: ((1 - audioBlob.size / originalSize) * 100).toFixed(1) + '%',
                },
                "audio"
              );
            } else {
              logger.warn("VAD detected no speech, using original audio", {}, "audio");
            }
            this.vadBuffer.clear();
          } catch (error) {
            logger.warn("VAD trimming failed, using original audio", { error: error.message }, "audio");
          }
        }

        // Debug: Log audio blob info
        logger.info(
          "Recording stopped",
          {
            blobSize: audioBlob.size,
            blobType: audioBlob.type,
            chunksCount: this.audioChunks.length,
            maxVolume: this.maxVolume.toFixed(2),
            vadEnabled: this.vadEnabled,
          },
          "audio"
        );

        // Volume check disabled - Web Audio API's analyser is unreliable in Electron
        // (AudioContext suspended state, Bluetooth device issues, etc.)
        // The transcription API handles empty/silent audio gracefully.
        logger.info(
          "Audio info",
          {
            maxVolume: this.maxVolume.toFixed(3),
            blobSize: audioBlob.size,
            isBluetoothDevice: this.isBluetoothDevice,
            deviceLabel: this.currentDeviceLabel,
          },
          "audio"
        );

        const durationSeconds = this.recordingStartTime
          ? (Date.now() - this.recordingStartTime) / 1000
          : null;
        this.recordingStartTime = null;
        await this.processAudio(audioBlob, {
          durationSeconds,
          maxVolume: this.maxVolume,
        });

        // Clean up stream and clamshell-mode listeners
        stream.getTracks().forEach((track) => track.stop());
        if (this.audioContext?.state === 'running') {
          this.audioContext.close();
        }
        this.maxVolume = 0;
        this._cleanupRecordingListeners();
      };

      // Use 1-second timeslice so data arrives in small chunks instead of one
      // giant blob.  This is critical for clamshell mode: if the system sleeps
      // and then wakes, we get many small chunks (some silent) rather than a
      // single enormous chunk that Whisper may reject or mis-transcribe.
      this.mediaRecorder.start(1000);
      this.isRecording = true;
      this.onStateChange?.({ isRecording: true, isProcessing: false });

      return true;
    } catch (error) {
      // Provide more specific error messages
      let errorTitle = "Recording Error";
      let errorDescription = `Failed to access microphone: ${error.message}`;

      if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
        errorTitle = "Microphone Access Denied";
        errorDescription =
          "Please grant microphone permission in your system settings and try again.";
      } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
        errorTitle = "No Microphone Found";
        errorDescription = "No microphone was detected. Please connect a microphone and try again.";
      } else if (error.name === "NotReadableError" || error.name === "TrackStartError") {
        errorTitle = "Microphone In Use";
        errorDescription =
          "The microphone is being used by another application. Please close other apps and try again.";
      }

      this.onError?.({
        title: errorTitle,
        description: errorDescription,
      });
      return false;
    }
  }

  /**
   * Handle lost audio stream during recording (e.g., clamshell mode device disconnect).
   *
   * On Apple T2/Apple Silicon MacBooks, closing the lid physically disconnects the internal
   * microphone via hardware. This method detects this and re-acquires an external/Bluetooth
   * mic with retry logic (300ms delay, up to 3 attempts) following OBS Studio's pattern.
   */
  async _handleStreamLost() {
    if (!this.isRecording || !this.mediaRecorder) return;

    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 300;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      // Wait before retrying to let macOS finish audio device reconfiguration
      if (attempt > 1) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }

      if (!this.isRecording) return; // Recording may have been stopped during wait

      try {
        // Enumerate available devices and pick an external/Bluetooth mic if possible.
        // In clamshell mode the internal mic is hardware-disconnected, so we must
        // explicitly avoid requesting it.
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter((d) => d.kind === "audioinput");

        // Prefer non-built-in device (Bluetooth or USB)
        const externalDevice = audioInputs.find(
          (d) => d.label && !isBuiltInMicrophone(d.label)
        );

        let constraints;
        if (externalDevice) {
          logger.info(
            "Stream lost recovery: found external device",
            { label: externalDevice.label, attempt },
            "audio"
          );
          constraints = {
            audio: {
              deviceId: { exact: externalDevice.deviceId },
              sampleRate: { ideal: 48000 },
              channelCount: { ideal: 1 },
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          };
        } else {
          // Fall back to system default (may still work if an external mic is default)
          logger.info(
            "Stream lost recovery: no external device found, using default",
            { availableDevices: audioInputs.length, attempt },
            "audio"
          );
          constraints = await this.getAudioConstraints();
        }

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        this.currentStream = newStream;

        const newTrack = newStream.getAudioTracks()[0];
        if (newTrack) {
          // Verify this isn't the now-disconnected built-in mic returning silence
          const newLabel = newTrack.label || "";
          logger.info(
            "Re-acquired audio stream after track loss",
            { label: newLabel, sampleRate: newTrack.getSettings().sampleRate, attempt },
            "audio"
          );

          this.currentDeviceLabel = newLabel;
          this.isBluetoothDevice = this.isBluetoothMicrophone(newLabel);

          // Re-attach track event listeners
          newTrack.onmute = () => {
            logger.warn("Re-acquired track muted", { label: newLabel }, "audio");
          };
          newTrack.onunmute = () => {
            logger.info("Re-acquired track unmuted", { label: newLabel }, "audio");
          };
          newTrack.onended = () => {
            logger.warn("Re-acquired track ended", { label: newLabel, isRecording: this.isRecording }, "audio");
            if (this.isRecording) {
              this._handleStreamLost();
            }
          };

          // Replace the track in the MediaRecorder's stream
          const oldTrack = this.mediaRecorder.stream?.getAudioTracks()[0];
          if (oldTrack) {
            this.mediaRecorder.stream.removeTrack(oldTrack);
            oldTrack.stop();
          }
          this.mediaRecorder.stream.addTrack(newTrack);

          // Reconnect AudioContext source for volume monitoring
          if (this.audioContext && this.analyser) {
            try {
              if (this.audioContext.state === "suspended") {
                await this.audioContext.resume();
              }
              const newSource = this.audioContext.createMediaStreamSource(newStream);
              newSource.connect(this.analyser);
            } catch (err) {
              logger.warn("Failed to reconnect AudioContext source", { error: err.message }, "audio");
            }
          }

          return; // Success - exit retry loop
        }
      } catch (error) {
        logger.warn(
          `Stream recovery attempt ${attempt}/${MAX_RETRIES} failed`,
          { error: error.message },
          "audio"
        );
      }
    }

    logger.warn(
      "All stream recovery attempts failed, recording will use data captured so far",
      {},
      "audio"
    );
  }

  /**
   * Clean up event listeners and powerSaveBlocker added during recording.
   */
  _cleanupRecordingListeners() {
    if (this._visibilityHandler) {
      document.removeEventListener("visibilitychange", this._visibilityHandler);
      this._visibilityHandler = null;
    }
    if (this._deviceChangeHandler) {
      navigator.mediaDevices.removeEventListener("devicechange", this._deviceChangeHandler);
      this._deviceChangeHandler = null;
    }
    this.currentStream = null;

    // Release powerSaveBlocker so the system can sleep again
    if (window.electronAPI?.powerSaveBlockerStop) {
      window.electronAPI.powerSaveBlockerStop().catch((err) => {
        logger.warn("Failed to stop powerSaveBlocker", { error: err.message }, "audio");
      });
    }
  }

  stopRecording() {
    if (this.mediaRecorder?.state === "recording") {
      this.mediaRecorder.stop();
      // State change will be handled in onstop callback
      return true;
    }
    return false;
  }

  cancelRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.mediaRecorder.onstop = () => {
        this.isRecording = false;
        this.isProcessing = false;
        this.audioChunks = [];
        this.recordingStartTime = null;
        this.onStateChange?.({ isRecording: false, isProcessing: false });
        this._cleanupRecordingListeners();
      };

      this.mediaRecorder.stop();

      if (this.mediaRecorder.stream) {
        this.mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      }

      return true;
    }
    return false;
  }

  cancelProcessing() {
    if (this.isProcessing) {
      this.isProcessing = false;
      this.onStateChange?.({ isRecording: false, isProcessing: false });
      return true;
    }
    return false;
  }

  async processAudio(audioBlob, metadata = {}) {
    const pipelineStart = performance.now();

    try {
      // 获取转录策略
      const strategy = localStorage.getItem('transcriptionStrategy') || 'auto';
      let useLocalWhisper = localStorage.getItem("useLocalWhisper") === "true";
      const localProvider = localStorage.getItem("localTranscriptionProvider") || "whisper";
      const whisperModel = localStorage.getItem("whisperModel") || "base";
      const parakeetModel = localStorage.getItem("parakeetModel") || "parakeet-tdt-0.6b-v3";

      // 策略强制控制
      if (strategy === 'local-only') {
        if (!useLocalWhisper) {
          // 强制使用本地,但本地未配置
          const error = new Error('本地模型未配置,请在设置中启用本地转录');
          logger.error('Strategy enforcement failed: local-only mode but local not configured', {}, 'strategy');

          this.onError?.({
            title: '转录策略错误',
            description: error.message,
            variant: 'destructive',
          });

          throw error;
        }
        // 禁用云端回退
        logger.info('Strategy: local-only mode - cloud fallback disabled', {}, 'strategy');

      } else if (strategy === 'cloud-only') {
        if (useLocalWhisper) {
          // 强制切换到云端
          useLocalWhisper = false;

          const cloudProvider = localStorage.getItem('cloudTranscriptionProvider') || 'OpenAI';
          const cloudModel = localStorage.getItem('cloudTranscriptionModel') || 'whisper-1';

          logger.info('Strategy: cloud-only mode - switched to cloud', {
            provider: cloudProvider,
            model: cloudModel
          }, 'strategy');

          // Toast 通知 - 通过 IPC 发送
          if (window.electronAPI?.showToast) {
            window.electronAPI.showToast({
              title: '已切换为在线模式',
              description: `${cloudProvider} · ${cloudModel}`,
              variant: 'default',
              duration: 3000
            });
          }
        }
        // 禁用本地回退
        logger.info('Strategy: cloud-only mode - local fallback disabled', {}, 'strategy');

      } else if (strategy === 'auto') {
        // 自动模式:允许回退
        logger.info('Strategy: auto mode - fallback allowed', { useLocalWhisper }, 'strategy');
      }

      let result;
      let activeModel;
      if (useLocalWhisper) {
        if (localProvider === "nvidia") {
          activeModel = parakeetModel;
          result = await this.processWithLocalParakeet(audioBlob, parakeetModel, metadata);
        } else {
          activeModel = whisperModel;
          result = await this.processWithLocalWhisper(audioBlob, whisperModel, metadata);
        }
      } else {
        activeModel = this.getTranscriptionModel();
        result = await this.processWithOpenAIAPI(audioBlob, metadata);
      }

      if (!this.isProcessing) {
        return;
      }

      // 收集元数据
      const transcriptionMetadata = {
        source: result?.source || (useLocalWhisper ? (localProvider === "nvidia" ? "local-parakeet" : "local") : "cloud"),
        model: activeModel || null,
        duration_seconds: metadata.durationSeconds || null,
        max_volume: this.maxVolume || null,
        processing_time_ms: this.processingTimeMs || null,
        language: result?.language || localStorage.getItem("preferredLanguage") || null,
        agent_processed: (typeof window !== "undefined" && window.localStorage && localStorage.getItem("reasoningModel")) ? 1 : 0,
      };

      // 将元数据附加到 result 对象
      const resultWithMetadata = {
        ...result,
        metadata: transcriptionMetadata,
      };

      this.onTranscriptionComplete?.(resultWithMetadata);

      const roundTripDurationMs = Math.round(performance.now() - pipelineStart);

      const timingData = {
        mode: useLocalWhisper ? `local-${localProvider}` : "cloud",
        model: activeModel,
        audioDurationMs: metadata.durationSeconds
          ? Math.round(metadata.durationSeconds * 1000)
          : null,
        reasoningProcessingDurationMs: result?.timings?.reasoningProcessingDurationMs ?? null,
        roundTripDurationMs,
        audioSizeBytes: audioBlob.size,
        audioFormat: audioBlob.type,
        outputTextLength: result?.text?.length,
      };

      if (useLocalWhisper) {
        timingData.audioConversionDurationMs = result?.timings?.audioConversionDurationMs ?? null;
      }
      timingData.transcriptionProcessingDurationMs =
        result?.timings?.transcriptionProcessingDurationMs ?? null;

      logger.info("Pipeline timing", timingData, "performance");
    } catch (error) {
      const errorAtMs = Math.round(performance.now() - pipelineStart);

      logger.error(
        "Pipeline failed",
        {
          errorAtMs,
          error: error.message,
        },
        "performance"
      );

      if (error.message !== "No audio detected") {
        this.onError?.({
          title: "Transcription Error",
          description: `Transcription failed: ${error.message}`,
        });
      }
    } finally {
      if (this.isProcessing) {
        this.isProcessing = false;
        this.onStateChange?.({ isRecording: false, isProcessing: false });
      }
    }
  }

  async processWithLocalWhisper(audioBlob, model = "base", metadata = {}) {
    const timings = {};

    try {
      // Check audio duration
      const durationSeconds = metadata.durationSeconds ?? 0;
      if (durationSeconds > 0 && durationSeconds < 1.0) {
        logger.warn(
          "Audio too short for reliable transcription",
          { durationSeconds },
          "audio"
        );
        throw new Error("Recording too short. Please speak for at least 1 second.");
      }

      // Send original audio to main process - FFmpeg in main process handles conversion
      // (renderer-side AudioContext conversion was unreliable with WebM/Opus format)
      const arrayBuffer = await audioBlob.arrayBuffer();
      const language = localStorage.getItem("preferredLanguage");
      const options = { model };
      if (language && language !== "auto") {
        options.language = language;
      }

      // Add custom dictionary as initial prompt to help Whisper recognize specific words
      // IMPORTANT: For very short audio, avoid initial_prompt as it can cause hallucinations
      if (durationSeconds > 3.0) {
        const dictionaryPrompt = this.getCustomDictionaryPrompt();
        if (dictionaryPrompt) {
          options.initialPrompt = dictionaryPrompt;
        }
      }

      // Add suppress_blank option to reduce hallucinations for short audio
      options.suppress_blank = true;
      options.no_speech_threshold = 0.6;

      logger.debug(
        "Local transcription starting",
        {
          audioFormat: audioBlob.type,
          audioSizeBytes: audioBlob.size,
          durationSeconds,
          language: options.language,
          hasInitialPrompt: !!options.initialPrompt,
        },
        "performance"
      );

      const transcriptionStart = performance.now();
      const result = await window.electronAPI.transcribeLocalWhisper(arrayBuffer, options);
      timings.transcriptionProcessingDurationMs = Math.round(
        performance.now() - transcriptionStart
      );

      logger.debug(
        "Local transcription complete",
        {
          transcriptionProcessingDurationMs: timings.transcriptionProcessingDurationMs,
          success: result.success,
          textLength: result.text?.length,
        },
        "performance"
      );

      if (result.success && result.text) {
        const reasoningStart = performance.now();
        const text = await this.processTranscription(result.text, "local");
        timings.reasoningProcessingDurationMs = Math.round(performance.now() - reasoningStart);

        if (text !== null && text !== undefined) {
          return {
            success: true,
            text: text || result.text,
            source: "local",
            timings,
            maxVolume: metadata.maxVolume,
            duration: metadata.durationSeconds,
          };
        } else {
          throw new Error("No text transcribed");
        }
      } else if (result.success === false && result.message === "No audio detected") {
        throw new Error("No audio detected");
      } else {
        throw new Error(result.message || result.error || "Local Whisper transcription failed");
      }
    } catch (error) {
      if (error.message === "No audio detected" || error.message.includes("too short")) {
        throw error;
      }

      const allowOpenAIFallback = localStorage.getItem("allowOpenAIFallback") === "true";
      const isLocalMode = localStorage.getItem("useLocalWhisper") === "true";

      if (allowOpenAIFallback && isLocalMode) {
        try {
          logger.info("Attempting OpenAI fallback after local failure", { error: error.message }, "audio");
          const fallbackResult = await this.processWithOpenAIAPI(audioBlob, metadata);
          return { ...fallbackResult, source: "openai-fallback" };
        } catch (fallbackError) {
          throw new Error(
            `Local Whisper failed: ${error.message}. OpenAI fallback also failed: ${fallbackError.message}`
          );
        }
      } else {
        throw new Error(`Local Whisper failed: ${error.message}`);
      }
    }
  }

  async processWithLocalParakeet(audioBlob, model = "parakeet-tdt-0.6b-v3", metadata = {}) {
    const timings = {};

    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const language = localStorage.getItem("preferredLanguage");
      const options = { model };
      if (language && language !== "auto") {
        options.language = language;
      }

      logger.debug(
        "Parakeet transcription starting",
        {
          audioFormat: audioBlob.type,
          audioSizeBytes: audioBlob.size,
          model,
        },
        "performance"
      );

      const transcriptionStart = performance.now();
      const result = await window.electronAPI.transcribeLocalParakeet(arrayBuffer, options);
      timings.transcriptionProcessingDurationMs = Math.round(
        performance.now() - transcriptionStart
      );

      logger.debug(
        "Parakeet transcription complete",
        {
          transcriptionProcessingDurationMs: timings.transcriptionProcessingDurationMs,
          success: result.success,
        },
        "performance"
      );

      if (result.success && result.text) {
        const reasoningStart = performance.now();
        const text = await this.processTranscription(result.text, "local-parakeet");
        timings.reasoningProcessingDurationMs = Math.round(performance.now() - reasoningStart);

        if (text !== null && text !== undefined) {
          return {
            success: true,
            text: text || result.text,
            source: "local-parakeet",
            timings,
            maxVolume: metadata.maxVolume,
            duration: metadata.durationSeconds,
          };
        } else {
          throw new Error("No text transcribed");
        }
      } else if (result.success === false && result.message === "No audio detected") {
        throw new Error("No audio detected");
      } else {
        throw new Error(result.message || result.error || "Parakeet transcription failed");
      }
    } catch (error) {
      if (error.message === "No audio detected") {
        throw error;
      }

      const allowOpenAIFallback = localStorage.getItem("allowOpenAIFallback") === "true";
      const isLocalMode = localStorage.getItem("useLocalWhisper") === "true";

      if (allowOpenAIFallback && isLocalMode) {
        try {
          const fallbackResult = await this.processWithOpenAIAPI(audioBlob, metadata);
          return { ...fallbackResult, source: "openai-fallback" };
        } catch (fallbackError) {
          throw new Error(
            `Parakeet failed: ${error.message}. OpenAI fallback also failed: ${fallbackError.message}`
          );
        }
      } else {
        throw new Error(`Parakeet failed: ${error.message}`);
      }
    }
  }

  async getAPIKey() {
    // Get the current transcription provider
    const provider =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("cloudTranscriptionProvider") || "openai"
        : "openai";

    // Check cache (invalidate if provider changed)
    if (this.cachedApiKey !== null && this.cachedApiKeyProvider === provider) {
      return this.cachedApiKey;
    }

    let apiKey = null;

    if (provider === "custom") {
      try {
        apiKey = await window.electronAPI.getCustomTranscriptionKey?.();
      } catch (err) {
        logger.debug(
          "Failed to get custom transcription key via IPC, falling back to localStorage",
          { error: err?.message },
          "transcription"
        );
      }
      if (!apiKey || !apiKey.trim()) {
        apiKey = localStorage.getItem("customTranscriptionApiKey") || "";
      }
      apiKey = apiKey?.trim() || "";

      logger.debug(
        "Custom STT API key retrieval",
        {
          provider,
          hasKey: !!apiKey,
          keyLength: apiKey?.length || 0,
          keyPreview: apiKey ? `${apiKey.substring(0, 8)}...` : "(none)",
        },
        "transcription"
      );

      // For custom, we allow null/empty - the endpoint may not require auth
      if (!apiKey) {
        apiKey = null;
      }
    } else if (provider === "groq") {
      // Try to get Groq API key
      apiKey = await window.electronAPI.getGroqKey?.();
      if (!isValidApiKey(apiKey, "groq")) {
        apiKey = localStorage.getItem("groqApiKey");
      }
      if (!isValidApiKey(apiKey, "groq")) {
        throw new Error("Groq API key not found. Please set your API key in the Control Panel.");
      }
    } else {
      // Default to OpenAI
      apiKey = await window.electronAPI.getOpenAIKey();
      if (!isValidApiKey(apiKey, "openai")) {
        apiKey = localStorage.getItem("openaiApiKey");
      }
      if (!isValidApiKey(apiKey, "openai")) {
        throw new Error(
          "OpenAI API key not found. Please set your API key in the .env file or Control Panel."
        );
      }
    }

    this.cachedApiKey = apiKey;
    this.cachedApiKeyProvider = provider;
    return apiKey;
  }

  /**
   * Check if an AudioBuffer contains silence (all samples near zero)
   */
  isAudioBufferSilent(audioBuffer) {
    const channelData = audioBuffer.getChannelData(0);
    let sumSquares = 0;
    // Sample every 100th value for performance
    const step = Math.max(1, Math.floor(channelData.length / 1000));
    let count = 0;
    for (let i = 0; i < channelData.length; i += step) {
      sumSquares += channelData[i] * channelData[i];
      count++;
    }
    const rms = Math.sqrt(sumSquares / count);
    // RMS below 0.001 is effectively silent
    return rms < 0.001;
  }

  async optimizeAudio(audioBlob) {
    const mimeType = audioBlob.type || "";

    logger.debug(
      "Optimizing audio",
      {
        mimeType,
        size: audioBlob.size,
        hasFFmpeg: !!window.electronAPI?.convertAudioToWav,
      },
      "transcription"
    );

    const arrayBuffer = await audioBlob.arrayBuffer();

    // Strategy 1: Try FFmpeg first (most reliable for all formats)
    if (window.electronAPI?.convertAudioToWav) {
      try {
        const wavArrayBuffer = await window.electronAPI.convertAudioToWav(arrayBuffer);
        const wavBlob = new Blob([wavArrayBuffer], { type: "audio/wav" });
        logger.info(
          "FFmpeg conversion successful",
          { originalSize: audioBlob.size, wavSize: wavBlob.size, mimeType },
          "transcription"
        );
        return wavBlob;
      } catch (ffmpegError) {
        logger.warn(
          "FFmpeg conversion failed, trying Web Audio API",
          { error: ffmpegError.message, mimeType },
          "transcription"
        );
      }
    }

    // Strategy 2: Web Audio API decoding + resampling
    let audioContext;
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));

      // Check if decoded audio is silent (common issue with webm/pcm format)
      if (this.isAudioBufferSilent(audioBuffer)) {
        logger.warn(
          "Web Audio API decoded audio is silent - using original blob",
          {
            mimeType,
            duration: audioBuffer.duration,
            sampleRate: audioBuffer.sampleRate,
          },
          "transcription"
        );
        return audioBlob;
      }

      // Convert to 16kHz mono for smaller size and faster upload
      const sampleRate = 16000;
      const channels = 1;
      const length = Math.floor(audioBuffer.duration * sampleRate);
      const offlineContext = new OfflineAudioContext(channels, length, sampleRate);

      const source = offlineContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(offlineContext.destination);
      source.start();

      const renderedBuffer = await offlineContext.startRendering();

      // Double-check rendered output is not silent
      if (this.isAudioBufferSilent(renderedBuffer)) {
        logger.warn(
          "Rendered audio is silent after resampling - using original blob",
          { mimeType, duration: audioBuffer.duration },
          "transcription"
        );
        return audioBlob;
      }

      const wavBlob = this.audioBufferToWav(renderedBuffer);

      logger.debug(
        "Audio optimization successful via Web Audio API",
        {
          originalSize: audioBlob.size,
          optimizedSize: wavBlob.size,
          duration: audioBuffer.duration,
        },
        "transcription"
      );

      return wavBlob;
    } catch (error) {
      logger.warn(
        "Audio optimization failed, using original",
        { error: error.message, mimeType },
        "transcription"
      );
      return audioBlob;
    } finally {
      if (audioContext) {
        audioContext.close().catch(() => {});
      }
    }
  }

  audioBufferToWav(buffer) {
    const length = buffer.length;
    const arrayBuffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(arrayBuffer);
    const sampleRate = buffer.sampleRate;
    const channelData = buffer.getChannelData(0);

    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, "RIFF");
    view.setUint32(4, 36 + length * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, length * 2, true);

    let offset = 44;
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }

    return new Blob([arrayBuffer], { type: "audio/wav" });
  }

  float32ToWavBlob(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    // WAV header
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM format
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    // Write PCM data
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const sample = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  }

  async processWithReasoningModel(text, model, agentName) {
    logger.logReasoning("CALLING_REASONING_SERVICE", {
      model,
      agentName,
      textLength: text.length,
    });

    const startTime = Date.now();

    try {
      const result = await ReasoningService.processText(text, model, agentName);

      const processingTime = Date.now() - startTime;

      logger.logReasoning("REASONING_SERVICE_COMPLETE", {
        model,
        processingTimeMs: processingTime,
        resultLength: result.length,
        success: true,
      });

      return result;
    } catch (error) {
      const processingTime = Date.now() - startTime;

      logger.logReasoning("REASONING_SERVICE_ERROR", {
        model,
        processingTimeMs: processingTime,
        error: error.message,
        stack: error.stack,
      });

      throw error;
    }
  }

  async isReasoningAvailable() {
    if (typeof window === "undefined" || !window.localStorage) {
      return false;
    }

    const storedValue = localStorage.getItem("useReasoningModel");
    const now = Date.now();
    const cacheValid =
      this.reasoningAvailabilityCache &&
      now < this.reasoningAvailabilityCache.expiresAt &&
      this.cachedReasoningPreference === storedValue;

    if (cacheValid) {
      return this.reasoningAvailabilityCache.value;
    }

    logger.logReasoning("REASONING_STORAGE_CHECK", {
      storedValue,
      typeOfStoredValue: typeof storedValue,
      isTrue: storedValue === "true",
      isTruthy: !!storedValue && storedValue !== "false",
    });

    const useReasoning = storedValue === "true" || (!!storedValue && storedValue !== "false");

    if (!useReasoning) {
      this.reasoningAvailabilityCache = {
        value: false,
        expiresAt: now + REASONING_CACHE_TTL,
      };
      this.cachedReasoningPreference = storedValue;
      return false;
    }

    try {
      const isAvailable = await ReasoningService.isAvailable();

      logger.logReasoning("REASONING_AVAILABILITY", {
        isAvailable,
        reasoningEnabled: useReasoning,
        finalDecision: useReasoning && isAvailable,
      });

      this.reasoningAvailabilityCache = {
        value: isAvailable,
        expiresAt: now + REASONING_CACHE_TTL,
      };
      this.cachedReasoningPreference = storedValue;

      return isAvailable;
    } catch (error) {
      logger.logReasoning("REASONING_AVAILABILITY_ERROR", {
        error: error.message,
        stack: error.stack,
      });

      this.reasoningAvailabilityCache = {
        value: false,
        expiresAt: now + REASONING_CACHE_TTL,
      };
      this.cachedReasoningPreference = storedValue;
      return false;
    }
  }

  getCurrentSource() {
    // 根据当前录音状态判断音频来源
    if (this.isSystemAudioRecording) {
      return "system";
    } else if (this.isRecording) {
      return "mic";
    }
    return "unknown";
  }

  async processTranscription(text, source) {
    const startTime = Date.now(); // 记录处理开始时间
    const normalizedText = typeof text === "string" ? text.trim() : "";

    if (!normalizedText) {
      return normalizedText;
    }

    logger.logReasoning("TRANSCRIPTION_RECEIVED", {
      source,
      textLength: normalizedText.length,
      textPreview: normalizedText.substring(0, 100) + (normalizedText.length > 100 ? "..." : ""),
      timestamp: new Date().toISOString(),
    });

    let processedText = normalizedText;

    // ===== Step 1: 标点预测 (可选) =====
    const enablePunctuation =
      typeof window !== "undefined" && window.localStorage
        ? localStorage.getItem("enablePunctuation") === "true"
        : false;

    if (enablePunctuation) {
      try {
        const punctuationStrength =
          typeof window !== "undefined" && window.localStorage
            ? localStorage.getItem("punctuationStrength") || "standard"
            : "standard";

        logger.logReasoning("PUNCTUATION_PROCESSING_START", {
          strength: punctuationStrength,
        });

        const punctuationStart = Date.now();
        processedText = await ReasoningService.processPunctuation(
          processedText,
          punctuationStrength
        );
        const punctuationTime = Date.now() - punctuationStart;

        logger.logReasoning("PUNCTUATION_PROCESSING_COMPLETE", {
          processingTimeMs: punctuationTime,
        });
      } catch (error) {
        logger.logReasoning("PUNCTUATION_PROCESSING_FAILED", {
          error: error.message,
          fallbackStrategy: "Use original text",
        });
        console.warn("Punctuation processing failed:", error.message);
        // 失败时保持使用原始转录文本
        processedText = normalizedText;
      }
    }

    // ===== Step 2: 文本清理 (现有逻辑) =====
    const reasoningModel =
      typeof window !== "undefined" && window.localStorage
        ? localStorage.getItem("reasoningModel") || ""
        : "";
    const reasoningProvider =
      typeof window !== "undefined" && window.localStorage
        ? localStorage.getItem("reasoningProvider") || "auto"
        : "auto";
    const agentName =
      typeof window !== "undefined" && window.localStorage
        ? localStorage.getItem("agentName") || null
        : null;
    if (!reasoningModel) {
      logger.logReasoning("REASONING_SKIPPED", {
        reason: "No reasoning model selected",
      });
      this.processingTimeMs = Date.now() - startTime; // 记录处理时间
      return processedText;
    }

    const useReasoning = await this.isReasoningAvailable();

    logger.logReasoning("REASONING_CHECK", {
      useReasoning,
      reasoningModel,
      reasoningProvider,
      agentName,
    });

    if (useReasoning) {
      try {
        logger.logReasoning("SENDING_TO_REASONING", {
          preparedTextLength: processedText.length,
          model: reasoningModel,
          provider: reasoningProvider,
        });

        const result = await this.processWithReasoningModel(
          processedText,
          reasoningModel,
          agentName
        );

        logger.logReasoning("REASONING_SUCCESS", {
          resultLength: result.length,
          resultPreview: result.substring(0, 100) + (result.length > 100 ? "..." : ""),
          processingTime: new Date().toISOString(),
        });

        this.processingTimeMs = Date.now() - startTime; // 记录处理时间
        return result;
      } catch (error) {
        logger.logReasoning("REASONING_FAILED", {
          error: error.message,
          stack: error.stack,
          fallbackToCleanup: true,
        });
        console.error(`Reasoning failed (${source}):`, error.message);
        // 失败时返回标点处理后的文本
        this.processingTimeMs = Date.now() - startTime; // 记录处理时间
        return processedText;
      }
    }

    logger.logReasoning("USING_STANDARD_CLEANUP", {
      reason: useReasoning ? "Reasoning failed" : "Reasoning not enabled",
    });

    this.processingTimeMs = Date.now() - startTime; // 记录处理时间
    return processedText;
  }

  shouldStreamTranscription(model, provider) {
    if (provider !== "openai") {
      return false;
    }
    const normalized = typeof model === "string" ? model.trim() : "";
    if (!normalized || normalized === "whisper-1") {
      return false;
    }
    if (normalized === "gpt-4o-transcribe" || normalized === "gpt-4o-transcribe-diarize") {
      return true;
    }
    return normalized.startsWith("gpt-4o-mini-transcribe");
  }

  async readTranscriptionStream(response) {
    const reader = response.body?.getReader();
    if (!reader) {
      logger.error("Streaming response body not available", {}, "transcription");
      throw new Error("Streaming response body not available");
    }

    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    let collectedText = "";
    let finalText = null;
    let eventCount = 0;
    const eventTypes = {};

    const handleEvent = (payload) => {
      if (!payload || typeof payload !== "object") {
        return;
      }
      eventCount++;
      const eventType = payload.type || "unknown";
      eventTypes[eventType] = (eventTypes[eventType] || 0) + 1;

      logger.debug(
        "Stream event received",
        {
          type: eventType,
          eventNumber: eventCount,
          payloadKeys: Object.keys(payload),
        },
        "transcription"
      );

      if (payload.type === "transcript.text.delta" && typeof payload.delta === "string") {
        collectedText += payload.delta;
        return;
      }
      if (payload.type === "transcript.text.segment" && typeof payload.text === "string") {
        collectedText += payload.text;
        return;
      }
      if (payload.type === "transcript.text.done" && typeof payload.text === "string") {
        finalText = payload.text;
        logger.debug(
          "Final transcript received",
          {
            textLength: payload.text.length,
          },
          "transcription"
        );
      }
    };

    logger.debug("Starting to read transcription stream", {}, "transcription");

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        logger.debug(
          "Stream reading complete",
          {
            eventCount,
            eventTypes,
            collectedTextLength: collectedText.length,
            hasFinalText: finalText !== null,
          },
          "transcription"
        );
        break;
      }
      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      // Log first chunk to see format
      if (eventCount === 0 && chunk.length > 0) {
        logger.debug(
          "First stream chunk received",
          {
            chunkLength: chunk.length,
            chunkPreview: chunk.substring(0, 500),
          },
          "transcription"
        );
      }

      // Process complete lines from the buffer
      // Each SSE event is "data: <json>\n" followed by empty line
      const lines = buffer.split("\n");
      buffer = "";

      for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip empty lines
        if (!trimmedLine) {
          continue;
        }

        // Extract data from "data: " prefix
        let data = "";
        if (trimmedLine.startsWith("data: ")) {
          data = trimmedLine.slice(6);
        } else if (trimmedLine.startsWith("data:")) {
          data = trimmedLine.slice(5).trim();
        } else {
          // Not a data line, could be leftover - keep in buffer
          buffer += line + "\n";
          continue;
        }

        // Handle [DONE] marker
        if (data === "[DONE]") {
          finalText = finalText ?? collectedText;
          continue;
        }

        // Try to parse JSON
        try {
          const parsed = JSON.parse(data);
          handleEvent(parsed);
        } catch (error) {
          // Incomplete JSON - put back in buffer for next iteration
          buffer += line + "\n";
        }
      }
    }

    const result = finalText ?? collectedText;
    logger.debug(
      "Stream processing complete",
      {
        resultLength: result.length,
        usedFinalText: finalText !== null,
        eventCount,
        eventTypes,
      },
      "transcription"
    );

    return result;
  }

  async processWithOpenAIAPI(audioBlob, metadata = {}) {
    const timings = {};
    const language = localStorage.getItem("preferredLanguage");
    const allowLocalFallback = localStorage.getItem("allowLocalFallback") === "true";
    const fallbackModel = localStorage.getItem("fallbackWhisperModel") || "base";

    try {
      const durationSeconds = metadata.durationSeconds ?? null;
      const shouldSkipOptimizationForDuration =
        typeof durationSeconds === "number" &&
        durationSeconds > 0 &&
        durationSeconds < SHORT_CLIP_DURATION_SECONDS;

      const model = this.getTranscriptionModel();
      const provider = localStorage.getItem("cloudTranscriptionProvider") || "openai";

      logger.debug(
        "Transcription request starting",
        {
          provider,
          model,
          blobSize: audioBlob.size,
          blobType: audioBlob.type,
          durationSeconds,
          language,
        },
        "transcription"
      );

      // Always convert audio to WAV format for better API compatibility
      // WAV is universally supported and avoids codec issues with webm/pcm
      // Note: All major APIs support WAV format (flac, m4a, mp3, mp4, mpeg, mpga, oga, ogg, wav, webm)
      // We ignore shouldSkipOptimizationForDuration because format compatibility is more important
      const shouldOptimize = true;

      logger.debug(
        "Audio optimization decision",
        {
          model,
          shouldOptimize,
          shouldSkipOptimizationForDuration,
          audioFormat: audioBlob.type,
        },
        "transcription"
      );

      const [apiKey, optimizedAudio] = await Promise.all([
        this.getAPIKey(),
        shouldOptimize ? this.optimizeAudio(audioBlob) : Promise.resolve(audioBlob),
      ]);

      const formData = new FormData();
      // Determine the correct file extension based on the blob type
      const mimeType = optimizedAudio.type || "audio/webm";
      const extension = mimeType.includes("webm")
        ? "webm"
        : mimeType.includes("ogg")
          ? "ogg"
          : mimeType.includes("mp4")
            ? "mp4"
            : mimeType.includes("mpeg")
              ? "mp3"
              : mimeType.includes("wav")
                ? "wav"
                : "webm";

      logger.debug(
        "FormData preparation",
        {
          mimeType,
          extension,
          optimizedSize: optimizedAudio.size,
          hasApiKey: !!apiKey,
        },
        "transcription"
      );

      formData.append("file", optimizedAudio, `audio.${extension}`);
      formData.append("model", model);

      if (language && language !== "auto") {
        formData.append("language", language);
      }

      // Add custom dictionary as prompt hint for cloud transcription
      const dictionaryPrompt = this.getCustomDictionaryPrompt();
      if (dictionaryPrompt) {
        formData.append("prompt", dictionaryPrompt);
      }

      const shouldStream = this.shouldStreamTranscription(model, provider);
      if (shouldStream) {
        formData.append("stream", "true");
      }

      const endpoint = this.getTranscriptionEndpoint();
      const isCustomEndpoint =
        provider === "custom" ||
        (!endpoint.includes("api.openai.com") && !endpoint.includes("api.groq.com"));

      logger.debug(
        "Making transcription API request",
        {
          endpoint,
          shouldStream,
          model,
          provider,
          isCustomEndpoint,
          hasApiKey: !!apiKey,
          apiKeyPreview: apiKey ? `${apiKey.substring(0, 8)}...` : "(none)",
        },
        "transcription"
      );

      // Build headers - only include Authorization if we have an API key
      const headers = {};
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      logger.debug(
        "STT request details",
        {
          endpoint,
          method: "POST",
          hasAuthHeader: !!apiKey,
          formDataFields: [
            "file",
            "model",
            language && language !== "auto" ? "language" : null,
            shouldStream ? "stream" : null,
          ].filter(Boolean),
        },
        "transcription"
      );

      const apiCallStart = performance.now();
      const response = await fetch(endpoint, {
        method: "POST",
        headers,
        body: formData,
      });

      const responseContentType = response.headers.get("content-type") || "";

      logger.debug(
        "Transcription API response received",
        {
          status: response.status,
          statusText: response.statusText,
          contentType: responseContentType,
          ok: response.ok,
        },
        "transcription"
      );

      if (!response.ok) {
        const errorText = await response.text();
        logger.error(
          "Transcription API error response",
          {
            status: response.status,
            errorText,
          },
          "transcription"
        );
        throw new Error(`API Error: ${response.status} ${errorText}`);
      }

      let result;
      const contentType = responseContentType;

      if (shouldStream && contentType.includes("text/event-stream")) {
        logger.debug("Processing streaming response", { contentType }, "transcription");
        const streamedText = await this.readTranscriptionStream(response);
        result = { text: streamedText };
        logger.debug(
          "Streaming response parsed",
          {
            hasText: !!streamedText,
            textLength: streamedText?.length,
          },
          "transcription"
        );
      } else {
        const rawText = await response.text();
        logger.debug(
          "Raw API response body",
          {
            rawText: rawText.substring(0, 1000),
            fullLength: rawText.length,
          },
          "transcription"
        );

        try {
          result = JSON.parse(rawText);
        } catch (parseError) {
          logger.error(
            "Failed to parse JSON response",
            {
              parseError: parseError.message,
              rawText: rawText.substring(0, 500),
            },
            "transcription"
          );
          throw new Error(`Failed to parse API response: ${parseError.message}`);
        }

        logger.debug(
          "Parsed transcription result",
          {
            hasText: !!result.text,
            textLength: result.text?.length,
            resultKeys: Object.keys(result),
            fullResult: result,
          },
          "transcription"
        );
      }

      // Check for text - handle both empty string and missing field
      if (result.text && result.text.trim().length > 0) {
        timings.transcriptionProcessingDurationMs = Math.round(performance.now() - apiCallStart);

        const reasoningStart = performance.now();
        const text = await this.processTranscription(result.text, "openai");
        timings.reasoningProcessingDurationMs = Math.round(performance.now() - reasoningStart);

        const source = (await this.isReasoningAvailable()) ? "openai-reasoned" : "openai";
        logger.debug(
          "Transcription successful",
          {
            originalLength: result.text.length,
            processedLength: text.length,
            source,
            transcriptionProcessingDurationMs: timings.transcriptionProcessingDurationMs,
            reasoningProcessingDurationMs: timings.reasoningProcessingDurationMs,
          },
          "transcription"
        );
        return {
          success: true,
          text,
          source,
          timings,
          maxVolume: metadata.maxVolume,
          duration: metadata.durationSeconds,
        };
      } else {
        // Log at info level so it shows without debug mode
        logger.info(
          "Transcription returned empty - check audio input",
          {
            model,
            provider,
            endpoint,
            blobSize: audioBlob.size,
            blobType: audioBlob.type,
            mimeType,
            extension,
            durationSeconds: metadata.durationSeconds,
            resultText: result.text,
            resultKeys: Object.keys(result),
            audioFormat: optimizedAudio.type,
          },
          "transcription"
        );
        logger.error(
          "No text in transcription result",
          {
            result,
            resultKeys: Object.keys(result),
          },
          "transcription"
        );

        // More specific error message
        const durationSeconds = metadata.durationSeconds ?? 0;
        if (durationSeconds > 0 && durationSeconds < 1.0) {
          throw new Error(
            "Recording too short. Please speak for at least 1 second."
          );
        } else {
          throw new Error(
            "No audio detected. Please check your microphone and speak louder."
          );
        }
      }
    } catch (error) {
      const isOpenAIMode = localStorage.getItem("useLocalWhisper") !== "true";

      if (allowLocalFallback && isOpenAIMode) {
        try {
          const arrayBuffer = await audioBlob.arrayBuffer();
          const options = { model: fallbackModel };
          if (language && language !== "auto") {
            options.language = language;
          }

          const result = await window.electronAPI.transcribeLocalWhisper(arrayBuffer, options);

          if (result.success && result.text) {
            const text = await this.processTranscription(result.text, "local-fallback");
            if (text) {
              return { success: true, text, source: "local-fallback" };
            }
          }
          throw error;
        } catch (fallbackError) {
          throw new Error(
            `OpenAI API failed: ${error.message}. Local fallback also failed: ${fallbackError.message}`
          );
        }
      }

      throw error;
    }
  }

  getTranscriptionModel() {
    try {
      const provider =
        typeof localStorage !== "undefined"
          ? localStorage.getItem("cloudTranscriptionProvider") || "openai"
          : "openai";

      const model =
        typeof localStorage !== "undefined"
          ? localStorage.getItem("cloudTranscriptionModel") || ""
          : "";

      const trimmedModel = model.trim();

      // For custom provider, use whatever model is set (or fallback to whisper-1)
      if (provider === "custom") {
        return trimmedModel || "whisper-1";
      }

      // Validate model matches provider to handle settings migration
      if (trimmedModel) {
        const isGroqModel = trimmedModel.startsWith("whisper-large-v3");
        const isOpenAIModel = trimmedModel.startsWith("gpt-4o") || trimmedModel === "whisper-1";

        if (provider === "groq" && isGroqModel) {
          return trimmedModel;
        }
        if (provider === "openai" && isOpenAIModel) {
          return trimmedModel;
        }
        // Model doesn't match provider - fall through to default
      }

      // Return provider-appropriate default
      return provider === "groq" ? "whisper-large-v3-turbo" : "gpt-4o-mini-transcribe";
    } catch (error) {
      return "gpt-4o-mini-transcribe";
    }
  }

  getTranscriptionEndpoint() {
    // Get current provider and base URL to check if cache is valid
    const currentProvider =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("cloudTranscriptionProvider") || "openai"
        : "openai";
    const currentBaseUrl =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("cloudTranscriptionBaseUrl") || ""
        : "";

    // Only use custom URL when provider is explicitly "custom"
    const isCustomEndpoint = currentProvider === "custom";

    // Invalidate cache if provider or base URL changed
    if (
      this.cachedTranscriptionEndpoint &&
      (this.cachedEndpointProvider !== currentProvider ||
        this.cachedEndpointBaseUrl !== currentBaseUrl)
    ) {
      logger.debug(
        "STT endpoint cache invalidated",
        {
          previousProvider: this.cachedEndpointProvider,
          newProvider: currentProvider,
          previousBaseUrl: this.cachedEndpointBaseUrl,
          newBaseUrl: currentBaseUrl,
        },
        "transcription"
      );
      this.cachedTranscriptionEndpoint = null;
    }

    if (this.cachedTranscriptionEndpoint) {
      return this.cachedTranscriptionEndpoint;
    }

    try {
      // Use custom URL only when provider is "custom", otherwise use provider-specific defaults
      let base;
      if (isCustomEndpoint) {
        base = currentBaseUrl.trim() || API_ENDPOINTS.TRANSCRIPTION_BASE;
      } else if (currentProvider === "groq") {
        base = API_ENDPOINTS.GROQ_BASE;
      } else {
        // OpenAI or other standard providers
        base = API_ENDPOINTS.TRANSCRIPTION_BASE;
      }

      const normalizedBase = normalizeBaseUrl(base);

      logger.debug(
        "STT endpoint resolution",
        {
          provider: currentProvider,
          isCustomEndpoint,
          rawBaseUrl: currentBaseUrl,
          normalizedBase,
          defaultBase: API_ENDPOINTS.TRANSCRIPTION_BASE,
        },
        "transcription"
      );

      const cacheResult = (endpoint) => {
        this.cachedTranscriptionEndpoint = endpoint;
        this.cachedEndpointProvider = currentProvider;
        this.cachedEndpointBaseUrl = currentBaseUrl;

        logger.debug(
          "STT endpoint resolved",
          {
            endpoint,
            provider: currentProvider,
            isCustomEndpoint,
            usingDefault: endpoint === API_ENDPOINTS.TRANSCRIPTION,
          },
          "transcription"
        );

        return endpoint;
      };

      if (!normalizedBase) {
        logger.debug(
          "STT endpoint: using default (normalization failed)",
          { rawBase: base },
          "transcription"
        );
        return cacheResult(API_ENDPOINTS.TRANSCRIPTION);
      }

      // Only validate HTTPS for custom endpoints (known providers are already HTTPS)
      if (isCustomEndpoint && !isSecureEndpoint(normalizedBase)) {
        logger.warn(
          "STT endpoint: HTTPS required, falling back to default",
          { attemptedUrl: normalizedBase },
          "transcription"
        );
        return cacheResult(API_ENDPOINTS.TRANSCRIPTION);
      }

      let endpoint;
      if (/\/audio\/(transcriptions|translations)$/i.test(normalizedBase)) {
        endpoint = normalizedBase;
        logger.debug("STT endpoint: using full path from config", { endpoint }, "transcription");
      } else {
        endpoint = buildApiUrl(normalizedBase, "/audio/transcriptions");
        logger.debug(
          "STT endpoint: appending /audio/transcriptions to base",
          { base: normalizedBase, endpoint },
          "transcription"
        );
      }

      return cacheResult(endpoint);
    } catch (error) {
      logger.error(
        "STT endpoint resolution failed",
        { error: error.message, stack: error.stack },
        "transcription"
      );
      this.cachedTranscriptionEndpoint = API_ENDPOINTS.TRANSCRIPTION;
      this.cachedEndpointProvider = currentProvider;
      this.cachedEndpointBaseUrl = currentBaseUrl;
      return API_ENDPOINTS.TRANSCRIPTION;
    }
  }

  async safePaste(text) {
    try {
      await window.electronAPI.pasteText(text);
      return true;
    } catch (error) {
      this.onError?.({
        title: "Paste Error",
        description: `Failed to paste text. Please check accessibility permissions. ${error.message}`,
      });
      return false;
    }
  }

  async saveTranscription(text) {
    try {
      await window.electronAPI.saveTranscription(text);
      return true;
    } catch (error) {
      return false;
    }
  }

  getState() {
    return {
      isRecording: this.isRecording,
      isProcessing: this.isProcessing,
    };
  }

  cleanup() {
    if (this.mediaRecorder?.state === "recording") {
      this.stopRecording();
    }
    this._cleanupRecordingListeners();
    this.onStateChange = null;
    this.onError = null;
    this.onTranscriptionComplete = null;
  }
}

export default AudioManager;
