// src/App.jsx
import React, { useState, useEffect } from "react";
import TVPlaylist from "./components/TVPlaylist";
import CadastroWizard from "./components/CadastroWizard";
import AdminPortal from "./components/AdminPortal";
import "./App.css";

function App() {
  const [view, setView] = useState("tv");

  // Synchronize view state from browser query parameters (?view=tv|cadastro|admin)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialView = params.get("view") || "tv";
    setView(initialView);

    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      setView(currentParams.get("view") || "tv");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSetView = (newView) => {
    setView(newView);
    const url = new URL(window.location.href);
    url.searchParams.set("view", newView);
    window.history.pushState({}, "", url.toString());
  };

  return (
    <div className="app-root-container">
      {view === "tv" && <TVPlaylist setView={handleSetView} />}
      {view === "cadastro" && <CadastroWizard setView={handleSetView} />}
      {view === "admin" && <AdminPortal setView={handleSetView} />}
    </div>
  );
}

export default App;
