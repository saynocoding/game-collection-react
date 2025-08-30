// 游戏相关类型定义
export interface GameInfo {
  id: string;
  name: string;
  englishName: string;
  description: string;
  path: string;
  gradient: string;
}

// 华容道游戏类型
export interface HuarongPiece {
  id: string;
  name: string;
  width: number;
  height: number;
  x: number;
  y: number;
  class: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface Move {
  piece: HuarongPiece;
  from: Position;
  to: Position;
}

// 五子棋游戏类型
export type GomokuPlayer = 1 | 2; // 1 for black, 2 for white
export type GomokuBoard = number[][];
export type GomokuDifficulty = "easy" | "medium" | "hard";

export interface GomokuMove {
  row: number;
  col: number;
  player: GomokuPlayer;
}

// 数独游戏类型
export interface SudokuCell {
  value: number;
  isFixed: boolean;
  isValid: boolean;
}

export type SudokuBoard = SudokuCell[][];
export type SudokuDifficulty = "easy" | "medium" | "hard" | "expert";

// 2048游戏类型
export type Game2048Board = number[][];
export type Game2048Mode = "classic" | "fast" | "hard";
export type Direction = "up" | "down" | "left" | "right";

export interface Game2048State {
  board: Game2048Board;
  score: number;
  bestScore: number;
  gameOver: boolean;
  won: boolean;
}

// 成语接龙游戏类型
export interface Idiom {
  text: string;
  meaning: string;
  pinyin?: string;
}

export interface IdiomGameState {
  currentIdiom: Idiom | null;
  options: Idiom[];
  score: number;
  streak: number;
  difficulty: "easy" | "medium" | "hard";
}

// 口算挑战游戏类型
export interface MathQuestion {
  question: string;
  answer: number;
  operation: "+" | "-"; // 只包含加减法
}

export interface MathGameState {
  currentQuestion: MathQuestion | null;
  score: number;
  timeLeft: number;
  difficulty: "easy" | "medium" | "hard";
  isPlaying: boolean;
  isPaused: boolean;
}

// 数学魔法游戏类型
export interface MathMagicState {
  level: number;
  stars: number;
  experience: number;
  mode: "learn" | "practice" | "challenge";
}

// 音频相关类型
export interface AudioSettings {
  soundEnabled: boolean;
  masterVolume: number;
}

// 游戏统计类型
export interface GameStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  bestScore: number;
  totalPlayTime: number;
}

// 通知类型
export interface Notification {
  id: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  duration?: number;
  title?: string;
}

// 模态框类型
export interface Modal {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
}
