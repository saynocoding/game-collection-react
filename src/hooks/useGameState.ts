import { useState, useCallback } from "react";
import { type GameStats } from "../types";

interface GameState<T = any> {
  gameData: T;
  isPlaying: boolean;
  isPaused: boolean;
  gameOver: boolean;
  stats: GameStats;
}

export function useGameState<T>(initialGameData: T) {
  const [gameState, setGameState] = useState<GameState<T>>({
    gameData: initialGameData,
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    stats: {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      bestScore: 0,
      totalPlayTime: 0,
    },
  });

  const updateGameData = useCallback((data: Partial<T>) => {
    setGameState((prev) => ({
      ...prev,
      gameData: { ...prev.gameData, ...data },
    }));
  }, []);

  const setGameData = useCallback((data: T) => {
    setGameState((prev) => ({
      ...prev,
      gameData: data,
    }));
  }, []);

  const startGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      isPlaying: true,
      isPaused: false,
      gameOver: false,
    }));
  }, []);

  const pauseGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      isPaused: !prev.isPaused,
    }));
  }, []);

  const endGame = useCallback((won: boolean = false) => {
    setGameState((prev) => ({
      ...prev,
      isPlaying: false,
      gameOver: true,
      stats: {
        ...prev.stats,
        gamesPlayed: prev.stats.gamesPlayed + 1,
        wins: won ? prev.stats.wins + 1 : prev.stats.wins,
        losses: !won ? prev.stats.losses + 1 : prev.stats.losses,
      },
    }));
  }, []);

  const resetGame = useCallback(
    (newGameData?: T) => {
      setGameState((prev) => ({
        ...prev,
        gameData: newGameData || initialGameData,
        isPlaying: false,
        isPaused: false,
        gameOver: false,
      }));
    },
    [initialGameData]
  );

  const updateStats = useCallback((updates: Partial<GameStats>) => {
    setGameState((prev) => ({
      ...prev,
      stats: { ...prev.stats, ...updates },
    }));
  }, []);

  return {
    ...gameState,
    updateGameData,
    setGameData,
    startGame,
    pauseGame,
    endGame,
    resetGame,
    updateStats,
  };
}
