import { useCallback } from "react";
import {
  type GomokuBoard,
  type GomokuPlayer,
  type GomokuMove,
  type GomokuDifficulty,
} from "../../types";
import { useGameState } from "../useGameState";
import { useAudio } from "../useAudio.tsx";

interface GomokuGameData {
  board: GomokuBoard;
  currentPlayer: GomokuPlayer;
  history: GomokuMove[];
  isAIMode: boolean;
  aiDifficulty: GomokuDifficulty;
  gameOver: boolean;
  winner: GomokuPlayer | null;
}

export function useGomoku() {
  const { playPlace, playWin, playLose, playClick, playNewGame } = useAudio();

  const initialGameData: GomokuGameData = {
    board: Array(15)
      .fill(null)
      .map(() => Array(15).fill(0)),
    currentPlayer: 1,
    history: [],
    isAIMode: false,
    aiDifficulty: "easy",
    gameOver: false,
    winner: null,
  };

  const gameState = useGameState(initialGameData);

  // 检查胜利条件
  const checkWin = useCallback(
    (
      board: GomokuBoard,
      row: number,
      col: number,
      player: GomokuPlayer
    ): boolean => {
      const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
      ];

      for (let [dx, dy] of directions) {
        let count = 1;

        // 检查正方向
        for (let i = 1; i < 5; i++) {
          const newRow = row + dx * i;
          const newCol = col + dy * i;
          if (newRow < 0 || newRow >= 15 || newCol < 0 || newCol >= 15) break;
          if (board[newRow][newCol] !== player) break;
          count++;
        }

        // 检查负方向
        for (let i = 1; i < 5; i++) {
          const newRow = row - dx * i;
          const newCol = col - dy * i;
          if (newRow < 0 || newRow >= 15 || newCol < 0 || newCol >= 15) break;
          if (board[newRow][newCol] !== player) break;
          count++;
        }

        if (count >= 5) return true;
      }

      return false;
    },
    []
  );

  // 评估棋盘位置分数
  const evaluatePosition = useCallback(
    (
      board: GomokuBoard,
      row: number,
      col: number,
      player: GomokuPlayer
    ): number => {
      let score = 0;
      const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
      ];

      for (let [dx, dy] of directions) {
        let count = 1;
        let blocked = 0;

        // 检查正方向
        for (let i = 1; i < 5; i++) {
          const newRow = row + dx * i;
          const newCol = col + dy * i;
          if (newRow < 0 || newRow >= 15 || newCol < 0 || newCol >= 15) {
            blocked++;
            break;
          }
          if (board[newRow][newCol] === player) {
            count++;
          } else if (board[newRow][newCol] !== 0) {
            blocked++;
            break;
          } else {
            break;
          }
        }

        // 检查负方向
        for (let i = 1; i < 5; i++) {
          const newRow = row - dx * i;
          const newCol = col - dy * i;
          if (newRow < 0 || newRow >= 15 || newCol < 0 || newCol >= 15) {
            blocked++;
            break;
          }
          if (board[newRow][newCol] === player) {
            count++;
          } else if (board[newRow][newCol] !== 0) {
            blocked++;
            break;
          } else {
            break;
          }
        }

        // 根据连子数和阻挡情况评分
        if (count >= 5) score += 100000;
        else if (count === 4 && blocked === 0) score += 10000;
        else if (count === 4 && blocked === 1) score += 1000;
        else if (count === 3 && blocked === 0) score += 100;
        else if (count === 3 && blocked === 1) score += 10;
        else if (count === 2 && blocked === 0) score += 1;
      }

      return score;
    },
    []
  );

  // AI 移动算法
  const makeAIMove = useCallback(() => {
    const board = gameState.gameData.board;
    const difficulty = gameState.gameData.aiDifficulty;

    let bestMove = null;
    let bestScore = -1;

    // 获取所有可能的移动
    const possibleMoves = [];
    for (let i = 0; i < 15; i++) {
      for (let j = 0; j < 15; j++) {
        if (board[i][j] === 0) {
          // 只考虑周围有棋子的位置
          let hasNeighbor = false;
          for (let di = -1; di <= 1; di++) {
            for (let dj = -1; dj <= 1; dj++) {
              const ni = i + di;
              const nj = j + dj;
              if (
                ni >= 0 &&
                ni < 15 &&
                nj >= 0 &&
                nj < 15 &&
                board[ni][nj] !== 0
              ) {
                hasNeighbor = true;
                break;
              }
            }
            if (hasNeighbor) break;
          }

          if (hasNeighbor || possibleMoves.length === 0) {
            possibleMoves.push({ row: i, col: j });
          }
        }
      }
    }

    // 如果是第一步，下在中心附近
    if (gameState.gameData.history.length <= 1) {
      const centerMoves = [
        { row: 7, col: 7 },
        { row: 6, col: 6 },
        { row: 8, col: 8 },
        { row: 6, col: 8 },
        { row: 8, col: 6 },
      ];

      for (let move of centerMoves) {
        if (board[move.row][move.col] === 0) {
          makeMove(move.row, move.col);
          return;
        }
      }
    }

    // 根据难度限制搜索深度
    const maxMoves =
      difficulty === "easy"
        ? 10
        : difficulty === "medium"
        ? 20
        : possibleMoves.length;
    const searchMoves = possibleMoves.slice(
      0,
      Math.min(maxMoves, possibleMoves.length)
    );

    for (let move of searchMoves) {
      let score = 0;

      // AI 攻击分数
      score += evaluatePosition(board, move.row, move.col, 2);

      // AI 防守分数 (阻止玩家获胜)
      score += evaluatePosition(board, move.row, move.col, 1) * 0.9;

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    if (bestMove) {
      makeMove(bestMove.row, bestMove.col);
    }
  }, [gameState, evaluatePosition]);

  // 下棋
  const makeMove = useCallback(
    (row: number, col: number) => {
      const { board, currentPlayer, history, isAIMode, gameOver } =
        gameState.gameData;

      if (gameOver || board[row][col] !== 0) return false;
      if (isAIMode && currentPlayer === 2) return false;

      const newBoard = board.map((boardRow, i) =>
        boardRow.map((cell, j) =>
          i === row && j === col ? currentPlayer : cell
        )
      );

      const newHistory = [...history, { row, col, player: currentPlayer }];
      playPlace();

      // 检查胜利
      if (checkWin(newBoard, row, col, currentPlayer)) {
        const winner = currentPlayer;
        gameState.updateGameData({
          board: newBoard,
          history: newHistory,
          gameOver: true,
          winner,
        });

        if (winner === 1) {
          playWin();
        } else {
          playLose();
        }

        gameState.endGame(winner === 1);
        return true;
      }

      // 切换玩家
      const nextPlayer: GomokuPlayer = currentPlayer === 1 ? 2 : 1;
      gameState.updateGameData({
        board: newBoard,
        currentPlayer: nextPlayer,
        history: newHistory,
      });

      // AI 移动
      if (isAIMode && nextPlayer === 2) {
        setTimeout(() => {
          makeAIMove();
        }, 500);
      }

      return true;
    },
    [gameState, playPlace, playWin, playLose, checkWin, makeAIMove]
  );

  // 撤销移动
  const undoMove = useCallback(() => {
    const { history, isAIMode } = gameState.gameData;
    if (history.length === 0) return;

    playClick();

    if (isAIMode && history.length >= 2) {
      // 撤销 AI 和玩家的移动
      const newHistory = history.slice(0, -2);
      const newBoard = Array(15)
        .fill(null)
        .map(() => Array(15).fill(0));

      newHistory.forEach((move) => {
        newBoard[move.row][move.col] = move.player;
      });

      gameState.updateGameData({
        board: newBoard,
        currentPlayer: 1,
        history: newHistory,
        gameOver: false,
        winner: null,
      });
    } else {
      // 撤销最后一步
      const lastMove = history[history.length - 1];
      const newHistory = history.slice(0, -1);
      const newBoard = gameState.gameData.board.map((row) => [...row]);

      newBoard[lastMove.row][lastMove.col] = 0;

      gameState.updateGameData({
        board: newBoard,
        currentPlayer: lastMove.player,
        history: newHistory,
        gameOver: false,
        winner: null,
      });
    }
  }, [gameState, playClick]);

  // 切换 AI 模式
  const toggleAIMode = useCallback(() => {
    const newAIMode = !gameState.gameData.isAIMode;
    gameState.updateGameData({ isAIMode: newAIMode });
    resetGame();
  }, [gameState]);

  // 设置 AI 难度
  const setAIDifficulty = useCallback(
    (difficulty: GomokuDifficulty) => {
      gameState.updateGameData({ aiDifficulty: difficulty });
    },
    [gameState]
  );

  // 重置游戏
  const resetGame = useCallback(() => {
    playNewGame();
    gameState.resetGame({
      ...initialGameData,
      isAIMode: gameState.gameData.isAIMode,
      aiDifficulty: gameState.gameData.aiDifficulty,
    });
  }, [gameState, playNewGame, initialGameData]);

  return {
    ...gameState,
    makeMove,
    undoMove,
    toggleAIMode,
    setAIDifficulty,
    resetGame,
  };
}
