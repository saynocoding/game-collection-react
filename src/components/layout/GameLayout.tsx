import { type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAudio } from "../../hooks/useAudio.tsx";
import "./GameLayout.css";

interface GameLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
  headerActions?: ReactNode;
}

export default function GameLayout({
  title,
  subtitle,
  children,
  onBack,
  headerActions,
}: GameLayoutProps) {
  const navigate = useNavigate();
  const { playClick } = useAudio();

  const handleBack = () => {
    playClick();
    if (onBack) {
      onBack();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="game-layout">
      <header className="game-navbar">
        <div className="navbar-content">
          <button
            className="nav-back-btn"
            onClick={handleBack}
            aria-label="返回"
          >
            <svg
              className="back-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M19 12H5M12 19l-7-7 7-7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="nav-title-area">
            <h1 className="nav-title">{title}</h1>
            {subtitle && <p className="nav-subtitle">{subtitle}</p>}
          </div>

          <div className="nav-actions">
            {headerActions || <div className="nav-spacer" />}
          </div>
        </div>
      </header>

      <main className="game-main">
        <div className="game-content-wrapper">{children}</div>
      </main>
    </div>
  );
}
