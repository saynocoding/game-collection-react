import { useCallback } from "react";
import { type HuarongPiece, type Position } from "../../types";
import { HUARONG_PIECES } from "../../config";
import { useGameState } from "../useGameState";
import { useAudio } from "../useAudio.tsx";

interface HuarongGameData {
  pieces: HuarongPiece[];
  selectedPiece: HuarongPiece | null;
  moves: number;
  gameWon: boolean;
  showBackupControls: boolean;
}

export function useHuarong() {
  const { playSlide, playWin, playClick, playNewGame } = useAudio();

  const initialGameData: HuarongGameData = {
    pieces: [...HUARONG_PIECES],
    selectedPiece: null,
    moves: 0,
    gameWon: false,
    showBackupControls: false,
  };

  const gameState = useGameState(initialGameData);

  // 检查两个矩形是否重叠
  const rectanglesOverlap = useCallback(
    (
      x1: number,
      y1: number,
      w1: number,
      h1: number,
      x2: number,
      y2: number,
      w2: number,
      h2: number
    ): boolean => {
      return !(
        x1 >= x2 + w2 ||
        x2 >= x1 + w1 ||
        y1 >= y2 + h2 ||
        y2 >= y1 + h1
      );
    },
    []
  );

  // 检查棋子是否可以移动到指定位置
  const canMovePiece = useCallback(
    (piece: HuarongPiece, newX: number, newY: number): boolean => {
      if (
        newX < 0 ||
        newY < 0 ||
        newX + piece.width > 4 ||
        newY + piece.height > 5
      ) {
        return false;
      }

      for (let otherPiece of gameState.gameData.pieces) {
        if (otherPiece.id === piece.id) continue;

        if (
          rectanglesOverlap(
            newX,
            newY,
            piece.width,
            piece.height,
            otherPiece.x,
            otherPiece.y,
            otherPiece.width,
            otherPiece.height
          )
        ) {
          return false;
        }
      }

      return true;
    },
    [gameState.gameData.pieces, rectanglesOverlap]
  );

  // 获取棋子可能的移动位置
  const getPossibleMoves = useCallback(
    (piece: HuarongPiece): Position[] => {
      const moves: Position[] = [];
      const directions = [
        { dx: 0, dy: -1 }, // up
        { dx: 0, dy: 1 }, // down
        { dx: -1, dy: 0 }, // left
        { dx: 1, dy: 0 }, // right
      ];

      for (let direction of directions) {
        let steps = 1;
        while (steps <= 3) {
          // 最多移动3格
          const newX = piece.x + direction.dx * steps;
          const newY = piece.y + direction.dy * steps;

          if (canMovePiece(piece, newX, newY)) {
            moves.push({ x: newX, y: newY });
            steps++;
          } else {
            break;
          }
        }
      }

      return moves;
    },
    [canMovePiece]
  );

  // 移动棋子
  const movePiece = useCallback(
    (piece: HuarongPiece, newX: number, newY: number) => {
      if (!canMovePiece(piece, newX, newY)) return false;

      const updatedPieces = gameState.gameData.pieces.map((p) =>
        p.id === piece.id ? { ...p, x: newX, y: newY } : p
      );

      const newMoves = gameState.gameData.moves + 1;
      playSlide();

      gameState.updateGameData({
        pieces: updatedPieces,
        moves: newMoves,
        selectedPiece: null,
      });

      // 检查胜利条件 (曹操到达底部中间位置)
      const caocao = updatedPieces.find((p) => p.id === "caocao");
      if (caocao && caocao.x === 1 && caocao.y === 3) {
        gameState.updateGameData({ gameWon: true });
        gameState.endGame(true);
        playWin();
      }

      return true;
    },
    [canMovePiece, gameState, playSlide, playWin]
  );

  // 选择棋子
  const selectPiece = useCallback(
    (piece: HuarongPiece | null) => {
      if (gameState.gameData.gameWon) return;

      playClick();
      gameState.updateGameData({
        selectedPiece:
          piece && gameState.gameData.selectedPiece?.id === piece.id
            ? null
            : piece,
      });
    },
    [gameState, playClick]
  );

  // 取消选择
  const deselectPiece = useCallback(() => {
    gameState.updateGameData({ selectedPiece: null });
  }, [gameState]);

  // 方向键移动
  const movePieceInDirection = useCallback(
    (direction: "up" | "down" | "left" | "right") => {
      const piece = gameState.gameData.selectedPiece;
      if (!piece) return;

      const directions = {
        up: { dx: 0, dy: -1 },
        down: { dx: 0, dy: 1 },
        left: { dx: -1, dy: 0 },
        right: { dx: 1, dy: 0 },
      };

      const dir = directions[direction];
      const newX = piece.x + dir.dx;
      const newY = piece.y + dir.dy;

      movePiece(piece, newX, newY);
    },
    [gameState.gameData.selectedPiece, movePiece]
  );

  // 重置游戏
  const resetGame = useCallback(() => {
    playNewGame();
    gameState.resetGame(initialGameData);
  }, [gameState, playNewGame, initialGameData]);

  // 打乱棋子
  const shufflePieces = useCallback(() => {
    // 简单的打乱算法 - 随机交换位置
    const shuffled = [...gameState.gameData.pieces];
    for (let i = 0; i < 10; i++) {
      const randomPiece = shuffled[Math.floor(Math.random() * shuffled.length)];
      const possibleMoves = getPossibleMoves(randomPiece);
      if (possibleMoves.length > 0) {
        const randomMove =
          possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        const pieceIndex = shuffled.findIndex((p) => p.id === randomPiece.id);
        shuffled[pieceIndex] = {
          ...randomPiece,
          x: randomMove.x,
          y: randomMove.y,
        };
      }
    }

    gameState.updateGameData({
      pieces: shuffled,
      moves: 0,
      selectedPiece: null,
      gameWon: false,
    });
    playClick();
  }, [gameState, getPossibleMoves, playClick]);

  // 切换备用控制
  const toggleBackupControls = useCallback(() => {
    gameState.updateGameData({
      showBackupControls: !gameState.gameData.showBackupControls,
    });
  }, [gameState]);

  return {
    ...gameState,
    canMovePiece,
    getPossibleMoves,
    movePiece,
    selectPiece,
    deselectPiece,
    movePieceInDirection,
    resetGame,
    shufflePieces,
    toggleBackupControls,
  };
}
