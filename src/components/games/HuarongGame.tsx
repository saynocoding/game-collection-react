import React, { useRef, useEffect, useState, useCallback } from "react";
import GameLayout from "../layout/GameLayout";
import { useHuarong } from "../../hooks/games/useHuarong";
import { useNotification } from "../../hooks/useNotification.tsx";
import { type HuarongPiece } from "../../types";
import "./HuarongGame.css";

export default function HuarongGame() {
  const gameHook = useHuarong();
  const { showNotification } = useNotification();
  const boardRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    draggedPiece: HuarongPiece;
    startPos: { x: number; y: number };
    currentPos: { x: number; y: number };
  } | null>(null);

  const {
    gameData,
    selectPiece,
    movePiece,
    movePieceInDirection,
    resetGame,
    shufflePieces,
    toggleBackupControls,
    getPossibleMoves,
  } = gameHook;

  const { pieces, selectedPiece, moves, gameWon, showBackupControls } =
    gameData;

  useEffect(() => {
    if (gameWon) {
      showNotification(
        `恭喜过关！用了 ${moves} 步完成游戏！`,
        "success",
        "🎉 胜利"
      );
    }
  }, [gameWon, moves, showNotification]);

  // 手势拖拽事件处理
  const handleTouchStart = useCallback(
    (e: React.TouchEvent, piece: HuarongPiece) => {
      e.preventDefault();
      const touch = e.touches[0];
      setDragState({
        isDragging: true,
        draggedPiece: piece,
        startPos: { x: touch.clientX, y: touch.clientY },
        currentPos: { x: touch.clientX, y: touch.clientY },
      });
      selectPiece(piece);
    },
    [selectPiece]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!dragState?.isDragging) return;
      e.preventDefault();
      const touch = e.touches[0];
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentPos: { x: touch.clientX, y: touch.clientY },
            }
          : null
      );
    },
    [dragState]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!dragState?.isDragging || !boardRef.current) {
        setDragState(null);
        return;
      }

      e.preventDefault();
      // Calculate cell dimensions for potential use in drag calculations
      // const rect = boardRef.current.getBoundingClientRect();
      // const cellWidth = (rect.width - 20) / 4;
      // const cellHeight = (rect.height - 20) / 5;

      const deltaX = dragState.currentPos.x - dragState.startPos.x;
      const deltaY = dragState.currentPos.y - dragState.startPos.y;

      // 判断拖拽方向
      const threshold = 30; // 最小拖拽距离
      if (Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold) {
        let direction = "";
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          direction = deltaX > 0 ? "right" : "left";
        } else {
          direction = deltaY > 0 ? "down" : "up";
        }

        // 移动棋子
        movePieceInDirection(direction as "up" | "down" | "left" | "right");
      }

      setDragState(null);
    },
    [dragState, movePieceInDirection]
  );

  // 鼠标拖拽事件处理
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, piece: HuarongPiece) => {
      e.preventDefault();
      setDragState({
        isDragging: true,
        draggedPiece: piece,
        startPos: { x: e.clientX, y: e.clientY },
        currentPos: { x: e.clientX, y: e.clientY },
      });
      selectPiece(piece);
    },
    [selectPiece]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragState?.isDragging) return;
      e.preventDefault();
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              currentPos: { x: e.clientX, y: e.clientY },
            }
          : null
      );
    },
    [dragState]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (!dragState?.isDragging || !boardRef.current) {
        setDragState(null);
        return;
      }

      e.preventDefault();
      const deltaX = dragState.currentPos.x - dragState.startPos.x;
      const deltaY = dragState.currentPos.y - dragState.startPos.y;

      const threshold = 30;
      if (Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold) {
        let direction = "";
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          direction = deltaX > 0 ? "right" : "left";
        } else {
          direction = deltaY > 0 ? "down" : "up";
        }

        movePieceInDirection(direction as "up" | "down" | "left" | "right");
      }

      setDragState(null);
    },
    [dragState, movePieceInDirection]
  );

  const handleBoardClick = (e: React.MouseEvent) => {
    if (!selectedPiece || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const cellWidth = (rect.width - 16) / 4; // 与渲染函数保持一致
    const cellHeight = (rect.height - 16) / 5;

    const x = Math.floor((e.clientX - rect.left - 8) / cellWidth);
    const y = Math.floor((e.clientY - rect.top - 8) / cellHeight);

    const possibleMoves = getPossibleMoves(selectedPiece);
    const clickedMove = possibleMoves.find(
      (move) => move.x === x && move.y === y
    );

    if (clickedMove) {
      movePiece(selectedPiece, x, y);
    }
  };

  const renderPieces = () => {
    if (!boardRef.current) return null;

    const rect = boardRef.current.getBoundingClientRect();
    const cellWidth = (rect.width - 16) / 4; // 考虑减少的边框宽度
    const cellHeight = (rect.height - 16) / 5;

    return pieces.map((piece) => {
      const isDragged = dragState?.draggedPiece?.id === piece.id;
      let transform = "";

      if (isDragged && dragState) {
        const deltaX = dragState.currentPos.x - dragState.startPos.x;
        const deltaY = dragState.currentPos.y - dragState.startPos.y;
        transform = `translate(${deltaX}px, ${deltaY}px)`;
      }

      return (
        <div
          key={piece.id}
          className={`piece ${piece.class} ${
            selectedPiece?.id === piece.id ? "selected" : ""
          } ${isDragged ? "dragging" : ""}`}
          style={{
            width: piece.width * cellWidth - 4,
            height: piece.height * cellHeight - 4,
            left: piece.x * cellWidth + 8, // 调整偏移量
            top: piece.y * cellHeight + 8,
            transform,
            zIndex: isDragged ? 20 : undefined,
          }}
          onTouchStart={(e) => handleTouchStart(e, piece)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={(e) => handleMouseDown(e, piece)}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={() => selectPiece(piece)}
        >
          {piece.name}
        </div>
      );
    });
  };

  const controlSection = (
    <div className="control-section">
      <div className="primary-controls">
        <button className="btn" onClick={resetGame}>
          重新开始
        </button>
        <button className="btn" onClick={shufflePieces}>
          打乱
        </button>
      </div>
      <div className="status-info">
        <div className="moves-counter">步数: {moves}</div>
      </div>
    </div>
  );

  const instructions = (
    <div className="game-instructions">
      <div className="drag-instructions">
        👆 点击选择棋子，拖拽移动棋子，或点击目标位置
        <br />
        <button className="backup-controls-btn" onClick={toggleBackupControls}>
          {showBackupControls ? "隐藏" : "显示"}方向按键
        </button>
      </div>

      {showBackupControls && (
        <div className="direction-controls">
          <div></div>
          <button
            className="direction-btn"
            onClick={() => movePieceInDirection("up")}
            disabled={!selectedPiece}
          >
            ↑
          </button>
          <div></div>
          <button
            className="direction-btn"
            onClick={() => movePieceInDirection("left")}
            disabled={!selectedPiece}
          >
            ←
          </button>
          <button className="direction-btn" onClick={() => selectPiece(null!)}>
            ✕
          </button>
          <button
            className="direction-btn"
            onClick={() => movePieceInDirection("right")}
            disabled={!selectedPiece}
          >
            →
          </button>
          <div></div>
          <button
            className="direction-btn"
            onClick={() => movePieceInDirection("down")}
            disabled={!selectedPiece}
          >
            ↓
          </button>
          <div></div>
        </div>
      )}
    </div>
  );

  return (
    <GameLayout title="华容道" subtitle="Huarong Pass">
      {instructions}
      {controlSection}

      <div className="game-board-container">
        <div ref={boardRef} className="game-board" onClick={handleBoardClick}>
          {renderPieces()}
        </div>
      </div>
    </GameLayout>
  );
}
