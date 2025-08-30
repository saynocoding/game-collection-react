import { useNavigate } from "react-router-dom";
import { useAudio } from "../../hooks/useAudio.tsx";
import { type GameInfo } from "../../types";
import "./GameCard.css";

interface GameCardProps {
  game: GameInfo;
}

export default function GameCard({ game }: GameCardProps) {
  const navigate = useNavigate();
  const { playClick } = useAudio();

  const handleClick = () => {
    playClick();
    navigate(game.path);
  };

  return (
    <button
      className={`game-card ${game.id}`}
      onClick={handleClick}
      style={{ background: game.gradient }}
    >
      <div className="game-title">{game.name}</div>
      <div className="game-desc">
        {game.englishName}
        <br />
        {game.description}
      </div>
    </button>
  );
}
