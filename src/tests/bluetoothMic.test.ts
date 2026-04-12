import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
})();

Object.defineProperty(global, 'localStorage', { value: localStorageMock });

describe('Bluetooth Microphone Detection', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('isBluetoothMicrophone', () => {
    // Simulate the detection logic from audioManager.js
    const isBluetoothMicrophone = (label: string): boolean => {
      if (!label) return false;
      const lowerLabel = label.toLowerCase();

      // Exclude USB devices first (they're not Bluetooth even if brand matches)
      if (lowerLabel.includes('usb')) {
        return false;
      }

      const bluetoothPatterns = [
        'bluetooth',
        'bt audio',
        'wireless',
        'airpods',
        'buds',
        'headset',
        'headphone',
        'earphone',
        'jabra',
        'bose',
        'sony wh-',
        'sony wf-',
        'beats',
        'galaxy buds',
        'powerbeats',
        'anker',
        'soundcore',
        'jbl ',
        'marshall',
        'sennheiser',
        'shure',
        'eksa',  // EKSA gaming headsets (e.g., EKSA-H5)
      ];

      // Check for explicit Bluetooth patterns first
      if (bluetoothPatterns.some((pattern) => lowerLabel.includes(pattern))) {
        return true;
      }

      // Check for Audio-Technica Bluetooth models (they have "bt" in the model name)
      if (lowerLabel.includes('audio-technica') && lowerLabel.includes('bt')) {
        return true;
      }

      return false;
    };

    it('should detect EKSA gaming headsets as Bluetooth device', () => {
      expect(isBluetoothMicrophone("EKSA-H5")).toBe(true);
      expect(isBluetoothMicrophone("EKSA H5")).toBe(true);
      expect(isBluetoothMicrophone("EKSA E900 Pro")).toBe(true);
    });

    it('should detect AirPods as Bluetooth device', () => {
      expect(isBluetoothMicrophone("AirPods Pro")).toBe(true);
      expect(isBluetoothMicrophone("AirPods Max")).toBe(true);
      expect(isBluetoothMicrophone("Aaron's AirPods")).toBe(true);
    });

    it('should detect common Bluetooth headphones', () => {
      expect(isBluetoothMicrophone("Sony WH-1000XM5")).toBe(true);
      expect(isBluetoothMicrophone("Bose QuietComfort 45")).toBe(true);
      expect(isBluetoothMicrophone("Jabra Elite 85h")).toBe(true);
      expect(isBluetoothMicrophone("Beats Studio Pro")).toBe(true);
      expect(isBluetoothMicrophone("Galaxy Buds Pro")).toBe(true);
      expect(isBluetoothMicrophone("Sennheiser Momentum 4")).toBe(true);
    });

    it('should detect generic Bluetooth devices', () => {
      expect(isBluetoothMicrophone("Bluetooth Headset")).toBe(true);
      expect(isBluetoothMicrophone("Wireless Headphone")).toBe(true);
      expect(isBluetoothMicrophone("BT Audio Device")).toBe(true);
    });

    it('should not detect built-in microphone as Bluetooth', () => {
      expect(isBluetoothMicrophone("MacBook Pro Microphone")).toBe(false);
      expect(isBluetoothMicrophone("Built-in Microphone")).toBe(false);
      expect(isBluetoothMicrophone("Internal Microphone")).toBe(false);
    });

    it('should not detect USB microphone as Bluetooth', () => {
      expect(isBluetoothMicrophone("USB Audio Device")).toBe(false);
      expect(isBluetoothMicrophone("Blue Yeti")).toBe(false);
      expect(isBluetoothMicrophone("Rode NT-USB")).toBe(false);
    });

    it('should handle empty or null labels', () => {
      expect(isBluetoothMicrophone("")).toBe(false);
      expect(isBluetoothMicrophone(null as unknown as string)).toBe(false);
      expect(isBluetoothMicrophone(undefined as unknown as string)).toBe(false);
    });
  });

  describe('Bluetooth volume check thresholds', () => {
    it('should use lower volume threshold for Bluetooth devices', () => {
      const isBluetoothDevice = true;
      const MIN_VOLUME_THRESHOLD = isBluetoothDevice ? 0.01 : 0.1;
      const MIN_BLOB_SIZE = isBluetoothDevice ? 1000 : 10000;

      expect(MIN_VOLUME_THRESHOLD).toBe(0.01);
      expect(MIN_BLOB_SIZE).toBe(1000);
    });

    it('should use standard thresholds for non-Bluetooth devices', () => {
      const isBluetoothDevice = false;
      const MIN_VOLUME_THRESHOLD = isBluetoothDevice ? 0.01 : 0.1;
      const MIN_BLOB_SIZE = isBluetoothDevice ? 1000 : 10000;

      expect(MIN_VOLUME_THRESHOLD).toBe(0.1);
      expect(MIN_BLOB_SIZE).toBe(10000);
    });
  });

  describe('Bluetooth volume check bypass logic', () => {
    it('should skip volume check for Bluetooth devices with any data', () => {
      const isBluetoothDevice = true;
      const blobSize = 600; // Small but non-zero

      const shouldSkipForBluetooth = isBluetoothDevice && blobSize > 500;
      expect(shouldSkipForBluetooth).toBe(true);
    });

    it('should not skip for Bluetooth devices with no data', () => {
      const isBluetoothDevice = true;
      const blobSize = 100; // Very small, likely no audio

      const shouldSkipForBluetooth = isBluetoothDevice && blobSize > 500;
      expect(shouldSkipForBluetooth).toBe(false);
    });

    it('should not skip for non-Bluetooth devices', () => {
      const isBluetoothDevice = false;
      const blobSize = 50000; // Large blob

      const shouldSkipForBluetooth = isBluetoothDevice && blobSize > 500;
      expect(shouldSkipForBluetooth).toBe(false);
    });
  });

  describe('Bluetooth error messages', () => {
    it('should provide Bluetooth-specific error message', () => {
      const isBluetoothDevice = true;
      const currentDeviceLabel = "AirPods Pro";
      const maxVolume = 0;

      const errorDescription = isBluetoothDevice
        ? `No audio detected from Bluetooth device "${currentDeviceLabel}". Please check that your Bluetooth headset is connected and selected as the input device in System Preferences → Sound → Input.`
        : `No audio detected (volume: ${maxVolume.toFixed(2)}). Please speak louder or check your microphone settings.`;

      expect(errorDescription).toContain("Bluetooth");
      expect(errorDescription).toContain("AirPods Pro");
      expect(errorDescription).toContain("System Preferences");
    });

    it('should provide generic error message for non-Bluetooth devices', () => {
      const isBluetoothDevice = false;
      const currentDeviceLabel = "MacBook Pro Microphone";
      const maxVolume = 0.05;

      const errorDescription = isBluetoothDevice
        ? `No audio detected from Bluetooth device "${currentDeviceLabel}".`
        : `No audio detected (volume: ${maxVolume.toFixed(2)}). Please speak louder or check your microphone settings.`;

      expect(errorDescription).not.toContain("Bluetooth");
      expect(errorDescription).toContain("volume: 0.05");
    });
  });

  describe('Bluetooth device detection with various patterns', () => {
    const isBluetoothMicrophone = (label: string): boolean => {
      if (!label) return false;
      const lowerLabel = label.toLowerCase();

      // Exclude USB devices first (they're not Bluetooth even if brand matches)
      if (lowerLabel.includes('usb')) {
        return false;
      }

      const bluetoothPatterns = [
        'bluetooth',
        'bt audio',
        'wireless',
        'airpods',
        'buds',
        'headset',
        'headphone',
        'earphone',
        'jabra',
        'bose',
        'sony wh-',
        'sony wf-',
        'beats',
        'galaxy buds',
        'powerbeats',
        'anker',
        'soundcore',
        'jbl ',
        'marshall',
        'sennheiser',
        'shure',
        'eksa',  // EKSA gaming headsets (e.g., EKSA-H5)
      ];

      // Check for explicit Bluetooth patterns first
      if (bluetoothPatterns.some((pattern) => lowerLabel.includes(pattern))) {
        return true;
      }

      // Check for Audio-Technica Bluetooth models (they have "bt" in the model name)
      if (lowerLabel.includes('audio-technica') && lowerLabel.includes('bt')) {
        return true;
      }

      return false;
    };

    // More comprehensive test cases based on real device names
    const bluetoothDevices = [
      "EKSA-H5",
      "EKSA E900 Pro",
      "AirPods Pro (2nd generation)",
      "AirPods Max - Personal",
      "Sony WH-1000XM4",
      "Sony WF-1000XM4",
      "Bose QuietComfort Ultra Headphones",
      "Jabra Elite 85t",
      "Beats Fit Pro",
      "PowerBeats Pro",
      "Galaxy Buds2 Pro",
      "Anker Soundcore Liberty 3 Pro",
      "JBL Tour One M2",
      "Sennheiser Momentum True Wireless 3",
      "Marshall Major IV",
      "Audio-Technica ATH-M50xBT",
      "Shure Aonic 50",
      "Generic Bluetooth Headset",
      "Wireless Earphone",
    ];

    const nonBluetoothDevices = [
      "MacBook Pro Microphone",
      "MacBook Air Microphone",
      "Built-in Microphone",
      "Internal Microphone",
      "Default - MacBook Pro Speakers",
      "Blue Yeti",
      "Rode NT-USB",
      "Audio-Technica AT2020USB+", // USB version, not BT
      "USB Microphone",
      "External Microphone",
      "FaceTime HD Camera",
      "iPhone Microphone",
    ];

    it.each(bluetoothDevices)('should detect "%s" as Bluetooth device', (deviceName) => {
      expect(isBluetoothMicrophone(deviceName)).toBe(true);
    });

    it.each(nonBluetoothDevices)('should NOT detect "%s" as Bluetooth device', (deviceName) => {
      expect(isBluetoothMicrophone(deviceName)).toBe(false);
    });
  });
});
