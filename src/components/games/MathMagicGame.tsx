import { useCallback, useEffect } from "react";
import GameLayout from "../layout/GameLayout";
import NumberKeyboard from "../common/NumberKeyboard";
import { useMathMagic } from "../../hooks/games/useMathMagic";
import { useAudio } from "../../hooks/useAudio";
import { useNotification } from "../../hooks/useNotification";
import "./MathMagicGame.css";

export default function MathMagicGame() {
  const {
    gameState,
    currentQuestion,
    userAnswer,
    showResult,
    showExplanation,
    showHint,
    streak,
    bestStreak,
    completedLevels,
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
  } = useMathMagic();

  const { playClick, playPlace, playWin, playLose } = useAudio();
  const { showNotification } = useNotification();
  // 移除不再需要的inputRef

  // 处理答案提交
  const handleSubmit = useCallback(() => {
    if (!currentQuestion || !userAnswer.trim()) {
      showNotification("请输入答案", "warning");
      return;
    }

    submitAnswer();

    if (showResult === "correct") {
      playPlace();
      showNotification("回答正确！获得经验值", "success");
    } else if (showResult === "wrong") {
      playLose();
      showNotification("答案错误，请查看解释学习", "error");
    }
  }, [
    currentQuestion,
    userAnswer,
    submitAnswer,
    showResult,
    playPlace,
    playLose,
    showNotification,
  ]);

  // 处理提示
  const handleHint = useCallback(() => {
    useHint();
    playClick();
    showNotification("使用提示，扣除5经验值", "info");
  }, [useHint, playClick, showNotification]);

  // 处理跳过
  const handleSkip = useCallback(() => {
    skipQuestion();
    playClick();
    showNotification("已跳过题目", "info");
  }, [skipQuestion, playClick, showNotification]);

  // 处理模式切换
  const handleModeChange = useCallback(
    (mode: "learn" | "practice" | "challenge") => {
      setMode(mode);
      playClick();
      const modeNames = { learn: "学习", practice: "练习", challenge: "挑战" };
      showNotification(`切换到${modeNames[mode]}模式`, "info");
    },
    [setMode, playClick, showNotification]
  );

  // 处理重置游戏
  const handleReset = useCallback(() => {
    resetGame();
    playWin();
    showNotification("游戏已重置", "info");
  }, [resetGame, playWin, showNotification]);

  // 处理键盘输入（保留键盘支持）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        // 数字键
        handleInputChange(userAnswer + e.key);
      } else if (e.key === "Backspace") {
        // 退格键
        handleInputChange(userAnswer.slice(0, -1));
      } else if (e.key === "Enter") {
        // 回车键提交
        handleSubmit();
      } else if (e.key === "Escape") {
        // ESC键清空
        handleInputChange("");
      } else if (e.key === "-" && userAnswer === "") {
        // 负号
        handleInputChange("-");
      } else if (e.key === "." && !userAnswer.includes(".")) {
        // 小数点
        handleInputChange(userAnswer + ".");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [userAnswer, handleInputChange, handleSubmit]);

  // 处理下一题
  const handleNextQuestion = useCallback(() => {
    generateNewQuestion();
    playClick();
  }, [generateNewQuestion, playClick]);

  // 获取等级徽章
  const getLevelBadge = (level: number) => {
    const badges = ["🎓", "🌟", "⚡", "🔮", "👑"];
    return badges[Math.min(level - 1, badges.length - 1)];
  };

  // 获取模式图标
  const getModeIcon = (mode: "learn" | "practice" | "challenge") => {
    const icons = { learn: "📚", practice: "💪", challenge: "🚀" };
    return icons[mode];
  };

  // 当有新题目时的处理
  useEffect(() => {
    if (currentQuestion) {
      // 聚焦到答案显示区域（用于键盘输入）
      document.body.focus();
    }
  }, [currentQuestion]);

  const levelInfo = getLevelInfo(gameState.level);
  const modeInfo = getModeInfo(gameState.mode);
  const progress = getProgress();

  return (
    <GameLayout title="数学魔法" subtitle="探索数学的奇妙世界">
      <div className="mathmagic-game">
        {/* 玩家状态面板 */}
        <div className="player-status">
          <div className="level-info">
            <div
              className="level-badge"
              style={{ backgroundColor: levelInfo.color }}
            >
              <span className="level-icon">
                {getLevelBadge(gameState.level)}
              </span>
              <span className="level-number">Lv.{gameState.level}</span>
            </div>
            <div className="level-details">
              <h3 className="level-title">{levelInfo.name}</h3>
              <p className="level-description">{levelInfo.description}</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-icon">⭐</span>
              <span className="stat-value">{gameState.stars}</span>
              <span className="stat-label">星星</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">🔥</span>
              <span className="stat-value">{streak}</span>
              <span className="stat-label">连击</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">🏆</span>
              <span className="stat-value">{bestStreak}</span>
              <span className="stat-label">最佳</span>
            </div>
          </div>

          <div className="experience-bar">
            <div className="exp-info">
              <span>经验值: {gameState.experience}</span>
              <span>下级: {gameState.level * 100}</span>
            </div>
            <div className="exp-progress">
              <div
                className="exp-fill"
                style={{
                  width: `${progress}%`,
                  backgroundColor: levelInfo.color,
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* 模式选择 */}
        <div className="mode-selection">
          <h3>选择学习模式</h3>
          <div className="mode-buttons">
            {(["learn", "practice", "challenge"] as const).map((mode) => {
              const info = getModeInfo(mode);
              return (
                <button
                  key={mode}
                  className={`mode-btn ${
                    gameState.mode === mode ? "active" : ""
                  }`}
                  onClick={() => handleModeChange(mode)}
                  style={{ borderColor: info.color }}
                >
                  <span className="mode-icon">{getModeIcon(mode)}</span>
                  <span className="mode-name">{info.name}</span>
                  <span className="mode-description">{info.description}</span>
                  <span className="mode-reward">{info.exp}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 题目区域 */}
        {currentQuestion && (
          <div className="question-area">
            <div className="question-header">
              <span className="question-type">
                {getModeIcon(gameState.mode)} {modeInfo.name}
              </span>
              <span className="question-level">
                Lv.{gameState.level} • {levelInfo.name}
              </span>
            </div>

            <div className="question-content">
              <h2 className="question-text">{currentQuestion.question}</h2>

              {showHint && currentQuestion.hint && (
                <div className="hint-display">
                  💡 提示: {currentQuestion.hint}
                </div>
              )}
            </div>

            <div className="answer-section">
              <div className="answer-display">
                <div
                  className={`answer-input ${
                    showResult ? `result-${showResult}` : ""
                  }`}
                >
                  {userAnswer || "输入你的答案..."}
                </div>

                <div className="action-buttons">
                  <button
                    className="action-btn submit-btn"
                    onClick={handleSubmit}
                    disabled={!userAnswer.trim()}
                  >
                    提交答案
                  </button>

                  {currentQuestion.hint && !showHint && (
                    <button
                      className="action-btn hint-btn"
                      onClick={handleHint}
                    >
                      💡 提示
                    </button>
                  )}

                  <button className="action-btn skip-btn" onClick={handleSkip}>
                    跳过题目
                  </button>
                </div>
              </div>

              {/* 自定义数字键盘 */}
              <NumberKeyboard
                onNumberClick={(number) => {
                  handleInputChange(userAnswer + number);
                }}
                onBackspace={() => {
                  handleInputChange(userAnswer.slice(0, -1));
                }}
                onClear={() => {
                  handleInputChange("");
                }}
                onConfirm={handleSubmit}
                showNegative={true}
                showDecimal={true}
                className="mathmagic-keyboard"
              />
            </div>

            {/* 结果显示 */}
            {showResult && (
              <div className={`result-section ${showResult}`}>
                {showResult === "correct" ? (
                  <div className="correct-result">
                    <span className="result-icon">✅</span>
                    <span className="result-text">太棒了！答案正确！</span>
                    {streak > 1 && (
                      <span className="streak-bonus">🔥 连击 {streak}</span>
                    )}
                  </div>
                ) : (
                  <div className="wrong-result">
                    <span className="result-icon">❌</span>
                    <span className="result-text">
                      答案错误，正确答案是: {currentQuestion.answer}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* 解释说明 */}
            {showExplanation && (
              <div className="explanation-section">
                <h4>💡 知识解析</h4>
                <p className="explanation-text">
                  {currentQuestion.explanation}
                </p>
                <button
                  className="next-question-btn"
                  onClick={handleNextQuestion}
                >
                  下一题 →
                </button>
              </div>
            )}
          </div>
        )}

        {/* 成就展示 */}
        {completedLevels.length > 0 && (
          <div className="achievements-section">
            <h3>🏆 已完成关卡</h3>
            <div className="achievements-grid">
              {completedLevels.map((level) => {
                const info = getLevelInfo(level);
                return (
                  <div
                    key={level}
                    className="achievement-item"
                    style={{ borderColor: info.color }}
                  >
                    <span className="achievement-badge">
                      {getLevelBadge(level)}
                    </span>
                    <span className="achievement-name">{info.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 游戏控制 */}
        <div className="game-controls">
          <button className="control-btn reset-btn" onClick={handleReset}>
            🔄 重置游戏
          </button>
        </div>

        {/* 游戏说明 */}
        <div className="game-guide">
          <h3>🎮 游戏说明</h3>
          <div className="guide-content">
            <div className="guide-section">
              <h4>学习模式</h4>
              <ul>
                <li>循序渐进学习数学概念</li>
                <li>每题 +10 经验值</li>
                <li>适合初学者打基础</li>
              </ul>
            </div>
            <div className="guide-section">
              <h4>练习模式</h4>
              <ul>
                <li>巩固已学知识点</li>
                <li>每题 +15 经验值</li>
                <li>提高解题熟练度</li>
              </ul>
            </div>
            <div className="guide-section">
              <h4>挑战模式</h4>
              <ul>
                <li>高难度数学问题</li>
                <li>每题 +20 经验值</li>
                <li>挑战数学极限</li>
              </ul>
            </div>
          </div>
          <div className="tips">
            <p>
              💫 <strong>升级奖励:</strong>{" "}
              每100经验值升一级，解锁新的数学魔法！
            </p>
            <p>
              ⭐ <strong>星星奖励:</strong>{" "}
              每10经验值获得1颗星星，收集更多星星解锁成就！
            </p>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
