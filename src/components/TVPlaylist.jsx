// src/components/TVPlaylist.jsx
import React, { useState, useEffect, useRef } from "react";
import db, { LOGO_URL } from "../utils/database";
import { renderMedia } from "../utils/media";

export default function TVPlaylist({ setView }) {
  const [playlist, setPlaylist] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [qrSettings, setQrSettings] = useState({});
  const [playlistSettings, setPlaylistSettings] = useState({ orientation: "horizontal", defaultTime: 7 });
  const [progressWidth, setProgressWidth] = useState(0);

  const progressIntervalRef = useRef(null);
  const slideTimeoutRef = useRef(null);
  const startTimeRef = useRef(0);
  const remainingTimeRef = useRef(0);

  // Load configs from LocalStorage
  const loadData = () => {
    db.init(); // Refresh memory values
    const activeItems = db.getPlaylist().filter(item => item.active);
    setPlaylist(activeItems);
    setQrSettings(db.getQRCodeSettings());
    setPlaylistSettings(db.data.playlistSettings || { orientation: "horizontal", defaultTime: 7 });
  };

  useEffect(() => {
    loadData();

    // Event listener for tab storage sync
    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearTimeout(slideTimeoutRef.current);
      clearInterval(progressIntervalRef.current);
    };
  }, []);

  // Slide loops management
  useEffect(() => {
    if (playlist.length === 0) return;

    const currentItem = playlist[currentIdx];
    const duration = (currentItem?.time || playlistSettings.defaultTime || 7) * 1000;
    
    setProgressWidth(0);
    remainingTimeRef.current = duration;

    if (isPlaying) {
      startSlideTimer(duration);
    } else {
      clearTimeout(slideTimeoutRef.current);
      clearInterval(progressIntervalRef.current);
    }

    return () => {
      clearTimeout(slideTimeoutRef.current);
      clearInterval(progressIntervalRef.current);
    };
  }, [currentIdx, isPlaying, playlist, playlistSettings]);

  const startSlideTimer = (duration) => {
    clearTimeout(slideTimeoutRef.current);
    clearInterval(progressIntervalRef.current);

    startTimeRef.current = Date.now();

    slideTimeoutRef.current = setTimeout(() => {
      handleNext();
    }, remainingTimeRef.current);

    // Progress Bar Indicator rendering
    const totalSteps = 100;
    const intervalMs = remainingTimeRef.current / totalSteps;
    let step = 0;

    progressIntervalRef.current = setInterval(() => {
      step++;
      const percent = (step / totalSteps) * 100;
      setProgressWidth(percent);
      if (step >= totalSteps) {
        clearInterval(progressIntervalRef.current);
      }
    }, intervalMs);
  };

  const pauseSlideTimer = () => {
    clearTimeout(slideTimeoutRef.current);
    clearInterval(progressIntervalRef.current);
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current -= elapsed;
    if (remainingTimeRef.current < 0) remainingTimeRef.current = 0;
  };

  const handleNext = () => {
    if (playlist.length === 0) return;
    setCurrentIdx(prev => (prev + 1) % playlist.length);
  };

  const handlePrev = () => {
    if (playlist.length === 0) return;
    setCurrentIdx(prev => (prev - 1 + playlist.length) % playlist.length);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pauseSlideTimer();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  // Build QR Code pointing to registration flow
  const getQRCodeUrl = () => {
    const targetUrl = window.location.origin + window.location.pathname + "?view=cadastro";
    const size = qrSettings.size || 180;
    const color = qrSettings.color ? qrSettings.color.replace("#", "") : "12355B";
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&color=${color}&data=${encodeURIComponent(targetUrl)}`;
  };

  // Safe SVG Injector helper
  const renderSlideContent = (item) => {
    if (!item) return null;
    if (item.type === "video") {
      return (
        <div className="position-relative w-100 h-100">
          <img src={item.url} alt="Video simulator" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div className="position-absolute top-50 start-50 translate-middle bg-dark bg-opacity-75 p-3 rounded-circle text-white">
            <i className="fas fa-play fa-2x"></i>
          </div>
        </div>
      );
    }
    return renderMedia(item.url, { width: "100%", height: "100%", objectFit: "cover" });
  };

  const getQRPositionClass = () => {
    switch (qrSettings.position) {
      case "top-left": return "qr-pos-top-left";
      case "top-right": return "qr-pos-top-right";
      case "bottom-left": return "qr-pos-bottom-left";
      case "center": return "qr-pos-center";
      default: return "qr-pos-bottom-right";
    }
  };

  const orientation = playlistSettings.orientation || "horizontal";

  return (
    <div className="tv-vertical-wrapper" id="tvWrapper">
      <div className={`tv-container ${orientation === "vertical" ? "vertical-layout" : ""}`} id="tvContainer">
        
        {/* Orientation Badge */}
        <div className={`tv-layout-badge ${orientation === "vertical" ? "bg-warning text-dark" : "bg-primary"}`}>
          Modo TV: {orientation === "vertical" ? "Vertical (Retrato)" : "Horizontal (Paisagem)"}
        </div>

        {/* Video progress indicator line */}
        <div 
          className="tv-video-indicator" 
          style={{ width: `${progressWidth}%`, transition: isPlaying ? "width 0.1s linear" : "none" }}
        />

        {/* Slides Viewport */}
        <div className="tv-playlist-viewport" id="playlistViewport">
          {playlist.length === 0 ? (
            <div className="tv-slide active">
              <div className="text-center text-white py-5">
                <i className="fas fa-exclamation-triangle fa-2x mb-3 text-warning"></i>
                <h3>Nenhum conteúdo ativo na playlist.</h3>
              </div>
            </div>
          ) : (
            playlist.map((item, idx) => (
              <div key={item.id} className={`tv-slide ${idx === currentIdx ? "active" : ""}`}>
                {renderSlideContent(item)}
              </div>
            ))
          )}
        </div>

        {/* Dynamic QR Code Card Overlay */}
        {qrSettings.active && (
          <div 
            className={`qr-floating-card ${getQRPositionClass()}`} 
            onClick={() => setView("cadastro")}
            style={{
              borderColor: qrSettings.color || "#12355B",
              borderWidth: `${qrSettings.border || 4}px`
            }}
          >
            <div className="qr-text-top">{qrSettings.topText || "PARTICIPE"}</div>
            
            <div className="position-relative d-flex justify-content-center align-items-center">
              <img 
                src={getQRCodeUrl()} 
                alt="QR Code" 
                className="qr-image" 
                width={qrSettings.size || 180} 
                height={qrSettings.size || 180} 
              />
              {qrSettings.logoUrl && (
                <div className="qr-logo-overlay">
                  <img src={qrSettings.logoUrl} alt="Logo overlay" />
                </div>
              )}
            </div>

            <div className="qr-text-bottom-container">
              {qrSettings.bottomText ? (
                qrSettings.bottomText.split("\n").map((line, idx) => (
                  <div key={idx} className={idx === 0 ? "qr-text-bottom-line highlight" : "qr-text-bottom-line"}>
                    {line}
                  </div>
                ))
              ) : (
                <>
                  <div className="qr-text-bottom-line highlight">Escaneie o QR Code</div>
                  <div className="qr-text-bottom-line">Participe dos Sorteios</div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Media Controls overlay */}
        <div className="tv-controls-panel">
          <button className="tv-control-btn" onClick={handlePrev} title="Anterior">
            <i className="fas fa-backward"></i>
          </button>
          <button className="tv-control-btn" onClick={togglePlayPause} title={isPlaying ? "Pausar" : "Reproduzir"}>
            <i className={`fas ${isPlaying ? "fa-pause" : "fa-play"}`}></i>
          </button>
          <button className="tv-control-btn" onClick={handleNext} title="Próximo">
            <i className="fas fa-forward"></i>
          </button>
          <div className="vr mx-2 bg-white opacity-25" />
          <button className="tv-control-btn" onClick={() => setView("admin")} title="Configurações (Admin)">
            <i className="fas fa-cog"></i>
          </button>
        </div>

      </div>
    </div>
  );
}
