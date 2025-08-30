import React, { useEffect, useCallback } from "react";
import GameLayout from "../layout/GameLayout";
import { use2048 } from "../../hooks/games/use2048";
import { useAudio } from "../../hooks/useAudio";
import { useNotification } from "../../hooks/useNotification";
import "./Game2048.css";

export default function Game2048() {
  const {
    board,
    score,
    bestScore,
    isGameOver,
    isWin,
    canUndo,
    undoMove,
    moveUp,
    moveDown,
    moveLeft,
    moveRight,
    resetGame,
    gameMode,
    setGameMode,
  } = use2048();

  const { playWin, playLose } = useAudio();
  const { showNotification } = useNotification();

  // 键盘控制
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (isGameOver || isWin) return;

      switch (event.key) {
        case "ArrowUp":
        case "w":
        case "W":
          event.preventDefault();
          moveUp();
          break;
        case "ArrowDown":
        case "s":
        case "S":
          event.preventDefault();
          moveDown();
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          event.preventDefault();
          moveLeft();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          event.preventDefault();
          moveRight();
          break;
        case "r":
        case "R":
          resetGame();
          break;
      }
    },
    [isGameOver, isWin, moveUp, moveDown, moveLeft, moveRight, resetGame]
  );

  // 触摸控制
  const handleTouchStart = useCallback(
    (event: React.TouchEvent) => {
      if (isGameOver || isWin) return;
      const touch = event.touches[0];
      const startX = touch.clientX;
      const startY = touch.clientY;

      const handleTouchEnd = (endEvent: TouchEvent) => {
        const endTouch = endEvent.changedTouches[0];
        const endX = endTouch.clientX;
        const endY = endTouch.clientY;

        const deltaX = endX - startX;
        const deltaY = endY - startY;
        const minSwipeDistance = 30;

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // 水平滑动
          if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
              moveRight();
            } else {
              moveLeft();
            }
          }
        } else {
          // 垂直滑动
          if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0) {
              moveDown();
            } else {
              moveUp();
            }
          }
        }

        document.removeEventListener("touchend", handleTouchEnd);
      };

      document.addEventListener("touchend", handleTouchEnd);
    },
    [isGameOver, isWin, moveUp, moveDown, moveLeft, moveRight]
  );

  // 绑定键盘事件
  useEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [handleKeyPress]);

  // 游戏状态提示
  useEffect(() => {
    if (isWin) {
      playWin();
      showNotification("恭喜！您达到了2048！", "success");
    } else if (isGameOver) {
      playLose();
      showNotification("游戏结束！请重新开始", "error");
    }
  }, [isWin, isGameOver, playWin, playLose, showNotification]);

  const getCellClassName = (value: number) => {
    return `cell ${value ? `cell-${value}` : "cell-empty"}`;
  };

  return (
    <GameLayout title="2048" subtitle="滑动合并数字块">
      <div className="game-2048">
        {/* 游戏头部信息 */}
        <div className="game-header">
          <div className="score-container">
            <div className="score-box">
              <div className="score-label">分数</div>
              <div className="score-value">{score}</div>
            </div>
            <div className="score-box">
              <div className="score-label">最高分</div>
              <div className="score-value">{bestScore}</div>
            </div>
          </div>

          <div className="game-controls">
            <select
              className="mode-selector"
              value={gameMode}
              onChange={(e) =>
                setGameMode(e.target.value as "classic" | "fast" | "hard")
              }
            >
              <option value="classic">经典模式</option>
              <option value="fast">快速模式</option>
              <option value="hard">困难模式</option>
            </select>

            <button className="control-btn" onClick={resetGame}>
              重新开始
            </button>

            {canUndo && (
              <button className="control-btn" onClick={undoMove}>
                撤销
              </button>
            )}
          </div>
        </div>

        {/* 游戏棋盘 */}
        <div
          className={`game-board board-${gameMode}`}
          onTouchStart={handleTouchStart}
        >
          {board.map((row, rowIndex) =>
            row.map((value, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={getCellClassName(value)}
              >
                {value > 0 && value}
              </div>
            ))
          )}
        </div>

        {/* 游戏状态覆盖层 */}
        {(isGameOver || isWin) && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2 className={isWin ? "win-text" : "lose-text"}>
                {isWin ? "🎉 You Win!" : "😢 Game Over"}
              </h2>
              <p className="final-score">最终得分: {score}</p>
              <button className="restart-btn" onClick={resetGame}>
                再玩一次
              </button>
            </div>
          </div>
        )}

        {/* 操作说明 */}
        <div className="game-instructions">
          <h3>操作说明</h3>
          <div className="instructions-grid">
            <div className="instruction-item">
              <span className="key">↑↓←→</span>
              <span>方向键移动</span>
            </div>
            <div className="instruction-item">
              <span className="key">WASD</span>
              <span>键盘移动</span>
            </div>
            <div className="instruction-item">
              <span className="key">滑动</span>
              <span>触摸滑动</span>
            </div>
            <div className="instruction-item">
              <span className="key">R</span>
              <span>重新开始</span>
            </div>
            <div className="instruction-item">
              <span className="key">U</span>
              <span>撤销操作</span>
            </div>
          </div>
          <p className="game-rule">
            💡 通过滑动合并相同数字，目标是创造出2048数字块！
          </p>
        </div>
      </div>
    </GameLayout>
  );
}
