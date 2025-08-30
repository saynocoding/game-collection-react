import { useState, useCallback, useEffect } from "react";
import { type SudokuBoard, type SudokuDifficulty } from "../../types";

export function useSudoku() {
  const [board, setBoard] = useState<SudokuBoard>(() =>
    Array(9)
      .fill(null)
      .map(() => Array(9).fill({ value: 0, isFixed: false, isValid: true }))
  );
  const [difficulty, setDifficulty] = useState<SudokuDifficulty>("medium");
  const [selectedCell, setSelectedCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hints, setHints] = useState(3);
  const [time, setTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [solution, setSolution] = useState<number[][]>(() =>
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(0))
  );

  // 检查数字是否在行中重复
  const isValidInRow = useCallback(
    (
      board: SudokuBoard,
      row: number,
      num: number,
      excludeCol?: number
    ): boolean => {
      for (let col = 0; col < 9; col++) {
        if (col !== excludeCol && board[row][col].value === num) {
          return false;
        }
      }
      return true;
    },
    []
  );

  // 检查数字是否在列中重复
  const isValidInColumn = useCallback(
    (
      board: SudokuBoard,
      col: number,
      num: number,
      excludeRow?: number
    ): boolean => {
      for (let row = 0; row < 9; row++) {
        if (row !== excludeRow && board[row][col].value === num) {
          return false;
        }
      }
      return true;
    },
    []
  );

  // 检查数字是否在3x3宫内重复
  const isValidInBox = useCallback(
    (board: SudokuBoard, row: number, col: number, num: number): boolean => {
      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;

      for (let i = boxRow; i < boxRow + 3; i++) {
        for (let j = boxCol; j < boxCol + 3; j++) {
          if (i !== row && j !== col && board[i][j].value === num) {
            return false;
          }
        }
      }
      return true;
    },
    []
  );

  // 检查单个位置是否有效
  const isValidMove = useCallback(
    (board: SudokuBoard, row: number, col: number, num: number): boolean => {
      if (num === 0) return true;
      return (
        isValidInRow(board, row, num, col) &&
        isValidInColumn(board, col, num, row) &&
        isValidInBox(board, row, col, num)
      );
    },
    [isValidInRow, isValidInColumn, isValidInBox]
  );

  // 验证整个棋盘
  const validateBoard = useCallback(
    (board: SudokuBoard): SudokuBoard => {
      const newBoard = board.map((row) => [...row]);

      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          const cell = newBoard[row][col];
          if (cell.value > 0) {
            cell.isValid = isValidMove(newBoard, row, col, cell.value);
          } else {
            cell.isValid = true;
          }
        }
      }

      return newBoard;
    },
    [isValidMove]
  );

  // 生成完整的数独解决方案
  const generateSolution = useCallback((): number[][] => {
    const grid = Array(9)
      .fill(null)
      .map(() => Array(9).fill(0));

    const solveSudoku = (grid: number[][]): boolean => {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (grid[row][col] === 0) {
            const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(
              () => Math.random() - 0.5
            );

            for (const num of numbers) {
              if (isValidNumber(grid, row, col, num)) {
                grid[row][col] = num;

                if (solveSudoku(grid)) {
                  return true;
                }

                grid[row][col] = 0;
              }
            }
            return false;
          }
        }
      }
      return true;
    };

    const isValidNumber = (
      grid: number[][],
      row: number,
      col: number,
      num: number
    ): boolean => {
      // 检查行
      for (let x = 0; x < 9; x++) {
        if (grid[row][x] === num) return false;
      }

      // 检查列
      for (let x = 0; x < 9; x++) {
        if (grid[x][col] === num) return false;
      }

      // 检查3x3宫
      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;
      for (let i = boxRow; i < boxRow + 3; i++) {
        for (let j = boxCol; j < boxCol + 3; j++) {
          if (grid[i][j] === num) return false;
        }
      }

      return true;
    };

    solveSudoku(grid);
    return grid;
  }, []);

  // 根据难度移除数字
  const removeNumbers = useCallback(
    (solution: number[][], difficulty: SudokuDifficulty): SudokuBoard => {
      const cellsToRemove = {
        easy: 30,
        medium: 40,
        hard: 50,
        expert: 55,
      };

      const board: SudokuBoard = solution.map((row) =>
        row.map((value) => ({ value, isFixed: true, isValid: true }))
      );

      let removed = 0;
      const toRemove = cellsToRemove[difficulty];

      while (removed < toRemove) {
        const row = Math.floor(Math.random() * 9);
        const col = Math.floor(Math.random() * 9);

        if (board[row][col].value !== 0) {
          board[row][col] = { value: 0, isFixed: false, isValid: true };
          removed++;
        }
      }

      return board;
    },
    []
  );

  // 生成新游戏
  const generateNewGame = useCallback(
    (newDifficulty?: SudokuDifficulty) => {
      const currentDifficulty = newDifficulty || difficulty;
      const newSolution = generateSolution();
      const newBoard = removeNumbers(newSolution, currentDifficulty);

      setBoard(newBoard);
      setSolution(newSolution);
      setSelectedCell(null);
      setIsCompleted(false);
      setHints(3);
      setTime(0);
      setIsActive(true);
      setMistakes(0);

      if (newDifficulty) {
        setDifficulty(newDifficulty);
      }
    },
    [difficulty, generateSolution, removeNumbers]
  );

  // 设置数字
  const setNumber = useCallback(
    (row: number, col: number, num: number) => {
      if (board[row][col].isFixed || isCompleted) return;

      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = { ...newBoard[row][col], value: num };

      const validatedBoard = validateBoard(newBoard);

      // 检查是否有错误
      if (num > 0 && !validatedBoard[row][col].isValid) {
        setMistakes((prev) => prev + 1);
      }

      setBoard(validatedBoard);

      // 检查是否完成
      const isFull = validatedBoard.every((row) =>
        row.every((cell) => cell.value > 0)
      );

      const isValid = validatedBoard.every((row) =>
        row.every((cell) => cell.isValid)
      );

      if (isFull && isValid) {
        setIsCompleted(true);
        setIsActive(false);
      }
    },
    [board, isCompleted, validateBoard]
  );

  // 使用提示
  const giveHint = useCallback(() => {
    if (hints <= 0 || isCompleted || !selectedCell) return;

    const { row, col } = selectedCell;
    if (board[row][col].isFixed || board[row][col].value > 0) return;

    const correctValue = solution[row][col];
    setNumber(row, col, correctValue);
    setHints((prev) => prev - 1);
  }, [hints, isCompleted, selectedCell, board, solution, setNumber]);

  // 检查数字
  const checkBoard = useCallback(() => {
    const validatedBoard = validateBoard(board);
    setBoard(validatedBoard);

    // 计算错误数
    let errorCount = 0;
    validatedBoard.forEach((row) => {
      row.forEach((cell) => {
        if (cell.value > 0 && !cell.isValid) {
          errorCount++;
        }
      });
    });

    return errorCount === 0;
  }, [board, validateBoard]);

  // 重置游戏
  const resetGame = useCallback(() => {
    generateNewGame();
  }, [generateNewGame]);

  // 清除选中格子
  const clearCell = useCallback(() => {
    if (!selectedCell || isCompleted) return;

    const { row, col } = selectedCell;
    if (!board[row][col].isFixed) {
      setNumber(row, col, 0);
    }
  }, [selectedCell, isCompleted, board, setNumber]);

  // 时间计时器
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && !isCompleted) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, isCompleted]);

  // 初始化游戏
  useEffect(() => {
    generateNewGame();
  }, []);

  // 格式化时间显示
  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }, []);

  return {
    board,
    difficulty,
    selectedCell,
    isCompleted,
    hints,
    time: formatTime(time),
    rawTime: time,
    mistakes,
    isActive,
    setSelectedCell,
    setNumber,
    giveHint,
    checkBoard,
    resetGame,
    clearCell,
    generateNewGame,
    setDifficulty: (newDifficulty: SudokuDifficulty) => {
      generateNewGame(newDifficulty);
    },
  };
}
