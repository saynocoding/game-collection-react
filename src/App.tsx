import { Outlet } from "react-router-dom";
import { AudioProvider } from "./hooks/useAudio.tsx";
import { NotificationProvider } from "./hooks/useNotification.tsx";
import NotificationContainer from "./components/common/NotificationContainer";
import "./App.css";

function App() {
  return (
    <AudioProvider>
      <NotificationProvider>
        <div className="app">
          <Outlet />
          <NotificationContainer />
        </div>
      </NotificationProvider>
    </AudioProvider>
  );
}

export default App;
