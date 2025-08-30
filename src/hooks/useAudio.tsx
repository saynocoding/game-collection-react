import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { type AudioSettings } from "../types";

interface AudioContextType {
  settings: AudioSettings;
  playClick: () => void;
  playSlide: () => void;
  playPlace: () => void;
  playWin: () => void;
  playLose: () => void;
  playNewGame: () => void;
  playGameStart: () => void;
  toggleSound: () => boolean;
  setMasterVolume: (volume: number) => void;
  isSoundEnabled: () => boolean;
  getMasterVolume: () => number;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AudioSettings>({
    soundEnabled: true,
    masterVolume: 0.7,
  });

  

  const playSound = useCallback(
    (soundType: string) => {
      if (!settings.soundEnabled) return;

      try {
        // 使用简单的音频反馈，不依赖外部文件
        const audioContext = new (window.AudioContext ||
          (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // 不同音效使用不同频率
        const frequencies: Record<string, number> = {
          click: 800,
          slide: 600,
          place: 500,
          win: 1000,
          lose: 300,
          newGame: 700,
          gameStart: 900,
        };

        oscillator.frequency.setValueAtTime(
          frequencies[soundType] || 600,
          audioContext.currentTime
        );
        gainNode.gain.setValueAtTime(
          settings.masterVolume * 0.1,
          audioContext.currentTime
        );
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          audioContext.currentTime + 0.1
        );

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
      } catch (error) {
        // 静默处理音频错误
        console.warn("Audio playback failed:", error);
      }
    },
    [settings.soundEnabled, settings.masterVolume]
  );

  const playClick = useCallback(() => playSound("click"), [playSound]);
  const playSlide = useCallback(() => playSound("slide"), [playSound]);
  const playPlace = useCallback(() => playSound("place"), [playSound]);
  const playWin = useCallback(() => playSound("win"), [playSound]);
  const playLose = useCallback(() => playSound("lose"), [playSound]);
  const playNewGame = useCallback(() => playSound("newGame"), [playSound]);
  const playGameStart = useCallback(() => playSound("gameStart"), [playSound]);

  const toggleSound = useCallback(() => {
    const newSoundEnabled = !settings.soundEnabled;
    setSettings((prev) => ({
      ...prev,
      soundEnabled: newSoundEnabled,
    }));
    return newSoundEnabled;
  }, [settings.soundEnabled]);

  const setMasterVolume = useCallback((volume: number) => {
    const normalizedVolume = Math.max(0, Math.min(1, volume));
    setSettings((prev) => ({
      ...prev,
      masterVolume: normalizedVolume,
    }));
  }, []);

  const isSoundEnabled = useCallback(
    () => settings.soundEnabled,
    [settings.soundEnabled]
  );
  const getMasterVolume = useCallback(
    () => settings.masterVolume,
    [settings.masterVolume]
  );

  const value: AudioContextType = {
    settings,
    playClick,
    playSlide,
    playPlace,
    playWin,
    playLose,
    playNewGame,
    playGameStart,
    toggleSound,
    setMasterVolume,
    isSoundEnabled,
    getMasterVolume,
  };

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
}
