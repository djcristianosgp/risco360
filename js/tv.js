// js/tv.js

document.addEventListener("DOMContentLoaded", () => {
  const playlistViewport = document.getElementById("playlistViewport");
  const videoIndicator = document.getElementById("videoIndicator");
  const qrFloatingCard = document.getElementById("qrFloatingCard");
  const qrCodeImg = document.getElementById("qrCodeImg");
  const qrLogoOverlay = document.getElementById("qrLogoOverlay");
  const qrTextTop = document.getElementById("qrTextTop");
  const qrTextBottom = document.getElementById("qrTextBottom");
  const btnPrev = document.getElementById("btnPrev");
  const btnPlayPause = document.getElementById("btnPlayPause");
  const btnNext = document.getElementById("btnNext");
  const playPauseIcon = document.getElementById("playPauseIcon");
  const tvContainer = document.getElementById("tvContainer");
  const tvWrapper = document.getElementById("tvWrapper");
  const layoutBadge = document.getElementById("layoutBadge");

  let playlist = [];
  let currentIdx = 0;
  let isPlaying = true;
  let slideTimeout = null;
  let slideStartTime = 0;
  let slideDuration = 0;
  let remainingTime = 0;
  let progressInterval = null;

  // Render QR Code based on config
  function updateQRCode() {
    const settings = window.RiscoDB.getQRCodeSettings();
    if (!settings.active) {
      qrFloatingCard.style.display = "none";
      return;
    }
    qrFloatingCard.style.display = "flex";

    // 1. Position
    qrFloatingCard.className = "qr-floating-card"; // reset
    if (settings.position === "top-left") qrFloatingCard.classList.add("qr-pos-top-left");
    else if (settings.position === "top-right") qrFloatingCard.classList.add("qr-pos-top-right");
    else if (settings.position === "bottom-left") qrFloatingCard.classList.add("qr-pos-bottom-left");
    else if (settings.position === "center") qrFloatingCard.classList.add("qr-pos-center");
    else qrFloatingCard.classList.add("qr-pos-bottom-right"); // default

    // 2. Styling
    qrFloatingCard.style.borderColor = settings.color;
    qrFloatingCard.style.borderWidth = `${settings.border || 4}px`;
    
    // 3. Texts
    qrTextTop.textContent = settings.topText || "GANHE BRINDES EXCLUSIVOS";
    
    if (settings.bottomText) {
      const lines = settings.bottomText.split("\n");
      qrTextBottom.innerHTML = lines.map((line, idx) => {
        const cls = idx === 0 ? "qr-text-bottom-line highlight" : "qr-text-bottom-line";
        return `<div class="${cls}">${line}</div>`;
      }).join("");
    } else {
      qrTextBottom.innerHTML = `
        <div class="qr-text-bottom-line highlight">Escaneie o QR Code</div>
        <div class="qr-text-bottom-line">Cadastre-se & Participe</div>
        <div class="qr-text-bottom-line text-success-green">Ganhe Brindes e Prêmios!</div>
      `;
    }

    // 4. Generate QR Code API URL pointing to registration flow
    const baseRegUrl = window.location.href.replace("index.html", "") + "pages/cadastro.html";
    const qrColor = settings.color ? settings.color.replace("#", "") : "12355B";
    const qrSize = settings.size || 180;
    
    qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&color=${qrColor}&data=${encodeURIComponent(baseRegUrl)}`;
    qrCodeImg.width = qrSize;
    qrCodeImg.height = qrSize;

    // 5. Logo
    if (settings.logoUrl) {
      qrLogoOverlay.style.display = "flex";
      qrLogoOverlay.querySelector("i").className = "fas fa-shield-alt"; // default backup or customizable logo
      qrLogoOverlay.querySelector("i").style.color = settings.color;
    } else {
      qrLogoOverlay.style.display = "none";
    }
  }

  // Load Playlist from Storage
  function loadPlaylist() {
    playlist = window.RiscoDB.getPlaylist().filter(item => item.active);
    if (playlist.length === 0) {
      playlistViewport.innerHTML = `
        <div class="tv-slide active">
          <div class="text-center text-white py-5">
            <i class="fas fa-exclamation-triangle fa-2x mb-3 text-warning"></i>
            <h3>Nenhum conteúdo ativo na playlist.</h3>
          </div>
        </div>
      `;
      return;
    }

    // Render slides
    playlistViewport.innerHTML = "";
    playlist.forEach((item, idx) => {
      const slide = document.createElement("div");
      slide.className = `tv-slide ${idx === 0 ? "active" : ""}`;
      slide.setAttribute("data-id", item.id);
      
      // If svg code or image url
      if (item.url.startsWith("<svg") || item.url.startsWith("data:image/svg+xml")) {
        // Safe injection of data-url SVG or raw SVG
        if (item.url.startsWith("data:image/svg+xml;utf8,")) {
          const rawSvg = decodeURIComponent(item.url.replace("data:image/svg+xml;utf8,", ""));
          slide.innerHTML = rawSvg;
        } else {
          slide.innerHTML = item.url;
        }
      } else {
        // Ordinary Image or Video Simulator
        if (item.type === "video") {
          slide.innerHTML = `<img src="${item.url}" alt="Video slide simulation"><div class="position-absolute top-50 start-50 translate-middle bg-dark bg-opacity-75 p-3 rounded-circle text-white"><i class="fas fa-play fa-2x"></i></div>`;
        } else {
          slide.innerHTML = `<img src="${item.url}" alt="Playlist image">`;
        }
      }
      
      playlistViewport.appendChild(slide);
    });

    currentIdx = 0;
    showSlide(currentIdx);
  }

  // Handle Display Layout Orientation
  function updateLayout() {
    const dbData = JSON.parse(localStorage.getItem("risco360_db"));
    const orientation = dbData && dbData.playlistSettings ? dbData.playlistSettings.orientation : "horizontal";
    
    if (orientation === "vertical") {
      tvContainer.classList.add("vertical-layout");
      layoutBadge.textContent = "Modo TV: Vertical (Retrato)";
      layoutBadge.className = "tv-layout-badge bg-warning text-dark";
    } else {
      tvContainer.classList.remove("vertical-layout");
      layoutBadge.textContent = "Modo TV: Horizontal (Paisagem)";
      layoutBadge.className = "tv-layout-badge bg-primary";
    }
  }

  // Display Slide
  function showSlide(index) {
    if (playlist.length === 0) return;
    
    // Deactivate current active slide
    const slides = playlistViewport.querySelectorAll(".tv-slide");
    slides.forEach(s => s.classList.remove("active"));
    
    // Activate new slide
    slides[index].classList.add("active");
    
    // Setup durations
    const item = playlist[index];
    slideDuration = (item.time || 5) * 1000;
    remainingTime = slideDuration;
    
    resetProgress();
    
    if (isPlaying) {
      startSlideTimer();
    }
  }

  function startSlideTimer() {
    clearTimeout(slideTimeout);
    slideStartTime = Date.now();
    
    slideTimeout = setTimeout(() => {
      nextSlide();
    }, remainingTime);

    // Progress Bar Indicator animation
    animateProgress();
  }

  function pauseSlideTimer() {
    clearTimeout(slideTimeout);
    clearInterval(progressInterval);
    remainingTime -= (Date.now() - slideStartTime);
    if (remainingTime < 0) remainingTime = 0;
  }

  function resetProgress() {
    clearInterval(progressInterval);
    videoIndicator.style.transition = "none";
    videoIndicator.style.width = "0%";
  }

  function animateProgress() {
    clearInterval(progressInterval);
    const startWidth = parseFloat(videoIndicator.style.width) || 0;
    const totalSteps = 100;
    const intervalMs = slideDuration / totalSteps;
    let step = (startWidth / 100) * totalSteps;

    videoIndicator.style.transition = `width ${intervalMs}ms linear`;
    
    progressInterval = setInterval(() => {
      if (!isPlaying) {
        clearInterval(progressInterval);
        return;
      }
      step++;
      const w = (step / totalSteps) * 100;
      videoIndicator.style.width = `${Math.min(w, 100)}%`;
      if (step >= totalSteps) {
        clearInterval(progressInterval);
      }
    }, intervalMs);
  }

  function nextSlide() {
    if (playlist.length === 0) return;
    currentIdx = (currentIdx + 1) % playlist.length;
    showSlide(currentIdx);
  }

  function prevSlide() {
    if (playlist.length === 0) return;
    currentIdx = (currentIdx - 1 + playlist.length) % playlist.length;
    showSlide(currentIdx);
  }

  // Bind Buttons
  btnPlayPause.addEventListener("click", () => {
    if (isPlaying) {
      isPlaying = false;
      playPauseIcon.className = "fas fa-play";
      btnPlayPause.title = "Reproduzir";
      pauseSlideTimer();
    } else {
      isPlaying = true;
      playPauseIcon.className = "fas fa-pause";
      btnPlayPause.title = "Pausar";
      startSlideTimer();
    }
  });

  btnNext.addEventListener("click", nextSlide);
  btnPrev.addEventListener("click", prevSlide);

  // QR Code click navigation (simulate scan)
  qrFloatingCard.addEventListener("click", () => {
    window.location.href = "pages/cadastro.html";
  });

  // Watch for dynamic updates from admin panel in other tabs
  window.addEventListener("storage", () => {
    // Reload local DB inst
    window.RiscoDB.init();
    updateQRCode();
    updateLayout();
    loadPlaylist();
  });

  // Initial runs
  updateQRCode();
  updateLayout();
  loadPlaylist();
});
