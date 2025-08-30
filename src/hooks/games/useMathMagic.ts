import { useState, useCallback, useEffect } from "react";
import { type MathMagicState } from "../../types";

interface MathMagicQuestion {
  question: string;
  answer: number;
  explanation: string;
  hint?: string;
  type: "learn" | "practice" | "challenge";
}

export function useMathMagic() {
  const [gameState, setGameState] = useState<MathMagicState>({
    level: 1,
    stars: 0,
    experience: 0,
    mode: "learn",
  });

  const [currentQuestion, setCurrentQuestion] =
    useState<MathMagicQuestion | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState<"correct" | "wrong" | null>(
    null
  );
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(
    new Set()
  );

  // 数学魔法题目库
  const generateQuestion = useCallback(
    (
      level: number,
      mode: "learn" | "practice" | "challenge"
    ): MathMagicQuestion => {
      const questions: Record<number, MathMagicQuestion[]> = {
        1: [
          {
            question: "一个数加上它自己等于多少？",
            answer: 2,
            explanation:
              "任何数加上它自己等于这个数的2倍。例如：5 + 5 = 10 = 5 × 2",
            hint: "想想乘法的概念",
            type: mode,
          },
          {
            question: "9 × 9 = ?",
            answer: 81,
            explanation: "9 × 9 = 81，这是九九乘法表中的经典题目",
            hint: "九九八十一",
            type: mode,
          },
          {
            question: "100 - 1 = ?",
            answer: 99,
            explanation: "100 - 1 = 99，从整百数减去1的规律",
            type: mode,
          },
        ],
        2: [
          {
            question:
              "一个两位数，十位数字是个位数字的2倍，两数字之和为9，这个数是？",
            answer: 63,
            explanation:
              "设个位数字为x，十位数字为2x。x + 2x = 9，所以x = 3，这个数是63",
            hint: "设个位数字为x",
            type: mode,
          },
          {
            question: "12 × 12 = ?",
            answer: 144,
            explanation:
              "12 × 12 = 144，可以用(10+2)² = 100 + 40 + 4 = 144来计算",
            hint: "试试用完全平方公式",
            type: mode,
          },
        ],
        3: [
          {
            question: "一个数的平方等于169，这个数是？",
            answer: 13,
            explanation: "13² = 169，或者(-13)² = 169，但通常取正数",
            hint: "想想哪个数的平方是169",
            type: mode,
          },
          {
            question: "斐波那契数列的第7个数是？(1,1,2,3,5,8,...)",
            answer: 13,
            explanation: "斐波那契数列：1,1,2,3,5,8,13,...每个数是前两个数的和",
            hint: "每个数等于前两个数的和",
            type: mode,
          },
        ],
      };

      const levelQuestions = questions[level] || questions[1];
      return levelQuestions[Math.floor(Math.random() * levelQuestions.length)];
    },
    []
  );

  // 生成新题目
  const generateNewQuestion = useCallback(() => {
    const question = generateQuestion(gameState.level, gameState.mode);
    setCurrentQuestion(question);
    setUserAnswer("");
    setShowResult(null);
    setShowExplanation(false);
    setShowHint(false);
  }, [gameState.level, gameState.mode, generateQuestion]);

  // 提交答案
  const submitAnswer = useCallback(() => {
    if (!currentQuestion || !userAnswer.trim()) return;

    const userNum = parseInt(userAnswer.trim(), 10);
    const isCorrect = userNum === currentQuestion.answer;

    setShowResult(isCorrect ? "correct" : "wrong");

    if (isCorrect) {
      // 正确答案
      setStreak((prev) => {
        const newStreak = prev + 1;
        if (newStreak > bestStreak) {
          setBestStreak(newStreak);
          localStorage.setItem("mathmagic-best-streak", newStreak.toString());
        }
        return newStreak;
      });

      // 增加经验值和星星
      const expGain =
        gameState.mode === "learn"
          ? 10
          : gameState.mode === "practice"
          ? 15
          : 20;
      const starsGain = Math.floor(expGain / 10);

      setGameState((prev) => ({
        ...prev,
        experience: prev.experience + expGain,
        stars: prev.stars + starsGain,
      }));

      // 检查是否升级
      const newLevel = Math.floor((gameState.experience + expGain) / 100) + 1;
      if (newLevel > gameState.level) {
        setGameState((prev) => ({ ...prev, level: newLevel }));
        setCompletedLevels((prev) => new Set([...prev, gameState.level]));
      }
    } else {
      // 错误答案
      setStreak(0);
    }

    // 显示解释
    setTimeout(() => {
      setShowExplanation(true);
    }, 1000);
  }, [
    currentQuestion,
    userAnswer,
    gameState.level,
    gameState.mode,
    gameState.experience,
    bestStreak,
  ]);

  // 使用提示
  const useHint = useCallback(() => {
    if (currentQuestion?.hint) {
      setShowHint(true);
      // 扣除一些经验值
      setGameState((prev) => ({
        ...prev,
        experience: Math.max(0, prev.experience - 5),
      }));
    }
  }, [currentQuestion]);

  // 跳过题目
  const skipQuestion = useCallback(() => {
    setStreak(0);
    generateNewQuestion();
  }, [generateNewQuestion]);

  // 切换模式
  const setMode = useCallback(
    (mode: "learn" | "practice" | "challenge") => {
      setGameState((prev) => ({ ...prev, mode }));
      generateNewQuestion();
    },
    [generateNewQuestion]
  );

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState({
      level: 1,
      stars: 0,
      experience: 0,
      mode: "learn",
    });
    setStreak(0);
    setCompletedLevels(new Set());
    generateNewQuestion();
  }, [generateNewQuestion]);

  // 处理输入
  const handleInputChange = useCallback((value: string) => {
    if (/^-?\d*$/.test(value)) {
      setUserAnswer(value);
    }
  }, []);

  // 获取等级信息
  const getLevelInfo = useCallback((level: number) => {
    const levelInfos = {
      1: { name: "数学学徒", description: "掌握基础运算", color: "#4caf50" },
      2: { name: "数字探索者", description: "理解数字规律", color: "#2196f3" },
      3: { name: "计算大师", description: "掌握高级技巧", color: "#ff9800" },
      4: { name: "数学魔法师", description: "精通数学奥秘", color: "#9c27b0" },
      5: { name: "算术传奇", description: "数学界的传说", color: "#f44336" },
    };

    return levelInfos[level as keyof typeof levelInfos] || levelInfos[1];
  }, []);

  // 获取模式信息
  const getModeInfo = useCallback(
    (mode: "learn" | "practice" | "challenge") => {
      const modeInfos = {
        learn: {
          name: "学习模式",
          description: "循序渐进，打好基础",
          exp: "+10经验",
          color: "#4caf50",
        },
        practice: {
          name: "练习模式",
          description: "巩固技能，熟能生巧",
          exp: "+15经验",
          color: "#2196f3",
        },
        challenge: {
          name: "挑战模式",
          description: "高难度题，挑战极限",
          exp: "+20经验",
          color: "#ff5722",
        },
      };

      return modeInfos[mode];
    },
    []
  );

  // 计算进度百分比
  const getProgress = useCallback(() => {
    const currentLevelExp = (gameState.level - 1) * 100;
    const nextLevelExp = gameState.level * 100;
    const progress =
      ((gameState.experience - currentLevelExp) /
        (nextLevelExp - currentLevelExp)) *
      100;
    return Math.min(100, Math.max(0, progress));
  }, [gameState.level, gameState.experience]);

  // 初始化
  useEffect(() => {
    // 加载最高连击记录
    const savedStreak = localStorage.getItem("mathmagic-best-streak");
    if (savedStreak) {
      setBestStreak(parseInt(savedStreak, 10));
    }

    // 生成第一道题
    generateNewQuestion();
  }, [generateNewQuestion]);

  // 保存游戏状态
  useEffect(() => {
    localStorage.setItem(
      "mathmagic-game-state",
      JSON.stringify({
        level: gameState.level,
        stars: gameState.stars,
        experience: gameState.experience,
        completedLevels: Array.from(completedLevels),
      })
    );
  }, [gameState, completedLevels]);

  // 加载游戏状态
  useEffect(() => {
    const saved = localStorage.getItem("mathmagic-game-state");
    if (saved) {
      try {
        const savedState = JSON.parse(saved);
        setGameState((prev) => ({
          ...prev,
          level: savedState.level || 1,
          stars: savedState.stars || 0,
          experience: savedState.experience || 0,
        }));
        setCompletedLevels(new Set(savedState.completedLevels || []));
      } catch (error) {
        console.warn("Failed to load saved game state:", error);
      }
    }
  }, []);

  return {
    gameState,
    currentQuestion,
    userAnswer,
    showResult,
    showExplanation,
    showHint,
    streak,
    bestStreak,
    completedLevels: Array.from(completedLevels),
    submitAnswer,
    useHint,
    skipQuestion,
    setMode,
    resetGame,
    handleInputChange,
    getLevelInfo,
    getModeInfo,
    getProgress,
    generateNewQuestion,
  };
}
