import { useState, useCallback, useEffect } from "react";
import { type MathQuestion, type MathGameState } from "../../types";

export function useMath() {
  const [gameState, setGameState] = useState<MathGameState>({
    currentQuestion: null,
    score: 0,
    timeLeft: 60,
    difficulty: "medium",
    isPlaying: false,
    isPaused: false,
  });

  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState<"correct" | "wrong" | null>(
    null
  );

  // 生成随机数字
  const generateNumber = useCallback((min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }, []);

  // 根据难度生成题目（只包含加减法）
  const generateQuestion = useCallback((): MathQuestion => {
    const difficulty = gameState.difficulty;
    const operations: ("+" | "-")[] = ["+", "-"];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    let num1: number, num2: number, answer: number, question: string;

    switch (difficulty) {
      case "easy": // 10以内加减法
        if (operation === "+") {
          num1 = generateNumber(1, 9);
          num2 = generateNumber(1, 10 - num1); // 确保和不超过10
          answer = num1 + num2;
        } else {
          num1 = generateNumber(1, 10);
          num2 = generateNumber(1, num1); // 确保不出现负数
          answer = num1 - num2;
        }
        break;

      case "medium": // 20以内加减法
        if (operation === "+") {
          num1 = generateNumber(1, 19);
          num2 = generateNumber(1, 20 - num1); // 确保和不超过20
          answer = num1 + num2;
        } else {
          num1 = generateNumber(1, 20);
          num2 = generateNumber(1, num1); // 确保不出现负数
          answer = num1 - num2;
        }
        break;

      case "hard": // 100以内加减法
        if (operation === "+") {
          num1 = generateNumber(1, 99);
          num2 = generateNumber(1, 100 - num1); // 确保和不超过100
          answer = num1 + num2;
        } else {
          num1 = generateNumber(1, 100);
          num2 = generateNumber(1, num1); // 确保不出现负数
          answer = num1 - num2;
        }
        break;
    }

    question = `${num1} ${operation} ${num2}`;

    return {
      question,
      answer,
      operation,
    };
  }, [gameState.difficulty, generateNumber]);

  // 生成新题目
  const generateNewQuestion = useCallback(() => {
    const newQuestion = generateQuestion();
    setGameState((prev) => ({
      ...prev,
      currentQuestion: newQuestion,
    }));
    setUserAnswer("");
    setShowResult(null);
  }, [generateQuestion]);

  // 提交答案
  const submitAnswer = useCallback(() => {
    if (!gameState.currentQuestion || !userAnswer.trim()) return;

    const userNum = parseInt(userAnswer.trim(), 10);
    const isCorrect = userNum === gameState.currentQuestion.answer;

    setAnsweredQuestions((prev) => prev + 1);

    if (isCorrect) {
      // 正确答案
      setCorrectAnswers((prev) => prev + 1);
      setStreak((prev) => prev + 1);

      // 计算得分
      const basePoints =
        gameState.difficulty === "easy"
          ? 10
          : gameState.difficulty === "medium"
          ? 15
          : 20;
      const streakBonus = Math.floor(streak / 5) * 5;
      const timeBonus = gameState.timeLeft > 30 ? 5 : 0;

      setGameState((prev) => ({
        ...prev,
        score: prev.score + basePoints + streakBonus + timeBonus,
      }));

      setShowResult("correct");
    } else {
      // 错误答案
      setStreak(0);
      setShowResult("wrong");
    }

    // 1秒后生成新题目
    setTimeout(() => {
      generateNewQuestion();
    }, 1000);
  }, [
    gameState.currentQuestion,
    gameState.difficulty,
    gameState.timeLeft,
    userAnswer,
    streak,
    generateNewQuestion,
  ]);

  // 跳过题目
  const skipQuestion = useCallback(() => {
    setStreak(0);
    generateNewQuestion();
  }, [generateNewQuestion]);

  // 开始游戏
  const startGame = useCallback(() => {
    const timeLimit =
      gameState.difficulty === "easy"
        ? 90
        : gameState.difficulty === "medium"
        ? 60
        : 45;

    setGameState((prev) => ({
      ...prev,
      score: 0,
      timeLeft: timeLimit,
      isPlaying: true,
      isPaused: false,
    }));

    setStreak(0);
    setAnsweredQuestions(0);
    setCorrectAnswers(0);
    setUserAnswer("");
    setShowResult(null);

    generateNewQuestion();
  }, [gameState.difficulty, generateNewQuestion]);

  // 暂停/继续游戏
  const togglePause = useCallback(() => {
    if (!gameState.isPlaying) return;

    setGameState((prev) => ({
      ...prev,
      isPaused: !prev.isPaused,
    }));
  }, [gameState.isPlaying]);

  // 结束游戏
  const endGame = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      isPlaying: false,
      isPaused: false,
    }));

    // 更新最高分
    if (gameState.score > bestScore) {
      setBestScore(gameState.score);
      localStorage.setItem("math-best-score", gameState.score.toString());
    }
  }, [gameState.score, bestScore]);

  // 设置难度
  const setDifficulty = useCallback(
    (difficulty: "easy" | "medium" | "hard") => {
      setGameState((prev) => ({ ...prev, difficulty }));
    },
    []
  );

  // 处理输入
  const handleInputChange = useCallback((value: string) => {
    // 只允许数字和负号
    if (/^-?\d*$/.test(value)) {
      setUserAnswer(value);
    }
  }, []);

  // 处理回车键提交
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Enter" && gameState.isPlaying && !gameState.isPaused) {
        submitAnswer();
      }
    },
    [gameState.isPlaying, gameState.isPaused, submitAnswer]
  );

  // 时间倒计时
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (gameState.isPlaying && !gameState.isPaused && gameState.timeLeft > 0) {
      interval = setInterval(() => {
        setGameState((prev) => {
          if (prev.timeLeft <= 1) {
            endGame();
            return { ...prev, timeLeft: 0 };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [gameState.isPlaying, gameState.isPaused, gameState.timeLeft, endGame]);

  // 绑定键盘事件
  useEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [handleKeyPress]);

  // 初始化最高分
  useEffect(() => {
    const saved = localStorage.getItem("math-best-score");
    if (saved) {
      setBestScore(parseInt(saved, 10));
    }
  }, []);

  // 计算准确率
  const accuracy =
    answeredQuestions > 0
      ? Math.round((correctAnswers / answeredQuestions) * 100)
      : 0;

  // 格式化时间
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }, []);

  return {
    gameState,
    streak,
    bestScore,
    answeredQuestions,
    correctAnswers,
    accuracy,
    userAnswer,
    showResult,
    submitAnswer,
    skipQuestion,
    startGame,
    togglePause,
    endGame,
    setDifficulty,
    handleInputChange,
    formatTime,
  };
}
