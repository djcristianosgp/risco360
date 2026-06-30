// src/components/AdminPortal.jsx
import React, { useState, useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import db, { LOGO_URL } from "../utils/database";
import { renderMedia } from "../utils/media";

export default function AdminPortal({ setView }) {
  const [activePanel, setActivePanel] = useState("dashboard");
  const [theme, setTheme] = useState(localStorage.getItem("risco360_theme") || "light");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Database lists states
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [playlist, setPlaylist] = useState([]);
  const [brindes, setBrindes] = useState([]);
  const [raffles, setRaffles] = useState([]);
  const [whatsappGroups, setWhatsappGroups] = useState([]);
  const [companyInfo, setCompanyInfo] = useState({});
  const [qrSettings, setQrSettings] = useState({});

  // Filter States (Clientes)
  const [clientSearch, setClientSearch] = useState("");
  const [clientFilterState, setClientFilterState] = useState("");
  const [clientFilterSex, setClientFilterSex] = useState("");
  const [clientFilterProduct, setClientFilterProduct] = useState("");

  // CRUD Modal Form States
  const [selectedClient, setSelectedClient] = useState(null);
  
  const [productForm, setProductForm] = useState({ id: "", name: "", description: "", category: "", active: true, groupName: "", groupLink: "" });
  const [showProductModal, setShowProductModal] = useState(false);

  const [serviceForm, setServiceForm] = useState({ id: "", name: "", description: "", category: "", active: true, groupName: "", groupLink: "" });
  const [showServiceModal, setShowServiceModal] = useState(false);

  const [playlistForm, setPlaylistForm] = useState({ id: "", type: "image", url: "", time: 7, active: true });
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const [brindeForm, setBrindeForm] = useState({ id: "", name: "", category: "Brinde", totalQty: 50, remainingQty: 50, active: true });
  const [showBrindeModal, setShowBrindeModal] = useState(false);

  const [whatsappForm, setWhatsappForm] = useState({ id: "", name: "", link: "", active: true, related: [] });
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);

  // Sorteador states
  const [rafflePrizeId, setRafflePrizeId] = useState("");
  const [raffleState, setRaffleState] = useState("");
  const [raffleCity, setRaffleCity] = useState("");
  const [raffleProduct, setRaffleProduct] = useState("");
  const [raffleSex, setRaffleSex] = useState("");
  const [raffleRepeat, setRaffleRepeat] = useState(false);
  const [raffleCandidates, setRaffleCandidates] = useState([]);
  
  // Casino Spinning Animation states
  const [spinningBelt, setSpinningBelt] = useState([]);
  const [spinLeft, setSpinLeft] = useState(0);
  const [spinTransition, setSpinTransition] = useState("none");
  const [winningIndex, setWinningIndex] = useState(-1);
  const [isSpinning, setIsSpinning] = useState(false);

  // Toast notifications states
  const [toasts, setToasts] = useState([]);

  // Chart Canvas Refs
  const chartHoraRef = useRef(null);
  const chartProdRef = useRef(null);
  const chartGenRef = useRef(null);
  const chartAgeRef = useRef(null);
  const chartRelConvRef = useRef(null);
  const chartRelEstRef = useRef(null);

  // Active chart instances cache
  const chartInstancesRef = useRef({});

  // Trigger custom toast notification
  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  };

  const loadAllData = () => {
    db.init();
    setClients(db.getClients());
    setProducts(db.getProducts());
    setServices(db.getServices());
    setPlaylist(db.getPlaylist());
    setBrindes(db.getBrindes());
    setRaffles(db.getRaffles());
    setCompanyInfo(db.getCompany());
    setQrSettings(db.getQRCodeSettings());
    
    // Fallback WhatsApp groups setup
    if (!db.data.whatsappGroups) {
      db.data.whatsappGroups = [];
      db.getProducts().forEach(p => {
        if (p.whatsappGroup) {
          db.data.whatsappGroups.push({
            id: "wg_" + p.id,
            name: p.whatsappGroup.name,
            link: p.whatsappGroup.link,
            image: p.whatsappGroup.image,
            relatedProducts: [p.id],
            relatedServices: [],
            active: true
          });
        }
      });
      db.save();
    }
    setWhatsappGroups(db.data.whatsappGroups);
  };

  useEffect(() => {
    loadAllData();
    initTheme();

    const handleStorage = () => {
      loadAllData();
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      destroyAllCharts();
    };
  }, []);

  // Theme configuration
  const initTheme = () => {
    document.documentElement.setAttribute("data-theme", theme);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("risco360_theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    addToast(`Tema alterado para ${nextTheme === "dark" ? "Escuro" : "Claro"}`, "info");
  };

  // --- CHARTS TRIGGERS ---
  const destroyAllCharts = () => {
    Object.keys(chartInstancesRef.current).forEach(key => {
      if (chartInstancesRef.current[key]) {
        chartInstancesRef.current[key].destroy();
        chartInstancesRef.current[key] = null;
      }
    });
  };

  useEffect(() => {
    destroyAllCharts();
    if (activePanel === "dashboard") {
      renderDashboardCharts();
    } else if (activePanel === "relatorios") {
      renderReportsCharts();
    }
  }, [activePanel, clients, products, theme]);

  const renderDashboardCharts = () => {
    if (clients.length === 0) return;
    const gridColor = theme === "dark" ? "#334155" : "#E2E8F0";
    const labelColor = theme === "dark" ? "#94A3B8" : "#64748B";

    // 1. Cadastros por hora
    const hourData = Array(24).fill(0);
    clients.forEach(c => {
      if (c.dateJoined) hourData[new Date(c.dateJoined).getHours()]++;
    });
    const hoursLabels = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);

    if (chartHoraRef.current) {
      chartInstancesRef.current.hora = new Chart(chartHoraRef.current, {
        type: "line",
        data: {
          labels: hoursLabels.slice(8, 20),
          datasets: [{
            label: "Novos Cadastros",
            data: hourData.slice(8, 20),
            borderColor: "#2D6CDF",
            backgroundColor: "rgba(45, 108, 223, 0.1)",
            fill: true,
            tension: 0.4,
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: labelColor } },
            y: { grid: { color: gridColor }, ticks: { color: labelColor, stepSize: 1 } }
          }
        }
      });
    }

    // 2. Produtos procurados
    const productCounts = {};
    clients.forEach(c => {
      if (c.selectedProducts) {
        c.selectedProducts.forEach(pid => {
          const p = products.find(prod => prod.id === pid);
          if (p) productCounts[p.name] = (productCounts[p.name] || 0) + 1;
        });
      }
    });

    if (chartProdRef.current) {
      chartInstancesRef.current.prod = new Chart(chartProdRef.current, {
        type: "doughnut",
        data: {
          labels: Object.keys(productCounts).length ? Object.keys(productCounts) : ["Sem dados"],
          datasets: [{
            data: Object.values(productCounts).length ? Object.values(productCounts) : [0],
            backgroundColor: ["#12355B", "#2D6CDF", "#F59E0B", "#22C55E", "#EF4444"],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: labelColor, boxWidth: 12 }
            }
          }
        }
      });
    }

    // 3. Genero
    const sexCounts = { Feminino: 0, Masculino: 0, Outros: 0 };
    clients.forEach(c => {
      if (c.sex === "Feminino") sexCounts.Feminino++;
      else if (c.sex === "Masculino") sexCounts.Masculino++;
      else sexCounts.Outros++;
    });

    if (chartGenRef.current) {
      chartInstancesRef.current.gen = new Chart(chartGenRef.current, {
        type: "pie",
        data: {
          labels: Object.keys(sexCounts),
          datasets: [{
            data: Object.values(sexCounts),
            backgroundColor: ["#2D6CDF", "#22C55E", "#F59E0B"],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: labelColor, boxWidth: 12 }
            }
          }
        }
      });
    }

    // 4. Faixa Etária
    const ageRanges = { "18-25": 0, "26-35": 0, "36-45": 0, "46-55": 0, "56+": 0 };
    clients.forEach(c => {
      if (c.birthDate) {
        const age = new Date().getFullYear() - new Date(c.birthDate).getFullYear();
        if (age <= 25) ageRanges["18-25"]++;
        else if (age <= 35) ageRanges["26-35"]++;
        else if (age <= 45) ageRanges["36-45"]++;
        else if (age <= 55) ageRanges["46-55"]++;
        else ageRanges["56+"]++;
      }
    });

    if (chartAgeRef.current) {
      chartInstancesRef.current.age = new Chart(chartAgeRef.current, {
        type: "bar",
        data: {
          labels: Object.keys(ageRanges),
          datasets: [{
            label: "Clientes",
            data: Object.values(ageRanges),
            backgroundColor: "#F59E0B",
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: labelColor, stepSize: 1 } },
            y: { grid: { color: gridColor }, ticks: { color: labelColor } }
          }
        }
      });
    }
  };

  const renderReportsCharts = () => {
    const gridColor = theme === "dark" ? "#334155" : "#E2E8F0";
    const labelColor = theme === "dark" ? "#94A3B8" : "#64748B";

    const labelsProd = [];
    const countsProd = [];
    products.forEach(p => {
      labelsProd.push(p.name.substring(0, 15) + "...");
      const qty = clients.filter(c => c.selectedProducts && c.selectedProducts.includes(p.id)).length;
      countsProd.push(qty);
    });

    if (chartRelConvRef.current) {
      chartInstancesRef.current.relConv = new Chart(chartRelConvRef.current, {
        type: "bar",
        data: {
          labels: labelsProd,
          datasets: [{
            label: "Leads Interessados",
            data: countsProd,
            backgroundColor: "rgba(45, 108, 223, 0.8)",
            borderColor: "#2D6CDF",
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { ticks: { stepSize: 1 } }
          }
        }
      });
    }

    const stateCounts = {};
    clients.forEach(c => {
      if (c.state) stateCounts[c.state] = (stateCounts[c.state] || 0) + 1;
    });

    if (chartRelEstRef.current) {
      chartInstancesRef.current.relEst = new Chart(chartRelEstRef.current, {
        type: "polarArea",
        data: {
          labels: Object.keys(stateCounts).length ? Object.keys(stateCounts) : ["Sem dados"],
          datasets: [{
            data: Object.values(stateCounts).length ? Object.values(stateCounts) : [0],
            backgroundColor: ["rgba(18, 53, 91, 0.7)", "rgba(45, 108, 223, 0.7)", "rgba(34, 197, 94, 0.7)", "rgba(245, 158, 10, 0.7)"]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }
  };

  // --- CLIENT FILTER & REMOVE ACTIONS ---
  const getFilteredClients = () => {
    const query = clientSearch.toLowerCase();
    return clients.filter(c => {
      const matchQuery = c.name.toLowerCase().includes(query) ||
                         c.company.toLowerCase().includes(query) ||
                         c.email.toLowerCase().includes(query);
      const matchState = !clientFilterState || c.state === clientFilterState;
      const matchSex = !clientFilterSex || c.sex === clientFilterSex;
      const matchProduct = !clientFilterProduct || (c.selectedProducts && c.selectedProducts.includes(clientFilterProduct));
      return matchQuery && matchState && matchSex && matchProduct;
    });
  };

  const deleteClient = (id) => {
    if (window.confirm("Deseja realmente remover este cliente do protótipo?")) {
      db.deleteClient(id);
      loadAllData();
      addToast("Cliente removido do cadastro.", "danger");
    }
  };

  // --- PRODUCT CRUD ACTIONS ---
  const saveProductSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      description: productForm.description,
      category: productForm.category,
      active: productForm.active
    };

    if (productForm.groupName) {
      payload.whatsappGroup = {
        name: productForm.groupName,
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
        link: productForm.groupLink || "https://chat.whatsapp.com/mock-link"
      };
    }

    if (productForm.id) {
      db.updateProduct(productForm.id, payload);
      addToast("Produto atualizado.", "success");
    } else {
      db.addProduct(payload);
      addToast("Produto adicionado.", "success");
    }
    
    setShowProductModal(false);
    loadAllData();
  };

  const editProductTrigger = (p) => {
    setProductForm({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      active: p.active,
      groupName: p.whatsappGroup ? p.whatsappGroup.name : "",
      groupLink: p.whatsappGroup ? p.whatsappGroup.link : ""
    });
    setShowProductModal(true);
  };

  const deleteProduct = (id) => {
    if (window.confirm("Excluir este produto do catálogo?")) {
      db.deleteProduct(id);
      loadAllData();
      addToast("Produto removido.", "danger");
    }
  };

  // --- SERVICE CRUD ACTIONS ---
  const saveServiceSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: serviceForm.name,
      description: serviceForm.description,
      category: serviceForm.category,
      active: serviceForm.active
    };

    if (serviceForm.groupName) {
      payload.whatsappGroup = {
        name: serviceForm.groupName,
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
        link: serviceForm.groupLink || "https://chat.whatsapp.com/mock-link"
      };
    }

    if (serviceForm.id) {
      db.updateService(serviceForm.id, payload);
      addToast("Serviço atualizado.", "success");
    } else {
      db.addService(payload);
      addToast("Serviço adicionado.", "success");
    }
    
    setShowServiceModal(false);
    loadAllData();
  };

  const editServiceTrigger = (s) => {
    setServiceForm({
      id: s.id,
      name: s.name,
      description: s.description,
      category: s.category,
      active: s.active,
      groupName: s.whatsappGroup ? s.whatsappGroup.name : "",
      groupLink: s.whatsappGroup ? s.whatsappGroup.link : ""
    });
    setShowServiceModal(true);
  };

  const deleteService = (id) => {
    if (window.confirm("Excluir este serviço do catálogo?")) {
      db.deleteService(id);
      loadAllData();
      addToast("Serviço removido.", "danger");
    }
  };

  // --- PLAYLIST ACTIONS ---
  const savePlaylistItemSubmit = (e) => {
    e.preventDefault();
    let currentPlaylist = db.getPlaylist();
    if (playlistForm.id) {
      const idx = currentPlaylist.findIndex(item => item.id === playlistForm.id);
      if (idx !== -1) {
        currentPlaylist[idx] = {
          ...currentPlaylist[idx],
          type: playlistForm.type,
          url: playlistForm.url,
          time: parseInt(playlistForm.time),
          active: playlistForm.active
        };
      }
    } else {
      currentPlaylist.push({
        id: "item_" + Date.now(),
        type: playlistForm.type,
        url: playlistForm.url,
        time: parseInt(playlistForm.time),
        active: playlistForm.active,
        order: currentPlaylist.length + 1
      });
    }

    db.savePlaylist(currentPlaylist);
    setShowPlaylistModal(false);
    loadAllData();
    addToast("Item da playlist salvo.", "success");
  };

  const movePlaylistItem = (idx, direction) => {
    let currentPlaylist = [...playlist];
    const temp = currentPlaylist[idx];
    currentPlaylist[idx] = currentPlaylist[idx + direction];
    currentPlaylist[idx + direction] = temp;
    
    currentPlaylist.forEach((item, i) => item.order = i + 1);
    db.savePlaylist(currentPlaylist);
    loadAllData();
  };

  const deletePlaylistItem = (id) => {
    if (window.confirm("Remover este item da playlist?")) {
      let filtered = playlist.filter(item => item.id !== id);
      filtered.forEach((item, i) => item.order = i + 1);
      db.savePlaylist(filtered);
      loadAllData();
      addToast("Slide removido.", "danger");
    }
  };

  // --- QR CODE LIVE CONFIGS ---
  const handleQRConfigChange = (field, value) => {
    const updated = { ...qrSettings, [field]: value };
    setQrSettings(updated);
    db.updateQRCodeSettings(updated);
  };

  // --- BRINDES CRUD ACTIONS ---
  const saveBrindeSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: brindeForm.name,
      category: brindeForm.category,
      totalQty: parseInt(brindeForm.totalQty),
      remainingQty: parseInt(brindeForm.remainingQty),
      active: brindeForm.active
    };

    if (brindeForm.id) {
      db.updateBrinde(brindeForm.id, payload);
      addToast("Brinde modificado.", "success");
    } else {
      db.addBrinde(payload);
      addToast("Brinde adicionado.", "success");
    }
    
    setShowBrindeModal(false);
    loadAllData();
  };

  const deleteBrinde = (id) => {
    if (window.confirm("Excluir este brinde de estoque?")) {
      db.deleteBrinde(id);
      loadAllData();
      addToast("Brinde removido.", "danger");
    }
  };

  // --- WHATSAPP CHANNELS CRUD ACTIONS ---
  const saveWhatsappSubmit = (e) => {
    e.preventDefault();
    const payload = {
      id: whatsappForm.id || "wg_" + Date.now(),
      name: whatsappForm.name,
      link: whatsappForm.link,
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
      relatedProducts: whatsappForm.related.filter(id => id.startsWith("p")),
      relatedServices: whatsappForm.related.filter(id => id.startsWith("s")),
      active: whatsappForm.active
    };

    const currentGroups = [...whatsappGroups];
    if (whatsappForm.id) {
      const idx = currentGroups.findIndex(g => g.id === whatsappForm.id);
      if (idx !== -1) currentGroups[idx] = payload;
    } else {
      currentGroups.push(payload);
    }

    db.data.whatsappGroups = currentGroups;
    db.save();
    setShowWhatsappModal(false);
    loadAllData();
    addToast("Canal de WhatsApp salvo.", "success");
  };

  const toggleRelatedVinc = (id) => {
    setWhatsappForm(prev => {
      const related = prev.related.includes(id)
        ? prev.related.filter(item => item !== id)
        : [...prev.related, id];
      return { ...prev, related };
    });
  };

  const deleteWhatsappGroup = (id) => {
    if (window.confirm("Excluir este grupo do WhatsApp?")) {
      db.data.whatsappGroups = whatsappGroups.filter(g => g.id !== id);
      db.save();
      loadAllData();
      addToast("Canal removido.", "danger");
    }
  };

  // --- RAFFLE CASINO SPINNING ENGINE ---
  const getEligibleRaffleCandidates = () => {
    const pastWinners = raffles.map(r => r.winnerId);
    return clients.filter(c => {
      if (!raffleRepeat && pastWinners.includes(c.id)) return false;
      const matchState = !raffleState || c.state === raffleState;
      const matchCity = !raffleCity || c.city.toLowerCase().includes(raffleCity.trim().toLowerCase());
      const matchProduct = !raffleProduct || (c.selectedProducts && c.selectedProducts.includes(raffleProduct));
      const matchSex = !raffleSex || c.sex === raffleSex;
      return matchState && matchCity && matchProduct && matchSex;
    });
  };

  // Update candidate count dynamically on filter changes
  const eligibleCandidates = getEligibleRaffleCandidates();

  const handleExecuteRaffle = () => {
    const prize = brindes.find(b => b.id === rafflePrizeId);
    if (!prize || eligibleCandidates.length === 0) return;

    setIsSpinning(true);
    setWinningIndex(-1);

    // Pick winner randomly
    const winner = eligibleCandidates[Math.floor(Math.random() * eligibleCandidates.length)];

    // Build roulette cards: repeat candidates to fill a belt of 40 cards
    const beltSize = 40;
    const tempBelt = [];
    for (let i = 0; i < beltSize; i++) {
      const c = eligibleCandidates[Math.floor(Math.random() * eligibleCandidates.length)];
      tempBelt.push(c);
    }
    // Embed winning candidate at index 35
    tempBelt[35] = winner;
    setSpinningBelt(tempBelt);

    // Reset offsets
    setSpinLeft(0);
    setSpinTransition("none");

    // Start sliding animation
    setTimeout(() => {
      const cardWidth = 195; // 180 width + 15 gap
      const viewportCenter = 300; // estimated center
      const targetOffset = -((35 * cardWidth) + (cardWidth / 2) - viewportCenter);
      
      setSpinTransition("left 4.5s cubic-bezier(0.1, 0.8, 0.1, 1)");
      setSpinLeft(targetOffset);
    }, 50);

    // Stop and declare winner
    setTimeout(() => {
      setWinningIndex(35);
      
      // Save raffle win log
      db.addRaffle({
        prizeId: prize.id,
        prizeName: prize.name,
        winnerId: winner.id,
        winnerName: winner.name,
        winnerCity: winner.city,
        winnerState: winner.state
      });

      // Decrement prize remaining qty
      db.updateBrinde(prize.id, { remainingQty: prize.remainingQty - 1 });

      addToast(`Ganhador do sorteio: ${winner.name}!`, "success");
      fireAdminConfetti();
      loadAllData();
      setIsSpinning(false);
    }, 4700);
  };

  const fireAdminConfetti = () => {
    let canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "99999";
    canvas.style.pointerEvents = "none";
    document.body.appendChild(canvas);

    let ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 5 + 3,
        color: ["#2D6CDF", "#22C55E", "#F59E0B", "#FFFFFF"][Math.floor(Math.random() * 4)],
        vy: Math.random() * 3 + 2,
        vx: Math.random() * 2 - 1
      });
    }

    function draw() {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      let active = false;
      particles.forEach(p => {
        p.y += p.vy;
        p.x += p.vx;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = p.color;
        ctx.fill();
        if (p.y < canvas.height) active = true;
      });
      if (active) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  };

  // --- GENERAL CONFIG ACTIONS ---
  const handleClearDatabase = () => {
    if (window.confirm("Isso apagará todas as modificações e leads do protótipo, restaurando o padrão da Risco Consultoria. Prosseguir?")) {
      localStorage.removeItem("risco360_db");
      db.init();
      loadAllData();
      addToast("Banco de dados resetado com sucesso.", "danger");
    }
  };

  const handleSeedMockClient = () => {
    const names = ["Gabriel Costa Lima", "Patricia Albuquerque", "Renato Abreu Pontes", "Larissa Souza Nunes", "Thiago Mota Vieira"];
    const companies = ["Aliança Comercial", "Abreu Advogados", "Pontes Transportes", "Nunes Software", "Vieira Consultoria"];
    const cities = [
      { c: "Belo Horizonte", s: "MG", cep: "30140-061" },
      { c: "Salvador", s: "BA", cep: "40015-000" },
      { c: "Recife", s: "PE", cep: "50010-000" },
      { c: "Curitiba", s: "PR", cep: "80020-100" },
      { c: "Porto Alegre", s: "RS", cep: "90020-000" }
    ];
    
    const randomIdx = Math.floor(Math.random() * 5);
    const stateObj = cities[Math.floor(Math.random() * 5)];
    const chosenSex = ["Masculino", "Feminino"][Math.floor(Math.random() * 2)];

    const clientMock = {
      name: names[randomIdx],
      cpf: `111.222.333-${Math.floor(Math.random()*90)+10}`,
      birthDate: `198${Math.floor(Math.random()*9)}-05-15`,
      sex: chosenSex,
      maritalStatus: "Solteiro(a)",
      company: companies[randomIdx],
      role: "Gerente",
      phone: "(11) 99999-8888",
      whatsapp: "(11) 99999-8888",
      email: `${names[randomIdx].toLowerCase().replace(" ", ".")}@empresa.com.br`,
      instagram: `@${names[randomIdx].toLowerCase().split(" ")[0]}`,
      linkedin: `in/${names[randomIdx].toLowerCase().split(" ")[0]}`,
      cep: stateObj.cep,
      street: "Rua do Sorteio",
      number: "100",
      complement: "",
      neighborhood: "Centro",
      city: stateObj.c,
      state: stateObj.s,
      selectedProducts: products.slice(0, 2).map(p => p.id),
      selectedServices: services.slice(0, 2).map(s => s.id),
      status: "Ativo"
    };

    db.addClient(clientMock);
    loadAllData();
    addToast("Lead de simulação adicionado.", "success");
  };

  // --- CSV EXPORTER ---
  const handleExportCSV = () => {
    if (clients.length === 0) {
      addToast("Nenhum cliente para exportar.", "warning");
      return;
    }

    let csv = "Nome,CPF,Nascimento,Sexo,Estado Civil,Empresa,Cargo,Telefone,WhatsApp,Email,CEP,Logradouro,Numero,Bairro,Cidade,Estado,Data Cadastro\n";
    clients.forEach(c => {
      csv += `"${c.name}","${c.cpf}","${c.birthDate}","${c.sex}","${c.maritalStatus}","${c.company}","${c.role}","${c.phone}","${c.whatsapp}","${c.email}","${c.cep}","${c.street}","${c.number}","${c.neighborhood}","${c.city}","${c.state}","${c.dateJoined}"\n`;
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `riscoconsultoria_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("Exportação CSV concluída.", "success");
  };

  return (
    <div className="admin-layout">
      {/* Toast container */}
      <div className="toast-container-custom">
        {toasts.map(t => (
          <div key={t.id} className={`toast-custom ${t.type}`}>
            <i className={`fas ${t.type === "success" ? "fa-circle-check" : t.type === "danger" ? "fa-circle-xmark" : "fa-info-circle"}`} />
            <div>{t.message}</div>
          </div>
        ))}
      </div>

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-logo">
          <img src={LOGO_URL} alt="Risco Consultoria" />
        </div>
        
        <ul className="sidebar-menu">
          {[
            { id: "dashboard", label: "Dashboard", icon: "fa-chart-pie" },
            { id: "clientes", label: "Clientes", icon: "fa-users" },
            { id: "produtos", label: "Produtos", icon: "fa-boxes" },
            { id: "servicos", label: "Serviços", icon: "fa-handshake-angle" },
            { id: "playlist", label: "Playlist TV", icon: "fa-images" },
            { id: "qrcode", label: "QR Code TV", icon: "fa-qrcode" },
            { id: "brindes", label: "Brindes", icon: "fa-gift" },
            { id: "sorteios", label: "Sorteios", icon: "fa-trophy" },
            { id: "whatsapp", label: "WhatsApp Grupos", icon: "fa-whatsapp" },
            { id: "empresa", label: "Dados Empresa", icon: "fa-building" },
            { id: "relatorios", label: "Relatórios", icon: "fa-file-invoice-dollar" },
            { id: "configuracoes", label: "Configurações", icon: "fa-sliders" }
          ].map(menu => (
            <li 
              key={menu.id} 
              className={`sidebar-menu-item ${activePanel === menu.id ? "active" : ""}`}
              onClick={() => {
                setActivePanel(menu.id);
                setSidebarOpen(false);
              }}
            >
              <a href="#" className="sidebar-link" onClick={e => e.preventDefault()}>
                <i className={`fas ${menu.icon}`} />
                <span>{menu.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="p-3 border-top border-light border-opacity-10 text-center">
          <button className="btn btn-outline-light btn-sm w-100" onClick={() => setView("tv")}>
            <i className="fas fa-tv me-1" /> Ver Tela TV
          </button>
        </div>
      </aside>

      {/* HEADER */}
      <header className="admin-header">
        <div className="d-flex align-items-center gap-3">
          <button className="btn btn-light d-lg-none" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className="fas fa-bars" />
          </button>
          <h4 className="fw-bold mb-0 text-primary-dark text-capitalize">{activePanel}</h4>
        </div>

        <div className="admin-header-actions">
          <button className="btn btn-light rounded-circle" onClick={toggleTheme} title="Alternar Tema">
            <i className={`fas ${theme === "dark" ? "fa-sun text-warning" : "fa-moon text-primary-dark"}`} />
          </button>
          
          <div className="vr bg-dark opacity-25" style={{ height: "24px" }} />

          <div className="d-flex align-items-center gap-2">
            <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100" alt="Avatar" className="rounded-circle border border-2 border-primary" width="38" height="38" />
            <div className="d-none d-sm-block">
              <div className="fw-bold small" style={{ lineHeight: "1.2" }}>Cristiano Groberio</div>
              <small className="text-muted small">Administrador</small>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="admin-main">

        {/* 1. DASHBOARD */}
        {activePanel === "dashboard" && (
          <div className="anim-fade-in">
            {/* KPI Cards */}
            <div className="row g-4 mb-4">
              <div className="col-md-3 col-sm-6">
                <div className="card-saas metric-card">
                  <div>
                    <small className="text-muted fw-semibold">Clientes Cadastrados</small>
                    <h3 className="fw-bold mt-1 mb-0">{clients.length}</h3>
                    <span className="text-success small fw-semibold"><i className="fas fa-arrow-trend-up" /> +15%</span>
                  </div>
                  <div className="metric-icon bg-primary bg-opacity-10 text-primary-blue"><i className="fas fa-users" /></div>
                </div>
              </div>
              <div className="col-md-3 col-sm-6">
                <div className="card-saas metric-card">
                  <div>
                    <small class="text-muted fw-semibold">Registros Hoje</small>
                    <h3 className="fw-bold mt-1 mb-0">
                      {clients.filter(c => c.dateJoined && c.dateJoined.startsWith(new Date().toISOString().split("T")[0])).length}
                    </h3>
                    <span className="text-success small fw-semibold">Hoje</span>
                  </div>
                  <div className="metric-icon bg-success bg-opacity-10 text-success-green"><i className="fas fa-user-plus" /></div>
                </div>
              </div>
              <div className="col-md-3 col-sm-6">
                <div className="card-saas metric-card">
                  <div>
                    <small className="text-muted fw-semibold">Brindes Restantes</small>
                    <h3 className="fw-bold mt-1 mb-0">
                      {brindes.reduce((acc, b) => acc + (b.active ? b.remainingQty : 0), 0)}
                    </h3>
                    <span className="text-warning small fw-semibold"><i className="fas fa-gift" /> Em estoque</span>
                  </div>
                  <div className="metric-icon bg-warning bg-opacity-10 text-warning-orange"><i className="fas fa-gift" /></div>
                </div>
              </div>
              <div className="col-md-3 col-sm-6">
                <div className="card-saas metric-card">
                  <div>
                    <small className="text-muted fw-semibold">Conversão Média</small>
                    <h3 className="fw-bold mt-1 mb-0">87.5%</h3>
                    <span className="text-success small fw-semibold"><i className="fas fa-check-circle" /> Excelente</span>
                  </div>
                  <div className="metric-icon bg-info bg-opacity-10 text-info"><i className="fas fa-chart-line" /></div>
                </div>
              </div>
            </div>

            {/* Graphs row 1 */}
            <div className="row g-4 mb-4">
              <div className="col-lg-8">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Registros de Clientes por Hora</h5>
                  <div style={{ height: "300px" }}><canvas ref={chartHoraRef} /></div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Produtos Mais Procurados</h5>
                  <div style={{ height: "300px" }}><canvas ref={chartProdRef} /></div>
                </div>
              </div>
            </div>

            {/* Graphs row 2 */}
            <div className="row g-4 mb-4">
              <div className="col-lg-4 col-md-6">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Gênero dos Participantes</h5>
                  <div style={{ height: "250px" }}><canvas ref={chartGenRef} /></div>
                </div>
              </div>
              <div className="col-lg-4 col-md-6">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Faixa Etária</h5>
                  <div style={{ height: "250px" }}><canvas ref={chartAgeRef} /></div>
                </div>
              </div>
              <div className="col-lg-4 col-md-12">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-2">Presença Nacional</h5>
                  <p className="text-muted small mb-3">Contatos por estado geográfico brasileiro.</p>
                  <div className="map-container">
                    <svg viewBox="0 0 350 450" className="brazil-map-svg" xmlns="http://www.w3.org/2000/svg">
                      <path d="M 60 100 L 140 110 L 210 120 L 260 100 L 280 150 L 240 190 L 190 220 L 160 240 L 220 260 L 260 290 L 190 310 L 150 340 L 170 380 L 130 410" fill="none" stroke="rgba(45, 108, 223, 0.15)" strokeWidth="2" />
                      {[
                        { id: "AM", name: "Amazonas", x: 60, y: 100 },
                        { id: "PA", name: "Pará", x: 140, y: 110 },
                        { id: "MA", name: "Maranhão", x: 210, y: 120 },
                        { id: "CE", name: "Ceará", x: 260, y: 100 },
                        { id: "PE", name: "Pernambuco", x: 280, y: 150 },
                        { id: "BA", name: "Bahia", x: 240, y: 190 },
                        { id: "DF", name: "Distrito Federal", x: 190, y: 220 },
                        { id: "GO", name: "Goiás", x: 160, y: 240 },
                        { id: "MT", name: "Mato Grosso", x: 110, y: 200 },
                        { id: "MS", name: "Mato Grosso do Sul", x: 110, y: 280 },
                        { id: "MG", name: "Minas Gerais", x: 220, y: 260 },
                        { id: "RJ", name: "Rio de Janeiro", x: 260, y: 290 },
                        { id: "SP", name: "São Paulo", x: 190, y: 310 },
                        { id: "PR", name: "Paraná", x: 150, y: 340 },
                        { id: "SC", name: "Santa Catarina", x: 170, y: 380 },
                        { id: "RS", name: "Rio Grande do Sul", x: 130, y: 410 }
                      ].map(st => {
                        const count = clients.filter(c => c.state === st.id).length;
                        const radius = count > 0 ? 8 + Math.min(count * 3, 20) : 8;
                        const fill = count > 0 ? "var(--color-primary)" : "rgba(100, 116, 139, 0.2)";
                        return (
                          <g 
                            key={st.id} 
                            style={{ cursor: "pointer" }} 
                            onClick={() => {
                              setActivePanel("clientes");
                              setClientFilterState(st.id);
                            }}
                          >
                            <circle cx={st.x} cy={st.y} r={radius} fill={fill} stroke="#ffffff" strokeWidth="1.5" />
                            <text x={st.x} y={st.y + 3} fontFamily="Inter" fontSize="8" fontWeight="800" fill={count > 0 ? "#fff" : "#94A3B8"} textAnchor="middle">{st.id}</text>
                            <title>{st.name}: {count} contatos</title>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Latest clients table */}
            <div className="card-saas p-4">
              <h5 className="fw-bold text-primary-dark mb-3">Últimos Clientes Registrados</h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Cliente</th>
                      <th>Empresa</th>
                      <th>Cidade/UF</th>
                      <th>WhatsApp</th>
                      <th>Cadastro</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.slice(0, 5).map(c => (
                      <tr key={c.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img src={c.avatar} className="rounded-circle" width="32" height="32" alt="Avatar" />
                            <div className="fw-semibold small text-primary-dark">{c.name}</div>
                          </div>
                        </td>
                        <td className="small text-muted">{c.company}</td>
                        <td className="small">{c.city} - {c.state}</td>
                        <td className="small font-monospace">{c.whatsapp}</td>
                        <td className="small text-muted">{new Date(c.dateJoined).toLocaleDateString()}</td>
                        <td>
                          <button className="btn btn-light btn-sm" onClick={() => setSelectedClient(c)}>
                            <i className="fas fa-eye" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. CLIENTES */}
        {activePanel === "clientes" && (
          <div className="anim-fade-in">
            {/* Filter controls */}
            <div className="card-saas p-4 mb-4">
              <div className="row g-3">
                <div className="col-md-4">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Pesquisar por nome, empresa..."
                    value={clientSearch}
                    onChange={e => setClientSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <select className="form-select" value={clientFilterState} onChange={e => setClientFilterState(e.target.value)}>
                    <option value="">Filtrar Estado...</option>
                    {[...new Set(clients.map(c => c.state).filter(Boolean))].map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2">
                  <select className="form-select" value={clientFilterSex} onChange={e => setClientFilterSex(e.target.value)}>
                    <option value="">Filtrar Gênero...</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Masculino">Masculino</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <select className="form-select" value={clientFilterProduct} onChange={e => setClientFilterProduct(e.target.value)}>
                    <option value="">Filtrar Produto...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2">
                  <button 
                    className="btn btn-outline-secondary w-100"
                    onClick={() => {
                      setClientSearch(""); setClientFilterState(""); setClientFilterSex(""); setClientFilterProduct("");
                    }}
                  >
                    <i className="fas fa-filter-circle-xmark me-1" />Limpar
                  </button>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="card-saas p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Cliente</th>
                      <th>Empresa</th>
                      <th>Cidade/UF</th>
                      <th>WhatsApp</th>
                      <th>Interesses</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredClients().map(c => (
                      <tr key={c.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img src={c.avatar} className="rounded-circle" width="36" height="36" alt="Avatar" />
                            <div>
                              <div className="fw-bold text-primary-dark small">{c.name}</div>
                              <small className="text-muted text-xs">{c.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="small fw-bold text-primary-dark">{c.company}</div>
                          <div className="text-muted text-xs">{c.role}</div>
                        </td>
                        <td className="small">{c.city} - {c.state}</td>
                        <td className="small font-monospace">{c.whatsapp}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {c.selectedProducts.map(pid => {
                              const p = products.find(i => i.id === pid);
                              return p ? <span key={pid} className="badge bg-light text-primary border rounded-pill text-xxs">{p.name.substring(0, 12)}</span> : null;
                            })}
                          </div>
                        </td>
                        <td>
                          <div className="btn-group">
                            <button className="btn btn-light btn-sm" onClick={() => setSelectedClient(c)}><i className="fas fa-eye text-primary" /></button>
                            <button className="btn btn-light btn-sm text-danger" onClick={() => deleteClient(c.id)}><i className="fas fa-trash-can" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. PRODUTOS */}
        {activePanel === "produtos" && (
          <div className="anim-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold text-primary-dark mb-0">Produtos Risco Consultoria</h5>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setProductForm({ id: "", name: "", description: "", category: "", active: true, groupName: "", groupLink: "" });
                  setShowProductModal(true);
                }}
              >
                <i className="fas fa-plus me-1" />Cadastrar Produto
              </button>
            </div>
            
            <div className="card-saas p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Preview</th>
                      <th>Nome</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>WhatsApp</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id}>
                        <td>{renderMedia(p.image, { width: "35px", height: "35px", display: "flex", justifyContent: "center", alignItems: "center" })}</td>
                        <td className="fw-bold text-primary-dark small">{p.name}</td>
                        <td className="text-muted small" style={{ maxWidth: "250px" }}>{p.description}</td>
                        <td><span className="badge bg-light text-dark border small">{p.category}</span></td>
                        <td className="small">{p.whatsappGroup ? p.whatsappGroup.name : <span className="text-muted">Não vinculado</span>}</td>
                        <td><span className={`badge bg-${p.active ? "success" : "secondary"}`}>{p.active ? "Ativo" : "Inativo"}</span></td>
                        <td>
                          <div className="btn-group">
                            <button className="btn btn-light btn-sm" onClick={() => editProductTrigger(p)}><i className="fas fa-edit" /></button>
                            <button className="btn btn-light btn-sm text-danger" onClick={() => deleteProduct(p.id)}><i className="fas fa-trash-can" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. SERVIÇOS */}
        {activePanel === "servicos" && (
          <div className="anim-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold text-primary-dark mb-0">Serviços Disponíveis</h5>
              <button 
                className="btn btn-success text-white"
                onClick={() => {
                  setServiceForm({ id: "", name: "", description: "", category: "", active: true, groupName: "", groupLink: "" });
                  setShowServiceModal(true);
                }}
              >
                <i className="fas fa-plus me-1" />Cadastrar Serviço
              </button>
            </div>
            
            <div className="card-saas p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Preview</th>
                      <th>Nome</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>WhatsApp</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map(s => (
                      <tr key={s.id}>
                        <td>{renderMedia(s.image, { width: "35px", height: "35px", display: "flex", justifyContent: "center", alignItems: "center" })}</td>
                        <td className="fw-bold text-primary-dark small">{s.name}</td>
                        <td className="text-muted small" style={{ maxWidth: "250px" }}>{s.description}</td>
                        <td><span className="badge bg-light text-dark border small">{s.category}</span></td>
                        <td className="small">{s.whatsappGroup ? s.whatsappGroup.name : <span className="text-muted">Não vinculado</span>}</td>
                        <td><span className={`badge bg-${s.active ? "success" : "secondary"}`}>{s.active ? "Ativo" : "Inativo"}</span></td>
                        <td>
                          <div className="btn-group">
                            <button className="btn btn-light btn-sm" onClick={() => editServiceTrigger(s)}><i className="fas fa-edit" /></button>
                            <button className="btn btn-light btn-sm text-danger" onClick={() => deleteService(s.id)}><i className="fas fa-trash-can" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. PLAYLIST */}
        {activePanel === "playlist" && (
          <div className="anim-fade-in">
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card-saas p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold text-primary-dark mb-0">Slideshow TV</h5>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setPlaylistForm({ id: "", type: "image", url: "", time: 7, active: true });
                        setShowPlaylistModal(true);
                      }}
                    >
                      <i className="fas fa-plus me-1" />Adicionar Mídia
                    </button>
                  </div>
                  
                  <div className="playlist-admin-list">
                    {playlist.sort((a,b) => a.order - b.order).map((item, idx) => (
                      <div key={item.id} className="playlist-admin-item">
                        <div className="playlist-admin-preview">
                          {renderMedia(item.url, { width: "100%", height: "100%", objectFit: "cover" })}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1">Slide #{item.order} ({item.type === "video" ? "Vídeo Simulado" : "Imagem"})</h6>
                          <small className="text-muted">Tempo: <strong>{item.time}s</strong> | Status: <strong className={item.active ? "text-success" : "text-danger"}>{item.active ? "Ativo" : "Inativo"}</strong></small>
                        </div>
                        <div className="d-flex gap-1">
                          <button className="btn btn-light btn-sm" onClick={() => movePlaylistItem(idx, -1)} disabled={idx === 0}><i className="fas fa-arrow-up" /></button>
                          <button className="btn btn-light btn-sm" onClick={() => movePlaylistItem(idx, 1)} disabled={idx === playlist.length - 1}><i className="fas fa-arrow-down" /></button>
                          <button className="btn btn-light btn-sm" onClick={() => {
                            setPlaylistForm(item);
                            setShowPlaylistModal(true);
                          }}><i className="fas fa-edit" /></button>
                          <button className="btn btn-light btn-sm text-danger" onClick={() => deletePlaylistItem(item.id)}><i className="fas fa-trash-can" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* General timings */}
              <div className="col-lg-4">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3"><i className="fas fa-gears text-muted me-2" />Ajustes da TV</h5>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Orientação</label>
                    <select 
                      className="form-select" 
                      value={db.data.playlistSettings?.orientation || "horizontal"}
                      onChange={e => {
                        db.data.playlistSettings = { ...db.data.playlistSettings, orientation: e.target.value };
                        db.save();
                        loadAllData();
                        addToast("Orientação modificada.", "success");
                      }}
                    >
                      <option value="horizontal">Horizontal (Paisagem - TV / Notebook)</option>
                      <option value="vertical">Vertical (Retrato - Totem / Tablet)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Tempo de Transição Padrão (s)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      value={db.data.playlistSettings?.defaultTime || 7}
                      onChange={e => {
                        db.data.playlistSettings = { ...db.data.playlistSettings, defaultTime: parseInt(e.target.value) };
                        db.save();
                        loadAllData();
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. QR CODE CONFIGURATOR */}
        {activePanel === "qrcode" && (
          <div className="anim-fade-in">
            <div className="row g-4">
              <div className="col-lg-6">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Estilizar QR Code flutuante</h5>
                  
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Posicionamento</label>
                      <select className="form-select" value={qrSettings.position} onChange={e => handleQRConfigChange("position", e.target.value)}>
                        <option value="bottom-right">Canto Inferior Direito</option>
                        <option value="bottom-left">Canto Inferior Esquerdo</option>
                        <option value="top-right">Canto Superior Direito</option>
                        <option value="top-left">Canto Superior Esquerdo</option>
                        <option value="center">Centralizado</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Cor do QR Code</label>
                      <input 
                        type="color" 
                        className="form-control form-control-color w-100" 
                        value={qrSettings.color || "#12355B"}
                        onChange={e => handleQRConfigChange("color", e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Tamanho (px)</label>
                      <input 
                        type="range" 
                        className="form-range" 
                        min="120" max="280" step="10"
                        value={qrSettings.size || 180}
                        onChange={e => handleQRConfigChange("size", parseInt(e.target.value))}
                      />
                      <div className="small text-muted text-center">{qrSettings.size}px</div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Espessura da Borda</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        value={qrSettings.border || 8}
                        onChange={e => handleQRConfigChange("border", parseInt(e.target.value))}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">Título Superior</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        value={qrSettings.topText || ""}
                        onChange={e => handleQRConfigChange("topText", e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">Subtexto Inferior (Quebre com nova linha)</label>
                      <textarea 
                        className="form-control" 
                        rows="2"
                        value={qrSettings.bottomText || ""}
                        onChange={e => handleQRConfigChange("bottomText", e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <div className="form-check form-switch mt-2">
                        <input 
                          className="form-check-input" 
                          type="checkbox" 
                          checked={qrSettings.active} 
                          onChange={e => handleQRConfigChange("active", e.target.checked)} 
                        />
                        <label className="form-check-label">Exibir QR Code na TV</label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* TV Mockup Preview */}
              <div className="col-lg-6">
                <div className="card-saas p-4 text-center">
                  <h5 className="fw-bold text-primary-dark mb-3">Simulação da Tela da TV</h5>
                  <div className={`mini-tv-mockup ${db.data.playlistSettings?.orientation === "vertical" ? "vertical" : ""}`}>
                    <div className="mini-tv-playlist-preview bg-primary-dark text-white p-3">
                      <div className="text-center opacity-40">
                        <i className="fas fa-tv fa-2x mb-1" />
                        <div className="small">Slideshow TV</div>
                      </div>
                      
                      {/* Mini QR */}
                      {qrSettings.active && (
                        <div 
                          className="mini-tv-qr-overlay"
                          style={{
                            borderColor: qrSettings.color || "#12355B",
                            top: qrSettings.position.startsWith("top") ? "8px" : "auto",
                            bottom: qrSettings.position.startsWith("bottom") ? "8px" : "auto",
                            left: qrSettings.position.endsWith("left") ? "8px" : "auto",
                            right: qrSettings.position.endsWith("right") ? "8px" : "auto",
                            transform: qrSettings.position === "center" ? "translate(-50%, -50%)" : "none",
                            top: qrSettings.position === "center" ? "50%" : "",
                            left: qrSettings.position === "center" ? "50%" : ""
                          }}
                        >
                          <div className="fw-bold" style={{ fontSize: "5px", color: qrSettings.color }}>
                            {qrSettings.topText?.substring(0, 10) || "QR CODE"}
                          </div>
                          <i className="fas fa-qrcode" style={{ fontSize: "28px", color: qrSettings.color }} />
                          <div style={{ fontSize: "4px", color: "#334155" }}>
                            {qrSettings.bottomText?.split("\n")[0]?.substring(0, 12)}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. BRINDES */}
        {activePanel === "brindes" && (
          <div className="anim-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold text-primary-dark mb-0">Estoque de Prêmios & Brindes</h5>
              <button 
                className="btn btn-warning text-dark fw-bold"
                onClick={() => {
                  setBrindeForm({ id: "", name: "", category: "Brinde", totalQty: 50, remainingQty: 50, active: true });
                  setShowBrindeModal(true);
                }}
              >
                <i className="fas fa-plus me-1" />Novo Brinde
              </button>
            </div>
            
            <div className="card-saas p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Preview</th>
                      <th>Nome</th>
                      <th>Categoria</th>
                      <th>Qtd Total</th>
                      <th>Qtd Restante</th>
                      <th>Inventário</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brindes.map(b => {
                      const pct = Math.max(0, Math.min(100, (b.remainingQty / b.totalQty) * 100));
                      let barColor = "bg-success";
                      if (pct < 15) barColor = "bg-danger";
                      else if (pct < 50) barColor = "bg-warning";
                      
                      return (
                        <tr key={b.id}>
                          <td>{renderMedia(b.image, { width: "30px", height: "30px", display: "flex", justifyContent: "center", alignItems: "center" })}</td>
                          <td className="fw-bold text-primary-dark small">{b.name}</td>
                          <td><span className="badge bg-light text-dark border small">{b.category}</span></td>
                          <td>{b.totalQty}</td>
                          <td className="fw-bold text-primary-dark">{b.remainingQty}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2" style={{ width: "120px" }}>
                              <div className="progress flex-grow-1" style={{ height: "6px" }}>
                                <div className={`progress-bar ${barColor}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className="small text-muted">{Math.round(pct)}%</span>
                            </div>
                          </td>
                          <td><span className={`badge bg-${b.active ? "success" : "secondary"}`}>{b.active ? "Ativo" : "Inativo"}</span></td>
                          <td>
                            <div className="btn-group">
                              <button className="btn btn-light btn-sm" onClick={() => {
                                setBrindeForm(b);
                                setShowBrindeModal(true);
                              }}><i className="fas fa-edit" /></button>
                              <button className="btn btn-light btn-sm text-danger" onClick={() => deleteBrinde(b.id)}><i className="fas fa-trash-can" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 8. SORTEIOS */}
        {activePanel === "sorteios" && (
          <div className="anim-fade-in">
            <div className="row g-4">
              <div className="col-lg-8">
                {/* Spin board */}
                <div className="card-saas p-4 mb-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Roleta Virtual Risco Consultoria</h5>
                  <p className="text-muted small">Mapeie os filtros ideais e clique em realizar sorteio.</p>
                  
                  <div className="raffle-casino-wrapper text-center my-4">
                    <div className="casino-spinner-container">
                      <div className="casino-center-indicator" />
                      <div 
                        className="casino-spinner-belt"
                        style={{
                          left: `${spinLeft}px`,
                          transition: spinTransition
                        }}
                      >
                        {spinningBelt.length === 0 ? (
                          <div className="text-white w-100 py-4">Nenhum sorteio ativo. Configure o prêmio ao lado.</div>
                        ) : (
                          spinningBelt.map((c, idx) => (
                            <div key={idx} className={`casino-candidate-card ${winningIndex === idx ? "active-winning" : ""}`}>
                              <div className="fw-bold text-primary-dark text-truncate w-100">{c.name.split(" ")[0]} {c.name.split(" ")[1] || ""}</div>
                              <small className="text-muted text-xs">{c.company.substring(0, 16)}</small>
                              <span className="badge bg-light text-primary border rounded-pill mt-1" style={{ fontSize: "9px" }}>{c.state}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button 
                      className="btn btn-warning btn-lg px-5 py-3 rounded-pill fw-bold text-dark mt-4 pulse-glow"
                      disabled={isSpinning || eligibleCandidates.length === 0 || !rafflePrizeId}
                      onClick={handleExecuteRaffle}
                    >
                      <i className="fas fa-dice me-2" />REALIZAR SORTEIO
                    </button>
                  </div>
                </div>

                {/* Winners history */}
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Histórico de Ganhadores</h5>
                  <div className="table-responsive">
                    <table className="table table-striped align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Ganhador</th>
                          <th>Cidade/UF</th>
                          <th>Prêmio</th>
                          <th>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {raffles.map(r => (
                          <tr key={r.id}>
                            <td className="small">{new Date(r.date).toLocaleString()}</td>
                            <td className="fw-bold text-primary-dark small">{r.winnerName}</td>
                            <td className="small">{r.winnerCity} - {r.winnerState}</td>
                            <td><span className="badge bg-warning text-dark fw-bold small">{r.prizeName}</span></td>
                            <td>
                              <button 
                                className="btn btn-light btn-sm text-danger"
                                onClick={() => {
                                  db.data.raffles = raffles.filter(item => item.id !== r.id);
                                  db.save();
                                  loadAllData();
                                  addToast("Win log removido.", "danger");
                                }}
                              >
                                <i className="fas fa-trash-can" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Sorteador controls */}
              <div className="col-lg-4">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3"><i className="fas fa-filter text-muted me-2" />Parâmetros</h5>
                  
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Brinde Sorteado *</label>
                    <select className="form-select border-warning" value={rafflePrizeId} onChange={e => setRafflePrizeId(e.target.value)}>
                      <option value="">Escolha o prêmio...</option>
                      {brindes.filter(b => b.active && b.remainingQty > 0).map(b => (
                        <option key={b.id} value={b.id}>{b.name} ({b.remainingQty} rest.)</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Filtrar Estado (UF)</label>
                    <select className="form-select" value={raffleState} onChange={e => setRaffleState(e.target.value)}>
                      <option value="">Todos</option>
                      {[...new Set(clients.map(c => c.state).filter(Boolean))].map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Filtrar Cidade</label>
                    <input type="text" className="form-control" placeholder="Cidade" value={raffleCity} onChange={e => setRaffleCity(e.target.value)} />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Filtrar Produto</label>
                    <select className="form-select" value={raffleProduct} onChange={e => setRaffleProduct(e.target.value)}>
                      <option value="">Todos</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Filtrar Gênero</label>
                    <select className="form-select" value={raffleSex} onChange={e => setRaffleSex(e.target.value)}>
                      <option value="">Todos</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                    </select>
                  </div>

                  <div className="form-check form-switch mb-3">
                    <input className="form-check-input" type="checkbox" checked={raffleRepeat} onChange={e => setRaffleRepeat(e.target.checked)} />
                    <label className="form-check-label fw-semibold">Permitir repetir ganhador</label>
                  </div>

                  <div className="alert alert-secondary border-0 p-2 small mt-2">
                    Candidatos habilitados: <strong>{eligibleCandidates.length}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. WHATSAPP */}
        {activePanel === "whatsapp" && (
          <div className="anim-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold text-primary-dark mb-0">Canais de WhatsApp</h5>
              <button 
                className="btn btn-success text-white"
                onClick={() => {
                  setWhatsappForm({ id: "", name: "", link: "", active: true, related: [] });
                  setShowWhatsappModal(true);
                }}
              >
                <i className="fas fa-plus me-1" />Cadastrar Canal
              </button>
            </div>
            
            <div className="card-saas p-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Preview</th>
                      <th>Nome</th>
                      <th>Link de Convite</th>
                      <th>Itens Vinculados</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {whatsappGroups.map(g => (
                      <tr key={g.id}>
                        <td>{renderMedia(g.image, { width: "30px", height: "30px", display: "flex", justifyContent: "center", alignItems: "center" })}</td>
                        <td className="fw-bold text-primary-dark small">{g.name}</td>
                        <td className="small"><a href={g.link} target="_blank" rel="noreferrer">{g.link}</a></td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {g.relatedProducts.map(pid => {
                              const p = products.find(i => i.id === pid);
                              return p ? <span key={pid} className="badge bg-light text-primary border rounded-pill text-xxs">{p.name}</span> : null;
                            })}
                            {g.relatedServices.map(sid => {
                              const s = services.find(i => i.id === sid);
                              return s ? <span key={sid} className="badge bg-light text-success border rounded-pill text-xxs">{s.name}</span> : null;
                            })}
                          </div>
                        </td>
                        <td><span className={`badge bg-${g.active ? "success" : "secondary"}`}>{g.active ? "Ativo" : "Inativo"}</span></td>
                        <td>
                          <div className="btn-group">
                            <button className="btn btn-light btn-sm" onClick={() => {
                              setWhatsappForm({
                                id: g.id,
                                name: g.name,
                                link: g.link,
                                active: g.active,
                                related: [...g.relatedProducts, ...g.relatedServices]
                              });
                              setShowWhatsappModal(true);
                            }}><i className="fas fa-edit" /></button>
                            <button className="btn btn-light btn-sm text-danger" onClick={() => deleteWhatsappGroup(g.id)}><i className="fas fa-trash-can" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 10. EMPRESA */}
        {activePanel === "empresa" && (
          <div className="anim-fade-in card-saas p-4">
            <h5 className="fw-bold text-primary-dark mb-4">Metadados Empresa Coorganizadora</h5>
            <div className="row g-3">
              <div className="col-md-3 text-center p-3 border rounded border-dashed">
                <img src={LOGO_URL} alt="Logo preview" style={{ height: "45px", objectFit: "contain", marginBottom: "12px" }} />
                <div>Logo Risco Consultoria</div>
              </div>
              <div className="col-md-9">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Razão Social</label>
                    <input type="text" className="form-control" value={companyInfo.socialName || ""} onChange={e => setCompanyInfo({ ...companyInfo, socialName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Nome Fantasia</label>
                    <input type="text" className="form-control" value={companyInfo.tradeName || ""} onChange={e => setCompanyInfo({ ...companyInfo, tradeName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">CNPJ</label>
                    <input type="text" className="form-control" value={companyInfo.cnpj || ""} onChange={e => setCompanyInfo({ ...companyInfo, cnpj: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Email Principal</label>
                    <input type="email" class="form-control" value={companyInfo.email || ""} onChange={e => setCompanyInfo({ ...companyInfo, email: e.target.value })} />
                  </div>
                </div>
              </div>
            </div>
            <button className="btn btn-primary mt-4" onClick={() => { db.updateCompany(companyInfo); addToast("Empresa salva.", "success"); }}>
              <i className="fas fa-floppy-disk me-1" />Salvar Dados
            </button>
          </div>
        )}

        {/* 11. RELATÓRIOS */}
        {activePanel === "relatorios" && (
          <div className="anim-fade-in">
            <div className="card-saas p-4 mb-4 d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold text-primary-dark mb-0">Estatísticas Consolidadas</h5>
                <p className="text-muted small mb-0">Relatórios analíticos do protótipo.</p>
              </div>
              <button className="btn btn-success text-white" onClick={handleExportCSV}>
                <i className="fas fa-file-excel me-1" />Exportar CSV (Leads)
              </button>
            </div>

            <div className="row g-4">
              <div className="col-md-6">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Leads Interessados por Produto</h5>
                  <div style={{ height: "300px" }}><canvas ref={chartRelConvRef} /></div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card-saas p-4">
                  <h5 className="fw-bold text-primary-dark mb-3">Volume de Cadastros por Estado</h5>
                  <div style={{ height: "300px" }}><canvas ref={chartRelEstRef} /></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 12. CONFIGURAÇÕES */}
        {activePanel === "configuracoes" && (
          <div className="anim-fade-in row g-4">
            <div className="col-lg-6">
              <div className="card-saas p-4">
                <h5 className="fw-bold text-primary-dark mb-4">Preferências & Reset</h5>
                
                <div className="mb-4">
                  <label className="form-label fw-semibold">Limpar Banco de Dados local</label>
                  <p className="text-muted small">Restaura o mock inicial padrão da Risco Consultoria.</p>
                  <button className="btn btn-outline-danger" onClick={handleClearDatabase}>
                    <i className="fas fa-trash-can me-1" />Restaurar Banco de Dados (Reset)
                  </button>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Gerar Lead Fictício</label>
                  <p className="text-muted small">Crie leads aleatórios para validação imediata do dashboard.</p>
                  <button className="btn btn-success text-white" onClick={handleSeedMockClient}>
                    <i className="fas fa-wand-magic-sparkles me-1" />Gerar Cliente Aleatório
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* CLIENT DETAILED MODAL */}
      {selectedClient && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-primary-dark text-white">
                <h5 className="modal-title fw-bold"><i className="fas fa-user-tie me-2" />Ficha do Lead</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedClient(null)} />
              </div>
              <div className="modal-body p-4">
                <div className="row g-4">
                  <div className="col-md-3 text-center border-end">
                    <img src={selectedClient.avatar} className="rounded-circle border border-3 border-primary mb-3" width="100" height="100" alt="" />
                    <h5 className="fw-bold mb-1">{selectedClient.name}</h5>
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill">Ativo</span>
                  </div>
                  <div className="col-md-9">
                    <h6 className="fw-bold text-primary-dark border-bottom pb-2 mb-3">Dados Pessoais & Corporativos</h6>
                    <div className="row g-2 mb-4">
                      <div className="col-sm-6 small"><strong>CPF:</strong> {selectedClient.cpf}</div>
                      <div className="col-sm-6 small"><strong>Nascimento:</strong> {selectedClient.birthDate}</div>
                      <div className="col-sm-6 small"><strong>Sexo:</strong> {selectedClient.sex}</div>
                      <div className="col-sm-6 small"><strong>Estado Civil:</strong> {selectedClient.maritalStatus}</div>
                      <div className="col-sm-6 small"><strong>Empresa:</strong> {selectedClient.company}</div>
                      <div className="col-sm-6 small"><strong>Cargo:</strong> {selectedClient.role}</div>
                    </div>
                    <h6 className="fw-bold text-primary-dark border-bottom pb-2 mb-3">Contato & Endereço</h6>
                    <div className="row g-2 mb-4">
                      <div className="col-sm-6 small"><strong>Telefone:</strong> {selectedClient.phone}</div>
                      <div className="col-sm-6 small"><strong>WhatsApp:</strong> {selectedClient.whatsapp}</div>
                      <div className="col-sm-6 small"><strong>Email:</strong> {selectedClient.email}</div>
                      <div className="col-12 small"><strong>Endereço:</strong> {selectedClient.street}, {selectedClient.number}, {selectedClient.bairro}, {selectedClient.cidade} - {selectedClient.state}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedClient(null)}>Fechar Ficha</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CRUD PRODUCT MODAL */}
      {showProductModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{productForm.id ? "Editar Produto" : "Cadastrar Produto"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowProductModal(false)} />
              </div>
              <form onSubmit={saveProductSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nome do Produto *</label>
                    <input type="text" className="form-control" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Descrição *</label>
                    <textarea className="form-control" rows="3" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Categoria *</label>
                    <input type="text" className="form-control" value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Grupo WhatsApp Vinculado</label>
                    <div className="row g-2">
                      <div className="col-6">
                        <input type="text" className="form-control" placeholder="Nome Grupo" value={productForm.groupName} onChange={e => setProductForm({ ...productForm, groupName: e.target.value })} />
                      </div>
                      <div className="col-6">
                        <input type="text" className="form-control" placeholder="Link Convite" value={productForm.groupLink} onChange={e => setProductForm({ ...productForm, groupLink: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={productForm.active} onChange={e => setProductForm({ ...productForm, active: e.target.checked })} />
                    <label className="form-check-label">Produto Ativo</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowProductModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Salvar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CRUD SERVICE MODAL */}
      {showServiceModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">{serviceForm.id ? "Editar Serviço" : "Cadastrar Serviço"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowServiceModal(false)} />
              </div>
              <form onSubmit={saveServiceSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nome do Serviço *</label>
                    <input type="text" className="form-control" value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Descrição *</label>
                    <textarea className="form-control" rows="3" value={serviceForm.description} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Categoria *</label>
                    <input type="text" class="form-control" value={serviceForm.category} onChange={e => setServiceForm({ ...serviceForm, category: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Grupo WhatsApp Vinculado</label>
                    <div className="row g-2">
                      <div className="col-6">
                        <input type="text" className="form-control" placeholder="Nome Grupo" value={serviceForm.groupName} onChange={e => setServiceForm({ ...serviceForm, groupName: e.target.value })} />
                      </div>
                      <div className="col-6">
                        <input type="text" className="form-control" placeholder="Link Convite" value={serviceForm.groupLink} onChange={e => setServiceForm({ ...serviceForm, groupLink: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={serviceForm.active} onChange={e => setServiceForm({ ...serviceForm, active: e.target.checked })} />
                    <label className="form-check-label">Serviço Ativo</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowServiceModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-success text-white">Salvar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CRUD PLAYLIST SLIDE MODAL */}
      {showPlaylistModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Item da Playlist</h5>
                <button type="button" className="btn-close" onClick={() => setShowPlaylistModal(false)} />
              </div>
              <form onSubmit={savePlaylistItemSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Tipo de Slide</label>
                    <select className="form-select" value={playlistForm.type} onChange={e => setPlaylistForm({ ...playlistForm, type: e.target.value })}>
                      <option value="image">Imagem</option>
                      <option value="video">Vídeo Simulado</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">URL ou SVG Code</label>
                    <textarea className="form-control font-monospace" rows="4" value={playlistForm.url} onChange={e => setPlaylistForm({ ...playlistForm, url: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Duração (segundos)</label>
                    <input type="number" className="form-control" value={playlistForm.time} onChange={e => setPlaylistForm({ ...playlistForm, time: parseInt(e.target.value) })} required />
                  </div>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={playlistForm.active} onChange={e => setPlaylistForm({ ...playlistForm, active: e.target.checked })} />
                    <label className="form-check-label">Mídia Ativa</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowPlaylistModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Salvar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CRUD BRINDE MODAL */}
      {showBrindeModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Brinde de Estoque</h5>
                <button type="button" className="btn-close" onClick={() => setShowBrindeModal(false)} />
              </div>
              <form onSubmit={saveBrindeSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nome do Brinde *</label>
                    <input type="text" className="form-control" value={brindeForm.name} onChange={e => setBrindeForm({ ...brindeForm, name: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Categoria</label>
                    <select className="form-select" value={brindeForm.category} onChange={e => setBrindeForm({ ...brindeForm, category: e.target.value })}>
                      <option value="Brinde">Brinde (Físico)</option>
                      <option value="Cupom">Cupom (Desconto)</option>
                      <option value="Vale Compra">Vale Compra</option>
                    </select>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold">Quantidade Inicial</label>
                      <input type="number" className="form-control" value={brindeForm.totalQty} onChange={e => setBrindeForm({ ...brindeForm, totalQty: parseInt(e.target.value) })} required />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold">Quantidade Restante</label>
                      <input type="number" className="form-control" value={brindeForm.remainingQty} onChange={e => setBrindeForm({ ...brindeForm, remainingQty: parseInt(e.target.value) })} required />
                    </div>
                  </div>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={brindeForm.active} onChange={e => setBrindeForm({ ...brindeForm, active: e.target.checked })} />
                    <label className="form-check-label">Brinde Ativo</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowBrindeModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-warning text-dark fw-bold">Salvar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CRUD WHATSAPP MODAL */}
      {showWhatsappModal && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Canal do WhatsApp</h5>
                <button type="button" className="btn-close" onClick={() => setShowWhatsappModal(false)} />
              </div>
              <form onSubmit={saveWhatsappSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nome do Canal *</label>
                    <input type="text" className="form-control" value={whatsappForm.name} onChange={e => setWhatsappForm({ ...whatsappForm, name: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Link de Convite *</label>
                    <input type="url" className="form-control" placeholder="https://chat.whatsapp.com/..." value={whatsappForm.link} onChange={e => setWhatsappForm({ ...whatsappForm, link: e.target.value })} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Vincular a Produtos/Serviços</label>
                    <div className="row g-2">
                      {products.map(p => (
                        <div key={p.id} className="col-6">
                          <div className="form-check">
                            <input className="form-check-input" type="checkbox" checked={whatsappForm.related.includes(p.id)} onChange={() => toggleRelatedVinc(p.id)} />
                            <label className="form-check-label small">{p.name} (Prod)</label>
                          </div>
                        </div>
                      ))}
                      {services.map(s => (
                        <div key={s.id} className="col-6">
                          <div className="form-check">
                            <input className="form-check-input" type="checkbox" checked={whatsappForm.related.includes(s.id)} onChange={() => toggleRelatedVinc(s.id)} />
                            <label className="form-check-label small">{s.name} (Serv)</label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={whatsappForm.active} onChange={e => setWhatsappForm({ ...whatsappForm, active: e.target.checked })} />
                    <label className="form-check-label">Canal Ativo</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowWhatsappModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-success text-white">Salvar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
