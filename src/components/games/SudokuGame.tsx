import { useCallback } from "react";
import GameLayout from "../layout/GameLayout";
import NumberKeyboard from "../common/NumberKeyboard";
import { useSudoku } from "../../hooks/games/useSudoku";
import { useAudio } from "../../hooks/useAudio";
import { useNotification } from "../../hooks/useNotification";
import { type SudokuDifficulty } from "../../types";
import "./SudokuGame.css";

export default function SudokuGame() {
  const {
    board,
    difficulty,
    selectedCell,
    isCompleted,
    hints,
    time,
    mistakes,
    setSelectedCell,
    setNumber,
    giveHint,
    checkBoard,
    resetGame,
    clearCell,
    setDifficulty,
  } = useSudoku();

  const { playClick, playPlace, playWin, playLose } = useAudio();
  const { showNotification } = useNotification();

  // 处理格子点击
  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (isCompleted) return;

      if (selectedCell?.row === row && selectedCell?.col === col) {
        setSelectedCell(null);
      } else {
        setSelectedCell({ row, col });
        playClick();
      }
    },
    [selectedCell, isCompleted, setSelectedCell, playClick]
  );

  // 处理数字输入
  const handleNumberInput = useCallback(
    (num: number) => {
      if (!selectedCell || isCompleted) return;

      const { row, col } = selectedCell;
      if (board[row][col].isFixed) return;

      setNumber(row, col, num);
      playPlace();

      // 检查是否完成游戏
      if (isCompleted) {
        playWin();
        showNotification("🎉 恭喜完成数独！", "success");
      }
    },
    [selectedCell, isCompleted, board, setNumber, playPlace, showNotification]
  );

  // 处理提示
  const handleHint = useCallback(() => {
    if (hints > 0) {
      giveHint();
      playClick();
      showNotification(`使用了提示，剩余 ${hints - 1} 次`, "info");
    } else {
      showNotification("没有可用的提示了", "warning");
    }
  }, [hints, giveHint, playClick, showNotification]);

  // 处理验证
  const handleCheck = useCallback(() => {
    const isValid = checkBoard();
    if (isValid) {
      showNotification("✅ 目前填入的数字都是正确的！", "success");
      playPlace();
    } else {
      showNotification("❌ 发现错误，请检查标红的格子", "error");
      playLose();
    }
  }, [checkBoard, showNotification, playPlace, playLose]);

  // 处理难度变更
  const handleDifficultyChange = useCallback(
    (newDifficulty: SudokuDifficulty) => {
      setDifficulty(newDifficulty);
      playClick();
    },
    [setDifficulty, playClick]
  );

  // 获取格子样式类名
  const getCellClassName = useCallback(
    (row: number, col: number) => {
      const cell = board[row][col];
      const classes = ["sudoku-cell"];

      if (cell.isFixed) classes.push("fixed");
      if (!cell.isValid) classes.push("invalid");
      if (selectedCell?.row === row && selectedCell?.col === col)
        classes.push("selected");

      // 高亮同行、同列、同宫
      if (selectedCell) {
        const { row: selRow, col: selCol } = selectedCell;
        const sameBox =
          Math.floor(row / 3) === Math.floor(selRow / 3) &&
          Math.floor(col / 3) === Math.floor(selCol / 3);

        if (row === selRow || col === selCol || sameBox) {
          classes.push("highlighted");
        }
      }

      // 3x3宫的边界
      if (row % 3 === 0 && row > 0) classes.push("border-top");
      if (col % 3 === 0 && col > 0) classes.push("border-left");

      return classes.join(" ");
    },
    [board, selectedCell]
  );

  const getDifficultyLabel = (diff: SudokuDifficulty) => {
    const labels = {
      easy: "简单",
      medium: "中等",
      hard: "困难",
      expert: "专家",
    };
    return labels[diff];
  };

  return (
    <GameLayout title="数独" subtitle="逻辑推理益智游戏">
      <div className="sudoku-game">
        {/* 游戏头部信息 */}
        <div className="game-header">
          <div className="game-stats">
            <div className="stat-item">
              <span className="stat-label">时间</span>
              <span className="stat-value">{time}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">错误</span>
              <span className="stat-value">{mistakes}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">提示</span>
              <span className="stat-value">{hints}</span>
            </div>
          </div>

          <div className="game-controls">
            <select
              className="difficulty-selector"
              value={difficulty}
              onChange={(e) =>
                handleDifficultyChange(e.target.value as SudokuDifficulty)
              }
            >
              <option value="easy">{getDifficultyLabel("easy")}</option>
              <option value="medium">{getDifficultyLabel("medium")}</option>
              <option value="hard">{getDifficultyLabel("hard")}</option>
              <option value="expert">{getDifficultyLabel("expert")}</option>
            </select>

            <button className="control-btn" onClick={resetGame}>
              新游戏
            </button>
          </div>
        </div>

        {/* 数独棋盘 */}
        <div className="sudoku-board">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={getCellClassName(rowIndex, colIndex)}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {cell.value > 0 && cell.value}
              </div>
            ))
          )}
        </div>

        {/* 数字输入面板 */}
        <div className="number-input-section">
          <NumberKeyboard
            onNumberClick={(num) => {
              if (selectedCell) {
                handleNumberInput(parseInt(num, 10));
              } else {
                showNotification("请先选择一个格子", "warning");
              }
            }}
            onBackspace={() => {
              if (selectedCell) {
                handleNumberInput(0);
              }
            }}
            onClear={() => {
              if (selectedCell) {
                handleNumberInput(0);
              }
            }}
            disabled={isCompleted}
            className="sudoku-keyboard"
          />
        </div>

        {/* 操作按钮 */}
        <div className="action-panel">
          <button
            className="action-btn hint-btn"
            onClick={handleHint}
            disabled={hints <= 0 || !selectedCell || isCompleted}
          >
            💡 提示 ({hints})
          </button>

          <button
            className="action-btn clear-btn"
            onClick={clearCell}
            disabled={!selectedCell || isCompleted}
          >
            🗑️ 清除
          </button>

          <button
            className="action-btn check-btn"
            onClick={handleCheck}
            disabled={isCompleted}
          >
            ✅ 检查
          </button>
        </div>

        {/* 完成游戏覆盖层 */}
        {isCompleted && (
          <div className="game-overlay">
            <div className="overlay-content">
              <h2 className="win-text">🎉 恭喜完成！</h2>
              <div className="completion-stats">
                <p>用时: {time}</p>
                <p>错误: {mistakes} 次</p>
                <p>难度: {getDifficultyLabel(difficulty)}</p>
              </div>
              <button className="restart-btn" onClick={resetGame}>
                再玩一局
              </button>
            </div>
          </div>
        )}

        {/* 游戏说明 */}
        <div className="game-instructions">
          <h3>游戏规则</h3>
          <div className="rules-grid">
            <div className="rule-item">
              <span className="rule-icon">📝</span>
              <span>在空格中填入1-9的数字</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">↔️</span>
              <span>每行不能有重复数字</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">↕️</span>
              <span>每列不能有重复数字</span>
            </div>
            <div className="rule-item">
              <span className="rule-icon">⬜</span>
              <span>每个3×3宫内不能有重复数字</span>
            </div>
          </div>
          <div className="tips">
            <p>
              💡 <strong>小贴士:</strong>{" "}
              点击格子后使用数字按钮输入，红色数字表示冲突
            </p>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
