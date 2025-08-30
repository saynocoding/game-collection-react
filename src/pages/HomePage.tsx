import { useAudio } from "../hooks/useAudio.tsx";
import GameCard from "../components/common/GameCard";
import { GAMES } from "../config";
import "./HomePage.css";

export default function HomePage() {
  const {
    toggleSound,
    setMasterVolume,
    isSoundEnabled,
    getMasterVolume,
    playClick,
  } = useAudio();

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseInt(e.target.value) / 100;
    setMasterVolume(volume);
    playClick();
  };

  const handleSoundToggle = () => {
    toggleSound();
  };

  return (
    <div className="home-page">
      <div className="game-selection">
        <h1 className="main-title">益智游戏合集</h1>
        <p className="main-subtitle">Puzzle Games Collection - 离线益智游戏</p>

        <div className="games-grid">
          {GAMES.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>

        <div className="audio-controls">
          <button
            className={`audio-btn ${!isSoundEnabled() ? "muted" : ""}`}
            onClick={handleSoundToggle}
            title={isSoundEnabled() ? "切换音效" : "音效已关闭"}
          >
            {isSoundEnabled() ? "🔊" : "🔇"}
          </button>
          <div className="volume-control">
            <span className="volume-label">音量:</span>
            <input
              type="range"
              className="volume-slider"
              min="0"
              max="100"
              value={Math.round(getMasterVolume() * 100)}
              onChange={handleVolumeChange}
            />
            <span className="volume-value">
              {Math.round(getMasterVolume() * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
