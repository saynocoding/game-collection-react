import React from "react";
import GameLayout from "../layout/GameLayout";
import { useGomoku } from "../../hooks/games/useGomoku";
import { useNotification } from "../../hooks/useNotification.tsx";
import "./GomokuGame.css";

export default function GomokuGame() {
  const gameHook = useGomoku();
  const { showNotification } = useNotification();

  const {
    gameData,
    makeMove,
    undoMove,
    toggleAIMode,
    setAIDifficulty,
    resetGame,
  } = gameHook;

  const { board, currentPlayer, isAIMode, aiDifficulty, gameOver, winner } =
    gameData;

  React.useEffect(() => {
    if (gameOver && winner) {
      const winnerText = winner === 1 ? "黑棋" : "白棋";
      const title = winner === 1 ? "🎉 恭喜你，胜利！" : "😔 很遗憾，你输了";
      showNotification(
        `${winnerText}获胜！`,
        winner === 1 ? "success" : "info",
        title
      );
    }
  }, [gameOver, winner, showNotification]);

  const handleCellClick = (row: number, col: number) => {
    makeMove(row, col);
  };

  const handleDifficultyChange = (difficulty: "easy" | "medium" | "hard") => {
    setAIDifficulty(difficulty);
  };

  const renderBoard = () => {
    return (
      <div className="gomoku-board">
        {board.map((row, i) =>
          row.map((cell, j) => (
            <div
              key={`${i}-${j}`}
              className={`gomoku-cell ${
                cell === 0 && (!isAIMode || currentPlayer === 1)
                  ? "playable"
                  : ""
              }`}
              onClick={() => handleCellClick(i, j)}
              onMouseEnter={(e) => {
                if (cell === 0 && (!isAIMode || currentPlayer === 1)) {
                  (e.target as HTMLElement).style.backgroundColor =
                    currentPlayer === 1
                      ? "rgba(51, 51, 51, 0.3)"
                      : "rgba(255, 255, 255, 0.5)";
                }
              }}
              onMouseLeave={(e) => {
                if (cell === 0) {
                  (e.target as HTMLElement).style.backgroundColor = "";
                }
              }}
            >
              {cell !== 0 && (
                <div
                  className={`gomoku-stone ${cell === 1 ? "black" : "white"}`}
                />
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  const aiModeSection = (
    <>
      <div className="ai-mode-toggle">
        <button
          className={`ai-toggle-btn ${isAIMode ? "active" : ""}`}
          onClick={toggleAIMode}
        >
          人机对战: {isAIMode ? "开启" : "关闭"}
        </button>
      </div>

      {isAIMode && (
        <div className="difficulty-selector">
          <div className="difficulty-title">AI难度</div>
          <div className="difficulty-buttons">
            {(["easy", "medium", "hard"] as const).map((diff) => (
              <button
                key={diff}
                className={`difficulty-btn ${
                  aiDifficulty === diff ? "active" : ""
                }`}
                onClick={() => handleDifficultyChange(diff)}
              >
                {diff === "easy" ? "简单" : diff === "medium" ? "中等" : "困难"}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );

  const controlSection = (
    <div className="control-section">
      <div className="primary-controls">
        <button className="btn" onClick={resetGame}>
          重新开始
        </button>
        <button
          className="btn"
          onClick={undoMove}
          disabled={gameData.history.length === 0}
        >
          撤销
        </button>
      </div>
      <div className="status-info">
        <div className="moves-counter">
          当前: {currentPlayer === 1 ? "黑棋" : "白棋"}
        </div>
      </div>
    </div>
  );

  const instructions = (
    <div className="drag-instructions">📍 点击棋盘下棋，连成五子即胜</div>
  );

  return (
    <GameLayout title="五子棋" subtitle="Gomoku">
      {instructions}
      {aiModeSection}
      {controlSection}
      {renderBoard()}
    </GameLayout>
  );
}
