import { useState, useCallback, useEffect } from "react";
import { type Idiom, type IdiomGameState } from "../../types";
import { IDIOM_DATABASE, IDIOM_INDEX } from "../../data/idioms";
import { useGameState } from "../useGameState";
import { useAudio } from "../useAudio.tsx";

export function useIdiom() {
  const { playSlide, playLose, playNewGame } = useAudio();
  const [bestScore, setBestScore] = useState(0);
  const [usedIdioms, setUsedIdioms] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(180); // 3分钟
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const initialGameData: IdiomGameState = {
    currentIdiom: null,
    options: [],
    score: 0,
    streak: 0,
    difficulty: "medium",
  };

  const gameState = useGameState(initialGameData);

  // 获取成语的最后一个字
  const getLastChar = useCallback((idiom: string): string => {
    return idiom.charAt(idiom.length - 1);
  }, []);

  // 查找以指定字开头的成语
  const findIdiomsStartingWith = useCallback((char: string): Idiom[] => {
    return IDIOM_INDEX[char] || [];
  }, []);

  // 生成选项
  const generateOptions = useCallback(
    (targetChar: string): Idiom[] => {
      const correctOptions = findIdiomsStartingWith(targetChar);

      // 如果没有正确选项，随机选择一些成语
      if (correctOptions.length === 0) {
        const randomIdioms = IDIOM_DATABASE.filter(
          (idiom) => !usedIdioms.includes(idiom.text)
        ).slice(0, 4);
        return randomIdioms;
      }

      // 选择一个正确答案
      const correctAnswer =
        correctOptions[Math.floor(Math.random() * correctOptions.length)];

      // 生成错误选项
      const wrongOptions = IDIOM_DATABASE.filter(
        (idiom) =>
          !idiom.text.startsWith(targetChar) &&
          !usedIdioms.includes(idiom.text) &&
          idiom.text !== correctAnswer.text
      )
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      // 合并并打乱顺序
      const allOptions = [correctAnswer, ...wrongOptions].sort(
        () => Math.random() - 0.5
      );

      return allOptions;
    },
    [findIdiomsStartingWith, usedIdioms]
  );

  // 选择成语
  const selectIdiom = useCallback(
    (selectedIdiom: Idiom): boolean => {
      if (!gameState.gameData.currentIdiom) return false;

      const targetChar = getLastChar(gameState.gameData.currentIdiom.text);
      const isCorrect = selectedIdiom.text.startsWith(targetChar);

      if (isCorrect) {
        // 正确答案
        const points =
          gameState.gameData.difficulty === "easy"
            ? 10
            : gameState.gameData.difficulty === "medium"
            ? 15
            : 20;
        const streakBonus = Math.floor(gameState.gameData.streak / 5) * 5;

        setUsedIdioms((prev) => [...prev, selectedIdiom.text]);

        gameState.updateGameData({
          currentIdiom: selectedIdiom,
          score: gameState.gameData.score + points + streakBonus,
          streak: gameState.gameData.streak + 1,
          options: generateOptions(getLastChar(selectedIdiom.text)),
        });

        playSlide();

        // 清除提示
        setHint(null);

        return true;
      } else {
        // 错误答案
        gameState.updateGameData({
          streak: 0,
        });
        playLose();
        return false;
      }
    },
    [gameState, getLastChar, generateOptions, playSlide, playLose]
  );

  // 给出提示
  const giveHint = useCallback(() => {
    if (!gameState.gameData.currentIdiom) return;

    const targetChar = getLastChar(gameState.gameData.currentIdiom.text);
    const correctOptions = findIdiomsStartingWith(targetChar);

    if (correctOptions.length > 0) {
      const hintIdiom = correctOptions[0];
      setHint(`提示：正确答案以"${targetChar}"开头，例如"${hintIdiom.text}"`);

      // 扣除分数
      gameState.updateGameData({
        score: Math.max(0, gameState.gameData.score - 5),
      });
    }
  }, [gameState, getLastChar, findIdiomsStartingWith]);

  // 跳过当前题目
  const skipCurrent = useCallback(() => {
    if (!gameState.gameData.currentIdiom) return;

    // 随机选择一个新成语
    const availableIdioms = IDIOM_DATABASE.filter(
      (idiom) => !usedIdioms.includes(idiom.text)
    );

    if (availableIdioms.length > 0) {
      const newIdiom =
        availableIdioms[Math.floor(Math.random() * availableIdioms.length)];

      setUsedIdioms((prev) => [...prev, newIdiom.text]);

      gameState.updateGameData({
        currentIdiom: newIdiom,
        score: Math.max(0, gameState.gameData.score - 10),
        streak: 0,
        options: generateOptions(getLastChar(newIdiom.text)),
      });

      setHint(null);
    }
  }, [gameState, usedIdioms, generateOptions, getLastChar]);

  // 开始游戏
  const startGame = useCallback(() => {
    playNewGame();

    // 随机选择一个起始成语
    const startIdiom =
      IDIOM_DATABASE[Math.floor(Math.random() * IDIOM_DATABASE.length)];

    setUsedIdioms([startIdiom.text]);
    setTimeLeft(180);
    setIsPlaying(true);
    setIsPaused(false);
    setGameOver(false);
    setHint(null);

    gameState.updateGameData({
      currentIdiom: startIdiom,
      score: 0,
      streak: 0,
      options: generateOptions(getLastChar(startIdiom.text)),
    });
  }, [gameState, generateOptions, getLastChar, playNewGame]);

  // 暂停/继续游戏
  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  // 设置难度
  const setDifficulty = useCallback(
    (difficulty: "easy" | "medium" | "hard") => {
      gameState.updateGameData({ difficulty });
    },
    [gameState]
  );

  // 时间倒计时
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isPlaying && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPlaying(false);
            setGameOver(true);

            // 更新最高分
            if (gameState.gameData.score > bestScore) {
              setBestScore(gameState.gameData.score);
              localStorage.setItem(
                "idiom-best-score",
                gameState.gameData.score.toString()
              );
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying, isPaused, timeLeft, gameState.gameData.score, bestScore]);

  // 初始化最高分
  useEffect(() => {
    const saved = localStorage.getItem("idiom-best-score");
    if (saved) {
      setBestScore(parseInt(saved, 10));
    }
  }, []);

  return {
    gameState,
    usedIdioms,
    timeLeft,
    isPlaying,
    isPaused,
    gameOver,
    bestScore,
    hint,
    selectIdiom,
    giveHint,
    skipCurrent,
    startGame,
    togglePause,
    setDifficulty,
    getLastChar,
  };
}
