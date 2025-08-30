import { useCallback, useEffect } from "react";
import {
  type Game2048Board,
  type Game2048Mode,
  type Direction,
} from "../../types";
import { useGameState } from "../useGameState";
import { useAudio } from "../useAudio.tsx";
import { useLocalStorage } from "../useLocalStorage";

interface Game2048Data {
  board: Game2048Board;
  score: number;
  bestScore: number;
  gameOver: boolean;
  won: boolean;
  mode: Game2048Mode;
}

export function use2048() {
  const { playSlide, playWin, playLose, playNewGame } = useAudio();
  const [bestScore, setBestScore] = useLocalStorage("game2048-best-score", 0);

  const initialGameData: Game2048Data = {
    board: Array(4)
      .fill(null)
      .map(() => Array(4).fill(0)),
    score: 0,
    bestScore: bestScore,
    gameOver: false,
    won: false,
    mode: "classic",
  };

  const gameState = useGameState(initialGameData);

  // 在空位置添加新数字
  const addNewNumber = useCallback((board: Game2048Board): Game2048Board => {
    const emptyCells: [number, number][] = [];

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (board[i][j] === 0) {
          emptyCells.push([i, j]);
        }
      }
    }

    if (emptyCells.length === 0) return board;

    const newBoard = board.map((row) => [...row]);
    const randomCell =
      emptyCells[Math.floor(Math.random() * emptyCells.length)];

    // 90%概率是2，10%概率是4
    newBoard[randomCell[0]][randomCell[1]] = Math.random() < 0.9 ? 2 : 4;

    return newBoard;
  }, []);

  // 初始化游戏
  const initializeGame = useCallback(() => {
    let board = Array(4)
      .fill(null)
      .map(() => Array(4).fill(0));

    // 添加两个初始数字
    board = addNewNumber(board);
    board = addNewNumber(board);

    gameState.updateGameData({
      board,
      score: 0,
      gameOver: false,
      won: false,
    });
  }, [gameState, addNewNumber]);

  // 向左移动
  const moveLeft = useCallback(
    (
      board: Game2048Board
    ): { board: Game2048Board; score: number; moved: boolean } => {
      const newBoard = board.map((row) => [...row]);
      let totalScore = 0;
      let moved = false;

      for (let i = 0; i < 4; i++) {
        const row = newBoard[i].filter((cell) => cell !== 0);

        // 合并相同数字
        for (let j = 0; j < row.length - 1; j++) {
          if (row[j] === row[j + 1]) {
            row[j] *= 2;
            totalScore += row[j];
            row.splice(j + 1, 1);
          }
        }

        // 填充空位
        while (row.length < 4) {
          row.push(0);
        }

        // 检查是否有变化
        for (let j = 0; j < 4; j++) {
          if (newBoard[i][j] !== row[j]) {
            moved = true;
          }
          newBoard[i][j] = row[j];
        }
      }

      return { board: newBoard, score: totalScore, moved };
    },
    []
  );

  // 旋转矩阵
  const rotateBoard = useCallback((board: Game2048Board): Game2048Board => {
    const newBoard = Array(4)
      .fill(null)
      .map(() => Array(4).fill(0));

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        newBoard[j][3 - i] = board[i][j];
      }
    }

    return newBoard;
  }, []);

  // 移动游戏
  const move = useCallback(
    (direction: Direction) => {
      const { board, score, gameOver } = gameState.gameData;

      if (gameOver) return;

      let currentBoard = board.map((row) => [...row]);
      let rotations = 0;

      // 通过旋转将所有方向转换为向左移动
      switch (direction) {
        case "up":
          rotations = 3;
          break;
        case "right":
          rotations = 2;
          break;
        case "down":
          rotations = 1;
          break;
        case "left":
          rotations = 0;
          break;
      }

      // 旋转到目标方向
      for (let i = 0; i < rotations; i++) {
        currentBoard = rotateBoard(currentBoard);
      }

      // 执行向左移动
      const result = moveLeft(currentBoard);

      // 旋转回原来的方向
      for (let i = 0; i < (4 - rotations) % 4; i++) {
        result.board = rotateBoard(result.board);
      }

      if (!result.moved) return;

      playSlide();

      // 添加新数字
      const newBoard = addNewNumber(result.board);
      const newScore = score + result.score;

      // 更新最高分
      if (newScore > gameState.gameData.bestScore) {
        setBestScore(newScore);
        gameState.updateGameData({ bestScore: newScore });
      }

      // 检查胜利条件（到达2048）
      let won = gameState.gameData.won;
      if (!won) {
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            if (newBoard[i][j] === 2048) {
              won = true;
              playWin();
              break;
            }
          }
          if (won) break;
        }
      }

      // 检查游戏结束
      const gameOverStatus = checkGameOver(newBoard);
      if (gameOverStatus) {
        playLose();
        gameState.endGame(false);
      }

      gameState.updateGameData({
        board: newBoard,
        score: newScore,
        won,
        gameOver: gameOverStatus,
      });
    },
    [
      gameState,
      playSlide,
      playWin,
      playLose,
      setBestScore,
      rotateBoard,
      moveLeft,
      addNewNumber,
    ]
  );

  // 检查游戏是否结束
  const checkGameOver = useCallback((board: Game2048Board): boolean => {
    // 检查是否有空位
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (board[i][j] === 0) return false;
      }
    }

    // 检查是否可以合并
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const current = board[i][j];

        // 检查右侧
        if (j < 3 && board[i][j + 1] === current) return false;

        // 检查下方
        if (i < 3 && board[i + 1][j] === current) return false;
      }
    }

    return true;
  }, []);

  // 设置游戏模式
  const setMode = useCallback(
    (mode: Game2048Mode) => {
      gameState.updateGameData({ mode });
    },
    [gameState]
  );

  // 重置游戏
  const resetGame = useCallback(() => {
    playNewGame();
    gameState.resetGame({
      ...initialGameData,
      bestScore: gameState.gameData.bestScore,
      mode: gameState.gameData.mode,
    });
    initializeGame();
  }, [gameState, playNewGame, initialGameData, initializeGame]);

  // 初始化
  useEffect(() => {
    if (
      gameState.gameData.board.every((row) => row.every((cell) => cell === 0))
    ) {
      initializeGame();
    }
  }, []);

  return {
    ...gameState,
    board: gameState.gameData.board,
    score: gameState.gameData.score,
    bestScore: gameState.gameData.bestScore,
    isGameOver: gameState.gameData.gameOver,
    isWin: gameState.gameData.won,
    gameMode: gameState.gameData.mode,
    move,
    moveUp: () => move("up"),
    moveDown: () => move("down"),
    moveLeft: () => move("left"),
    moveRight: () => move("right"),
    setMode,
    setGameMode: setMode,
    resetGame,
    canUndo: false, // 可以后续添加撤销功能
    undoMove: () => {}, // 可以后续添加撤销功能
  };
}
