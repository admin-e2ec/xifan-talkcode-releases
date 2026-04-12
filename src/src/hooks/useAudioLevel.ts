import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * 实时音量监测 Hook
 *
 * @returns 音量级别 (0-100) 和控制函数
 */
export function useAudioLevel() {
  const [audioLevel, setAudioLevel] = useState(0);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  /**
   * 开始监测音量
   * @param stream MediaStream 对象
   */
  const startMonitoring = useCallback((stream: MediaStream) => {
    try {
      // 创建 AudioContext
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();

      analyser.fftSize = 2048;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // 开始监测
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const checkVolume = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getByteTimeDomainData(dataArray);

        // 计算 RMS (均方根)
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          const normalized = (dataArray[i] - 128) / 128;
          sum += normalized * normalized;
        }
        const rms = Math.sqrt(sum / bufferLength);

        // 转换为 0-100 范围
        const volume = Math.max(0, Math.min(100, rms * 100));

        setAudioLevel(volume);
        animationFrameRef.current = requestAnimationFrame(checkVolume);
      };

      setIsMonitoring(true);
      checkVolume();
    } catch (error) {
      console.error('启动音量监测失败:', error);
    }
  }, []);

  /**
   * 停止监测音量
   */
  const stopMonitoring = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setIsMonitoring(false);
    setAudioLevel(0);
  }, []);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, [stopMonitoring]);

  return {
    audioLevel,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
  };
}
