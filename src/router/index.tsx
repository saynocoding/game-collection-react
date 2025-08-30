import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import HomePage from "../pages/HomePage";
import HuarongGame from "../components/games/HuarongGame";
import GomokuGame from "../components/games/GomokuGame";
import SudokuGame from "../components/games/SudokuGame";
import Game2048 from "../components/games/Game2048";
import IdiomGame from "../components/games/IdiomGame";
import MathGame from "../components/games/MathGame";
import MathMagicGame from "../components/games/MathMagicGame";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "games/huarong",
        element: <HuarongGame />,
      },
      {
        path: "games/gomoku",
        element: <GomokuGame />,
      },
      {
        path: "games/sudoku",
        element: <SudokuGame />,
      },
      {
        path: "games/2048",
        element: <Game2048 />,
      },
      {
        path: "games/idiom",
        element: <IdiomGame />,
      },
      {
        path: "games/math",
        element: <MathGame />,
      },
      {
        path: "games/math-magic",
        element: <MathMagicGame />,
      },
    ],
  },
]);
