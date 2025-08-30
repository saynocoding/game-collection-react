import { useCallback, useEffect } from "react";
import GameLayout from "../layout/GameLayout";
import NumberKeyboard from "../common/NumberKeyboard";
import { useMath } from "../../hooks/games/useMath";
import { useAudio } from "../../hooks/useAudio";
import { useNotification } from "../../hooks/useNotification";
import "./MathGame.css";

export default function MathGame() {
  const {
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
    setDifficulty,
    handleInputChange,
    formatTime,
  } = useMath();

  const { playClick, playPlace, playWin, playLose } = useAudio();
  const { showNotification } = useNotification();
  // 移除不再需要的inputRef

  // 处理答案提交
  const handleSubmit = useCallback(() => {
    if (!gameState.currentQuestion || !userAnswer.trim()) {
      showNotification("请输入答案", "warning");
      return;
    }

    submitAnswer();

    if (showResult === "correct") {
      playPlace();
      showNotification("回答正确！", "success");
    } else if (showResult === "wrong") {
      playLose();
      showNotification(
        `错误！正确答案是 ${gameState.currentQuestion?.answer}`,
        "error"
      );
    }
  }, [
    gameState.currentQuestion,
    userAnswer,
    submitAnswer,
    showResult,
    playPlace,
    playLose,
    showNotification,
  ]);

  // 处理跳过
  const handleSkip = useCallback(() => {
    skipQuestion();
    playClick();
    showNotification("已跳过题目", "info");
  }, [skipQuestion, playClick, showNotification]);

  // 处理开始游戏
  const handleStartGame = useCallback(() => {
    startGame();
    playWin();
  }, [startGame, playWin]);

  // 处理暂停
  const handleTogglePause = useCallback(() => {
    togglePause();
    playClick();
  }, [togglePause, playClick]);

  // 处理难度变更
  const handleDifficultyChange = useCallback(
    (difficulty: "easy" | "medium" | "hard") => {
      setDifficulty(difficulty);
      playClick();
    },
    [setDifficulty, playClick]
  );

  // 处理键盘输入（保留键盘支持）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState.isPlaying || gameState.isPaused) return;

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
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    gameState.isPlaying,
    gameState.isPaused,
    userAnswer,
    handleInputChange,
    handleSubmit,
  ]);

  // 获取运算符显示
  const getOperationDisplay = (operation: "+" | "-") => {
    const displays = {
      "+": "加法",
      "-": "减法",
    };
    return displays[operation];
  };

  const getDifficultyLabel = (diff: "easy" | "medium" | "hard") => {
    const labels = {
      easy: "10以内",
      medium: "20以内",
      hard: "100以内",
    };
    return labels[diff];
  };

  const getDifficultyInfo = (diff: "easy" | "medium" | "hard") => {
    const info = {
      easy: { time: "90秒", range: "10以内加减法", points: "10分" },
      medium: { time: "60秒", range: "20以内加减法", points: "15分" },
      hard: { time: "45秒", range: "100以内加减法", points: "20分" },
    };
    return info[diff];
  };

  // 游戏开始后的处理
  useEffect(() => {
    if (gameState.isPlaying && !gameState.isPaused) {
      // 游戏开始时聚焦到答案显示区域（用于键盘输入）
      document.body.focus();
    }
  }, [gameState.isPlaying, gameState.isPaused, gameState.currentQuestion]);

  return (
    <GameLayout title="口算挑战" subtitle="计算能力训练游戏">
      <div className="math-game">
        {/* 游戏头部信息 */}
        <div className="game-header">
          <div className="game-stats">
            <div className="stat-item">
              <span className="stat-label">得分</span>
              <span className="stat-value">{gameState.score}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">最高分</span>
              <span className="stat-value">{bestScore}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">连击</span>
              <span className="stat-value">{streak}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">时间</span>
              <span
                className={`stat-value ${
                  gameState.timeLeft <= 10 ? "warning" : ""
                }`}
              >
                {formatTime(gameState.timeLeft)}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">准确率</span>
              <span className="stat-value">{accuracy}%</span>
            </div>
          </div>

          <div className="game-controls">
            <select
              className="difficulty-selector"
              value={gameState.difficulty}
              onChange={(e) =>
                handleDifficultyChange(
                  e.target.value as "easy" | "medium" | "hard"
                )
              }
              disabled={gameState.isPlaying}
            >
              <option value="easy">{getDifficultyLabel("easy")}</option>
              <option value="medium">{getDifficultyLabel("medium")}</option>
              <option value="hard">{getDifficultyLabel("hard")}</option>
            </select>

            {!gameState.isPlaying ? (
              <button
                className="control-btn start-btn"
                onClick={handleStartGame}
              >
                开始挑战
              </button>
            ) : (
              <button
                className="control-btn pause-btn"
                onClick={handleTogglePause}
              >
                {gameState.isPaused ? "继续" : "暂停"}
              </button>
            )}
          </div>
        </div>

        {/* 当前题目显示 */}
        {gameState.currentQuestion && (
          <div className="question-section">
            <div className="question-display">
              <div className="question-text">
                {gameState.currentQuestion.question} = ?
              </div>

              <div className="question-meta">
                <span className="operation-type">
                  {getOperationDisplay(gameState.currentQuestion.operation)}
                </span>
                <span className="question-number">
                  第 {answeredQuestions + 1} 题
                </span>
              </div>
            </div>

            {/* 答案输入区 */}
            <div className="answer-section">
              <div className="answer-display">
                <div
                  className={`answer-input ${
                    showResult ? `result-${showResult}` : ""
                  }`}
                >
                  {userAnswer || "输入答案..."}
                </div>

                <div className="answer-actions">
                  <button
                    className="action-btn submit-btn"
                    onClick={handleSubmit}
                    disabled={
                      gameState.isPaused ||
                      !gameState.isPlaying ||
                      !userAnswer.trim()
                    }
                  >
                    提交答案
                  </button>

                  <button
                    className="action-btn skip-btn"
                    onClick={handleSkip}
                    disabled={gameState.isPaused || !gameState.isPlaying}
                  >
                    跳过题目
                  </button>
                </div>
              </div>

              {/* 自定义数字键盘 */}
              <NumberKeyboard
                onNumberClick={(number) => {
                  if (!gameState.isPaused && gameState.isPlaying) {
                    handleInputChange(userAnswer + number);
                  }
                }}
                onBackspace={() => {
                  if (!gameState.isPaused && gameState.isPlaying) {
                    handleInputChange(userAnswer.slice(0, -1));
                  }
                }}
                onClear={() => {
                  if (!gameState.isPaused && gameState.isPlaying) {
                    handleInputChange("");
                  }
                }}
                onConfirm={handleSubmit}
                showNegative={true}
                disabled={gameState.isPaused || !gameState.isPlaying}
                className="math-keyboard"
              />
            </div>

            {/* 结果显示 */}
            {showResult && (
              <div className={`result-display ${showResult}`}>
                {showResult === "correct" ? (
                  <div className="correct-result">
                    <span className="result-icon">✅</span>
                    <span className="result-text">回答正确！</span>
                    {streak > 1 && (
                      <span className="streak-text">连击 {streak}</span>
                    )}
                  </div>
                ) : (
                  <div className="wrong-result">
                    <span className="result-icon">❌</span>
                    <span className="result-text">
                      错误！正确答案是 {gameState.currentQuestion.answer}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 游戏统计 */}
        {gameState.isPlaying && (
          <div className="game-progress">
            <div className="progress-stats">
              <div className="progress-item">
                <span className="progress-label">已答题目</span>
                <span className="progress-value">{answeredQuestions}</span>
              </div>
              <div className="progress-item">
                <span className="progress-label">正确答案</span>
                <span className="progress-value">{correctAnswers}</span>
              </div>
              <div className="progress-item">
                <span className="progress-label">错误答案</span>
                <span className="progress-value">
                  {answeredQuestions - correctAnswers}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 暂停覆盖层 */}
        {gameState.isPaused && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2>游戏已暂停</h2>
              <p>点击继续按钮恢复游戏</p>
              <button className="resume-btn" onClick={handleTogglePause}>
                继续游戏
              </button>
            </div>
          </div>
        )}

        {/* 游戏结束覆盖层 */}
        {!gameState.isPlaying && gameState.timeLeft === 0 && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2 className="game-over-text">🎯 挑战结束</h2>
              <div className="final-stats">
                <p>
                  最终得分: <strong>{gameState.score}</strong>
                </p>
                <p>
                  答题数量: <strong>{answeredQuestions}</strong>
                </p>
                <p>
                  正确率: <strong>{accuracy}%</strong>
                </p>
                <p>
                  最高连击: <strong>{streak}</strong>
                </p>
                {gameState.score === bestScore && gameState.score > 0 && (
                  <p className="new-record">🏆 新纪录！</p>
                )}
              </div>
              <button className="restart-btn" onClick={handleStartGame}>
                再来一次
              </button>
            </div>
          </div>
        )}

        {/* 游戏说明 */}
        {!gameState.isPlaying && gameState.timeLeft > 0 && (
          <div className="game-instructions">
            <h3>游戏规则</h3>
            <div className="rules-grid">
              <div className="rule-item">
                <span className="rule-icon">🧮</span>
                <span>快速计算屏幕上显示的数学题目</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">⏱️</span>
                <span>在限定时间内答对更多题目获得高分</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">🔥</span>
                <span>连续答对可获得连击奖励分数</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">⚡</span>
                <span>快速答题可获得时间奖励分数</span>
              </div>
            </div>

            <div className="difficulty-comparison">
              <h4>难度说明</h4>
              <div className="difficulty-grid">
                {(["easy", "medium", "hard"] as const).map((diff) => {
                  const info = getDifficultyInfo(diff);
                  return (
                    <div key={diff} className="difficulty-card">
                      <h5>{getDifficultyLabel(diff)}</h5>
                      <ul>
                        <li>时间限制: {info.time}</li>
                        <li>数字范围: {info.range}</li>
                        <li>基础分数: {info.points}</li>
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="tips">
              <p>
                💡 <strong>小贴士:</strong> 使用键盘输入答案，按回车键快速提交
              </p>
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
