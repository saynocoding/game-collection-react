import { useCallback } from "react";
import GameLayout from "../layout/GameLayout";
import { useIdiom } from "../../hooks/games/useIdiom";
import { useAudio } from "../../hooks/useAudio";
import { useNotification } from "../../hooks/useNotification";
import { type Idiom } from "../../types";
import "./IdiomGame.css";

export default function IdiomGame() {
  const {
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
  } = useIdiom();

  const { playClick, playPlace, playWin, playLose } = useAudio();
  const { showNotification } = useNotification();

  // 处理成语选择
  const handleIdiomSelect = useCallback(
    (idiom: Idiom) => {
      if (!isPlaying || isPaused || gameOver) return;

      const isCorrect = selectIdiom(idiom);

      if (isCorrect) {
        playPlace();
        showNotification(
          `正确！+${
            gameState.gameData.difficulty === "easy"
              ? 10
              : gameState.gameData.difficulty === "medium"
              ? 15
              : 20
          }分`,
          "success"
        );

        if (gameState.gameData.streak > 0 && gameState.gameData.streak % 5 === 0) {
          showNotification(
            `连击${gameState.gameData.streak}次！获得奖励分数！`,
            "success"
          );
        }
      } else {
        playLose();
        showNotification("答案错误，连击中断！", "error");
      }
    },
    [
      isPlaying,
      isPaused,
      gameOver,
      selectIdiom,
      playPlace,
      playLose,
      showNotification,
      gameState.gameData.difficulty,
      gameState.gameData.streak,
    ]
  );

  // 处理提示
  const handleHint = useCallback(() => {
    giveHint();
    playClick();
    showNotification("使用提示，扣除5分", "info");
  }, [giveHint, playClick, showNotification]);

  // 处理跳过
  const handleSkip = useCallback(() => {
    skipCurrent();
    playClick();
    showNotification("跳过题目，扣除10分", "warning");
  }, [skipCurrent, playClick, showNotification]);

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

  const getDifficultyLabel = (diff: "easy" | "medium" | "hard") => {
    const labels = {
      easy: "简单",
      medium: "中等",
      hard: "困难",
    };
    return labels[diff];
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <GameLayout title="成语接龙" subtitle="传统文化益智游戏">
      <div className="idiom-game">
        {/* 游戏头部信息 */}
        <div className="game-header">
          <div className="game-stats">
            <div className="stat-item">
              <span className="stat-label">得分</span>
              <span className="stat-value">{gameState.gameData.score}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">最高分</span>
              <span className="stat-value">{bestScore}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">连击</span>
              <span className="stat-value">{gameState.gameData.streak}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">时间</span>
              <span className={`stat-value ${timeLeft <= 10 ? "warning" : ""}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          <div className="game-controls">
            <select
              className="difficulty-selector"
              value={gameState.gameData.difficulty}
              onChange={(e) =>
                handleDifficultyChange(
                  e.target.value as "easy" | "medium" | "hard"
                )
              }
              disabled={isPlaying}
            >
              <option value="easy">{getDifficultyLabel("easy")}</option>
              <option value="medium">{getDifficultyLabel("medium")}</option>
              <option value="hard">{getDifficultyLabel("hard")}</option>
            </select>

            {!isPlaying ? (
              <button
                className="control-btn start-btn"
                onClick={handleStartGame}
              >
                开始游戏
              </button>
            ) : (
              <button
                className="control-btn pause-btn"
                onClick={handleTogglePause}
              >
                {isPaused ? "继续" : "暂停"}
              </button>
            )}
          </div>
        </div>

        {/* 当前成语显示 */}
        {gameState.gameData.currentIdiom && (
          <div className="current-idiom-section">
            <h3>当前成语</h3>
            <div className="current-idiom">
              <div className="idiom-text">{gameState.gameData.currentIdiom.text}</div>
              <div className="idiom-info">
                <div className="idiom-pinyin">
                  {gameState.gameData.currentIdiom.pinyin}
                </div>
                <div className="idiom-meaning">
                  {gameState.gameData.currentIdiom.meaning}
                </div>
              </div>
            </div>

            {isPlaying && (
              <div className="next-hint">
                请选择以"
                <span className="highlight-char">
                  {getLastChar(gameState.gameData.currentIdiom.text)}
                </span>
                "字开头的成语
              </div>
            )}
          </div>
        )}

        {/* 提示信息 */}
        {hint && <div className="hint-display">💡 {hint}</div>}

        {/* 选项区域 */}
        {isPlaying && gameState.gameData.options.length > 0 && (
          <div className="options-section">
            <h3>请选择正确的成语</h3>
            <div className="options-grid">
              {gameState.gameData.options.map((option: Idiom, index: number) => (
                <button
                  key={`${option.text}-${index}`}
                  className="option-btn"
                  onClick={() => handleIdiomSelect(option)}
                  disabled={isPaused}
                >
                  <div className="option-text">{option.text}</div>
                  <div className="option-pinyin">{option.pinyin}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 游戏操作按钮 */}
        {isPlaying && !gameOver && (
          <div className="game-actions">
            <button
              className="action-btn hint-btn"
              onClick={handleHint}
              disabled={isPaused || !!hint}
            >
              💡 使用提示 (-5分)
            </button>

            <button
              className="action-btn skip-btn"
              onClick={handleSkip}
              disabled={isPaused}
            >
              ⏭️ 跳过题目 (-10分)
            </button>
          </div>
        )}

        {/* 已使用成语列表 */}
        {usedIdioms.length > 0 && (
          <div className="used-idioms-section">
            <h3>已使用成语 ({usedIdioms.length})</h3>
            <div className="used-idioms-list">
              {usedIdioms.map((idiom: string, index: number) => (
                <span key={index} className="used-idiom">
                  {idiom}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 暂停覆盖层 */}
        {isPaused && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2>游戏已暂停</h2>
              <button className="resume-btn" onClick={handleTogglePause}>
                继续游戏
              </button>
            </div>
          </div>
        )}

        {/* 游戏结束覆盖层 */}
        {gameOver && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2 className="game-over-text">🎯 游戏结束</h2>
              <div className="final-stats">
                <p>
                  最终得分: <strong>{gameState.gameData.score}</strong>
                </p>
                <p>
                  最高连击: <strong>{gameState.gameData.streak}</strong>
                </p>
                <p>
                  使用成语: <strong>{usedIdioms.length}</strong> 个
                </p>
                {gameState.gameData.score === bestScore && gameState.gameData.score > 0 && (
                  <p className="new-record">🎉 新纪录！</p>
                )}
              </div>
              <button className="restart-btn" onClick={handleStartGame}>
                再玩一局
              </button>
            </div>
          </div>
        )}

        {/* 游戏说明 */}
        {!isPlaying && (
          <div className="game-instructions">
            <h3>游戏规则</h3>
            <div className="rules-grid">
              <div className="rule-item">
                <span className="rule-icon">🔗</span>
                <span>根据当前成语的最后一个字，选择以该字开头的成语</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">⏱️</span>
                <span>在限定时间内答题，时间用完游戏结束</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">🎯</span>
                <span>连续答对可获得连击奖励分数</span>
              </div>
              <div className="rule-item">
                <span className="rule-icon">💡</span>
                <span>可使用提示或跳过，但会扣除相应分数</span>
              </div>
            </div>
            <div className="difficulty-info">
              <h4>难度说明</h4>
              <ul>
                <li>
                  <strong>简单:</strong> 3个选项，45秒时间，每题10分
                </li>
                <li>
                  <strong>中等:</strong> 4个选项，30秒时间，每题15分
                </li>
                <li>
                  <strong>困难:</strong> 5个选项，20秒时间，每题20分
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
