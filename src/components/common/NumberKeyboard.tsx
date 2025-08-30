import { useCallback } from "react";
import { useAudio } from "../../hooks/useAudio";
import "./NumberKeyboard.css";

interface NumberKeyboardProps {
  onNumberClick: (number: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onConfirm?: () => void;
  showNegative?: boolean;
  showDecimal?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function NumberKeyboard({
  onNumberClick,
  onBackspace,
  onClear,
  onConfirm,
  showNegative = false,
  showDecimal = false,
  disabled = false,
  className = "",
}: NumberKeyboardProps) {
  const { playClick } = useAudio();

  const handleNumberClick = useCallback(
    (number: string) => {
      if (disabled) return;
      playClick();
      onNumberClick(number);
    },
    [disabled, playClick, onNumberClick]
  );

  const handleBackspace = useCallback(() => {
    if (disabled) return;
    playClick();
    onBackspace();
  }, [disabled, playClick, onBackspace]);

  const handleClear = useCallback(() => {
    if (disabled) return;
    playClick();
    onClear();
  }, [disabled, playClick, onClear]);

  const handleConfirm = useCallback(() => {
    if (disabled || !onConfirm) return;
    playClick();
    onConfirm();
  }, [disabled, playClick, onConfirm]);

  const numbers = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
  ];

  return (
    <div
      className={`number-keyboard ${className} ${disabled ? "disabled" : ""}`}
    >
      <div className="keyboard-grid">
        {/* 数字按钮 */}
        {numbers.map((row, rowIndex) => (
          <div key={rowIndex} className="keyboard-row">
            {row.map((num) => (
              <button
                key={num}
                className="keyboard-btn number-btn"
                onClick={() => handleNumberClick(num)}
                disabled={disabled}
              >
                {num}
              </button>
            ))}
          </div>
        ))}

        {/* 底部功能行 */}
        <div className="keyboard-row bottom-row">
          {showNegative && (
            <button
              className="keyboard-btn function-btn"
              onClick={() => handleNumberClick("-")}
              disabled={disabled}
            >
              ±
            </button>
          )}

          <button
            className="keyboard-btn number-btn zero-btn"
            onClick={() => handleNumberClick("0")}
            disabled={disabled}
          >
            0
          </button>

          {showDecimal && (
            <button
              className="keyboard-btn function-btn"
              onClick={() => handleNumberClick(".")}
              disabled={disabled}
            >
              •
            </button>
          )}

          {!showNegative && !showDecimal && (
            <button
              className="keyboard-btn function-btn clear-btn"
              onClick={handleClear}
              disabled={disabled}
            >
              清空
            </button>
          )}
        </div>

        {/* 操作按钮行 */}
        <div className="keyboard-row action-row">
          <button
            className="keyboard-btn action-btn backspace-btn"
            onClick={handleBackspace}
            disabled={disabled}
          >
            ⌫
          </button>

          {onConfirm && (
            <button
              className="keyboard-btn action-btn confirm-btn"
              onClick={handleConfirm}
              disabled={disabled}
            >
              确认
            </button>
          )}

          {(showNegative || showDecimal) && (
            <button
              className="keyboard-btn action-btn clear-btn"
              onClick={handleClear}
              disabled={disabled}
            >
              清空
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
