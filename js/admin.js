// js/admin.js

document.addEventListener("DOMContentLoaded", () => {
  // Navigation & Core Panels
  const sidebarItems = document.querySelectorAll(".sidebar-menu-item");
  const adminPanels = document.querySelectorAll(".admin-panel");
  const panelTitleHeader = document.getElementById("panelTitleHeader");
  const btnToggleSidebar = document.getElementById("btnToggleSidebar");
  const adminSidebar = document.getElementById("adminSidebar");
  const btnThemeToggle = document.getElementById("btnThemeToggle");

  // System Wide Toast helper
  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast-custom ${type}`;
    
    let icon = "info-circle";
    if (type === "success") icon = "circle-check";
    if (type === "warning") icon = "triangle-exclamation";
    if (type === "danger") icon = "circle-xmark";
    
    toast.innerHTML = `
      <i class="fas fa-${icon}"></i>
      <div>${message}</div>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // --- THEME TOGGLE ---
  function initTheme() {
    const savedTheme = localStorage.getItem("risco360_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeToggleUI(savedTheme);
  }

  function updateThemeToggleUI(theme) {
    const icon = btnThemeToggle.querySelector("i");
    if (theme === "dark") {
      icon.className = "fas fa-sun text-warning";
      btnThemeToggle.title = "Ativar Modo Claro";
    } else {
      icon.className = "fas fa-moon text-primary-dark";
      btnThemeToggle.title = "Ativar Modo Escuro";
    }
  }

  btnThemeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("risco360_theme", nextTheme);
    updateThemeToggleUI(nextTheme);
    showToast(`Tema alterado para ${nextTheme === "dark" ? "Escuro" : "Claro"}`, "info");
    
    // Rerender charts on theme change to match background colors
    renderCharts();
  });

  // Mobile sidebar trigger
  btnToggleSidebar.addEventListener("click", (e) => {
    e.stopPropagation();
    adminSidebar.classList.toggle("mobile-open");
  });

  document.addEventListener("click", () => {
    adminSidebar.classList.remove("mobile-open");
  });

  adminSidebar.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // Sidebar Panel Switcher
  sidebarItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const panelId = item.getAttribute("data-panel");
      
      sidebarItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      adminPanels.forEach(p => p.classList.remove("active"));
      const activePanel = document.getElementById(`panel-${panelId}`);
      if (activePanel) {
        activePanel.classList.add("active");
      }

      const label = item.querySelector("span").textContent;
      panelTitleHeader.textContent = label;

      adminSidebar.classList.remove("mobile-open");
      
      // Load specific tab data
      loadTabContent(panelId);
    });
  });

  // --- TAB CONTENT ROUTING ---
  function loadTabContent(panelId) {
    window.RiscoDB.init(); // Refresh memory
    
    if (panelId === "dashboard") {
      renderDashboard();
    } else if (panelId === "clientes") {
      renderClientesTable();
      populateClientsFilterOptions();
    } else if (panelId === "produtos") {
      renderProductsCRUDTable();
    } else if (panelId === "servicos") {
      renderServicesCRUDTable();
    } else if (panelId === "playlist") {
      renderPlaylistAdmin();
    } else if (panelId === "qrcode") {
      renderQRConfigurator();
    } else if (panelId === "brindes") {
      renderBrindesCRUDTable();
    } else if (panelId === "sorteios") {
      renderSorteiosTab();
    } else if (panelId === "whatsapp") {
      renderWhatsappCRUDTable();
    } else if (panelId === "empresa") {
      renderCompanyDetails();
    } else if (panelId === "relatorios") {
      renderReports();
    }
  }

  // --- 1. DASHBOARD PANEL ---
  let chartInstances = {};
  
  function renderDashboard() {
    const clients = window.RiscoDB.getClients();
    const brindes = window.RiscoDB.getBrindes();
    
    // Metrics
    document.getElementById("kpiClientesTotal").textContent = clients.length;
    
    const todayStr = new Date().toISOString().split("T")[0];
    const registeredToday = clients.filter(c => c.dateJoined && c.dateJoined.startsWith(todayStr)).length;
    document.getElementById("kpiClientesHoje").textContent = registeredToday;
    
    const remainingPrizes = brindes.reduce((acc, b) => acc + (b.active ? b.remainingQty : 0), 0);
    document.getElementById("kpiBrindesTotal").textContent = remainingPrizes;
    
    // Recent clients list
    const recentClientsBody = document.getElementById("dashboardRecentClientsBody");
    recentClientsBody.innerHTML = "";
    
    clients.slice(0, 5).forEach(c => {
      const tr = document.createElement("tr");
      const dt = new Date(c.dateJoined).toLocaleDateString("pt-BR", {hour: '2-digit', minute:'2-digit'});
      tr.innerHTML = `
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${c.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="rounded-circle" width="32" height="32">
            <div class="fw-semibold small">${c.name}</div>
          </div>
        </td>
        <td class="small text-muted">${c.company} (${c.role})</td>
        <td class="small">${c.city} - ${c.state}</td>
        <td class="small font-monospace">${c.phone}</td>
        <td class="small text-muted">${dt}</td>
        <td>
          <button class="btn btn-light btn-sm btn-view-ficha" data-id="${c.id}" title="Ficha completa"><i class="fas fa-file-invoice text-primary"></i></button>
        </td>
      `;
      recentClientsBody.appendChild(tr);
    });

    // Re-bind view ficha buttons
    document.querySelectorAll(".btn-view-ficha").forEach(btn => {
      btn.addEventListener("click", () => {
        const cid = btn.getAttribute("data-id");
        openClientFicha(cid);
      });
    });

    // Render map & charts
    renderBrazilMap();
    renderCharts();
  }

  // Styled Futuristic Brazil Map Render
  function renderBrazilMap() {
    const clients = window.RiscoDB.getClients();
    
    // Count per state
    const stateCounts = {};
    clients.forEach(c => {
      if (c.state) {
        const st = c.state.toUpperCase().trim();
        stateCounts[st] = (stateCounts[st] || 0) + 1;
      }
    });

    const mapContainer = document.getElementById("brazilMapContainer");
    mapContainer.innerHTML = "";

    // Geolocation coordinates for visual nodes
    const statesGeo = [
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
      { id: "RS", name: "Rio Grande do Sul", x: 130, y: 410 },
    ];

    let svgContent = `
      <svg viewBox="0 0 350 450" class="brazil-map-svg" xmlns="http://www.w3.org/2000/svg">
        <!-- Connecting grid lines for futuristic effect -->
        <path d="M 60 100 L 140 110 L 210 120 L 260 100 L 280 150 L 240 190 L 190 220 L 160 240 L 220 260 L 260 290 L 190 310 L 150 340 L 170 380 L 130 410" fill="none" stroke="rgba(45, 108, 223, 0.15)" stroke-width="2"/>
        <path d="M 110 200 L 190 220 L 110 280 L 190 310" fill="none" stroke="rgba(45, 108, 223, 0.15)" stroke-width="1.5"/>
    `;

    statesGeo.forEach(st => {
      const count = stateCounts[st.id] || 0;
      let circleRadius = 8;
      let color = "rgba(100, 116, 139, 0.2)"; // Default gray empty
      let textColor = "var(--color-text-muted)";
      
      if (count > 0) {
        circleRadius = 8 + Math.min(count * 3, 20);
        color = count > 3 ? "var(--color-primary-dark)" : "var(--color-primary)";
        textColor = "#ffffff";
      }

      svgContent += `
        <g class="map-state-node" style="cursor: pointer;" onclick="alert('Estado: ${st.name} - Clientes: ${count}')">
          <circle cx="${st.x}" cy="${st.y}" r="${circleRadius}" fill="${color}" stroke="#ffffff" stroke-width="1.5" class="pulse-state"/>
          <text x="${st.x}" y="${st.y + 3}" font-family="Inter, sans-serif" font-size="8" font-weight="800" fill="${textColor}" text-anchor="middle">${st.id}</text>
          <title>${st.name}: ${count} leads</title>
        </g>
      `;
    });

    svgContent += `</svg>`;
    mapContainer.innerHTML = svgContent;
  }

  // Dynamic Chart.js renders
  function renderCharts() {
    const clients = window.RiscoDB.getClients();
    const products = window.RiscoDB.getProducts();

    // Destroy existing charts to reload fresh
    Object.keys(chartInstances).forEach(key => {
      if (chartInstances[key]) chartInstances[key].destroy();
    });

    // Helper for colors based on theme
    const theme = document.documentElement.getAttribute("data-theme");
    const gridColor = theme === "dark" ? "#334155" : "#E2E8F0";
    const labelColor = theme === "dark" ? "#94A3B8" : "#64748B";

    // 1. Cadastros por Hora (Line)
    const hourData = Array(24).fill(0);
    clients.forEach(c => {
      if (c.dateJoined) {
        const hour = new Date(c.dateJoined).getHours();
        hourData[hour]++;
      }
    });

    // Hours list (e.g., last 8 active hours or full range)
    const hoursLabels = Array.from({length: 24}, (_, i) => `${String(i).padStart(2, '0')}:00`);

    const ctxHora = document.getElementById("chartCadastrosHora").getContext("2d");
    chartInstances.cadastrosHora = new Chart(ctxHora, {
      type: "line",
      data: {
        labels: hoursLabels.slice(8, 20), // Show working hours for density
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

    // 2. Produtos Mais Procurados (Doughnut)
    const productCounts = {};
    clients.forEach(c => {
      if (c.selectedProducts) {
        c.selectedProducts.forEach(pid => {
          const p = window.RiscoDB.getProduct(pid);
          if (p) productCounts[p.name] = (productCounts[p.name] || 0) + 1;
        });
      }
    });

    const ctxProd = document.getElementById("chartProdutosProcura").getContext("2d");
    chartInstances.produtosProcura = new Chart(ctxProd, {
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

    // 3. Distribuição por Gênero (Pie)
    const sexCounts = { "Feminino": 0, "Masculino": 0, "Outros": 0 };
    clients.forEach(c => {
      if (c.sex === "Feminino") sexCounts["Feminino"]++;
      else if (c.sex === "Masculino") sexCounts["Masculino"]++;
      else sexCounts["Outros"]++;
    });

    const ctxGen = document.getElementById("chartGenero").getContext("2d");
    chartInstances.genero = new Chart(ctxGen, {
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

    // 4. Faixa Etária (Horizontal Bar)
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

    const ctxAge = document.getElementById("chartIdade").getContext("2d");
    chartInstances.idade = new Chart(ctxAge, {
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

  // --- 2. CLIENTES PANEL TABLE & FILTERS ---
  const filterClientSearch = document.getElementById("filterClientSearch");
  const filterClientState = document.getElementById("filterClientState");
  const filterClientSex = document.getElementById("filterClientSex");
  const filterClientProduct = document.getElementById("filterClientProduct");
  const btnResetFiltersClient = document.getElementById("btnResetFiltersClient");

  function populateClientsFilterOptions() {
    const clients = window.RiscoDB.getClients();
    const products = window.RiscoDB.getProducts();

    // Populate States filter
    const states = [...new Set(clients.map(c => c.state).filter(Boolean))];
    filterClientState.innerHTML = `<option value="">Filtrar Estado...</option>`;
    states.forEach(st => {
      filterClientState.innerHTML += `<option value="${st}">${st}</option>`;
    });

    // Populate Products filter
    filterClientProduct.innerHTML = `<option value="">Filtrar Produto...</option>`;
    products.forEach(p => {
      filterClientProduct.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    });
  }

  function renderClientesTable() {
    const clients = window.RiscoDB.getClients();
    const tableBody = document.getElementById("clientsTableBody");
    tableBody.innerHTML = "";

    // Filters values
    const query = filterClientSearch.value.toLowerCase();
    const filterState = filterClientState.value;
    const filterSex = filterClientSex.value;
    const filterProd = filterClientProduct.value;

    const filteredClients = clients.filter(c => {
      const matchQuery = c.name.toLowerCase().includes(query) ||
                         c.company.toLowerCase().includes(query) ||
                         c.email.toLowerCase().includes(query);
      
      const matchState = !filterState || c.state === filterState;
      const matchSex = !filterSex || c.sex === filterSex;
      const matchProduct = !filterProd || (c.selectedProducts && c.selectedProducts.includes(filterProd));

      return matchQuery && matchState && matchSex && matchProduct;
    });

    if (filteredClients.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Nenhum cliente localizado com os filtros ativos.</td></tr>`;
      return;
    }

    filteredClients.forEach(c => {
      const tr = document.createElement("tr");
      
      // Products badges
      const prodBadges = c.selectedProducts.map(pid => {
        const p = window.RiscoDB.getProduct(pid);
        return p ? `<span class="badge bg-light text-primary border border-primary-blue rounded-pill me-1" style="font-size:10px;">${p.name}</span>` : "";
      }).join("");

      tr.innerHTML = `
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${c.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="rounded-circle" width="36" height="36">
            <div>
              <div class="fw-semibold text-primary-dark">${c.name}</div>
              <small class="text-muted text-xs">${c.email}</small>
            </div>
          </div>
        </td>
        <td>
          <div class="small fw-semibold text-primary-dark">${c.company}</div>
          <div class="text-muted small">${c.role}</div>
        </td>
        <td><span class="small font-monospace">${c.city} - ${c.state}</span></td>
        <td>
          <div class="small"><i class="fas fa-phone text-muted me-1"></i> ${c.phone}</div>
          <div class="small"><i class="fab fa-whatsapp text-success me-1"></i> ${c.whatsapp}</div>
        </td>
        <td><div class="d-flex flex-wrap gap-1">${prodBadges}</div></td>
        <td><span class="badge bg-success-green bg-opacity-10 text-success-green rounded-pill">Ativo</span></td>
        <td>
          <div class="btn-group">
            <button class="btn btn-light btn-sm btn-view-ficha" data-id="${c.id}" title="Ver Ficha"><i class="fas fa-eye text-primary"></i></button>
            <button class="btn btn-light btn-sm text-danger btn-delete-client" data-id="${c.id}" title="Excluir"><i class="fas fa-trash-can"></i></button>
          </div>
        </td>
      `;
      tableBody.appendChild(tr);
    });

    // Bindings
    tableBody.querySelectorAll(".btn-view-ficha").forEach(btn => {
      btn.addEventListener("click", () => openClientFicha(btn.getAttribute("data-id")));
    });
    tableBody.querySelectorAll(".btn-delete-client").forEach(btn => {
      btn.addEventListener("click", () => deleteClientAction(btn.getAttribute("data-id")));
    });
  }

  // Filter triggers
  [filterClientSearch, filterClientState, filterClientSex, filterClientProduct].forEach(el => {
    el.addEventListener("input", renderClientesTable);
    el.addEventListener("change", renderClientesTable);
  });

  btnResetFiltersClient.addEventListener("click", () => {
    filterClientSearch.value = "";
    filterClientState.value = "";
    filterClientSex.value = "";
    filterClientProduct.value = "";
    renderClientesTable();
  });

  function openClientFicha(id) {
    const client = window.RiscoDB.getClient(id);
    if (!client) return;

    const modalBody = document.getElementById("clientDetailBody");
    const dt = new Date(client.dateJoined).toLocaleString("pt-BR");

    const prods = client.selectedProducts.map(pid => {
      const p = window.RiscoDB.getProduct(pid);
      return p ? `<li class="list-group-item small d-flex align-items-center gap-2"><i class="fas fa-circle-check text-primary"></i> ${p.name}</li>` : "";
    }).join("");

    const servs = client.selectedServices.map(sid => {
      const s = window.RiscoDB.getService(sid);
      return s ? `<li class="list-group-item small d-flex align-items-center gap-2"><i class="fas fa-circle-check text-success"></i> ${s.name}</li>` : "";
    }).join("");

    modalBody.innerHTML = `
      <div class="row g-4">
        <div class="col-md-3 text-center border-end">
          <img src="${client.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="rounded-circle border border-3 border-primary mb-3" width="100" height="100">
          <h5 class="fw-bold mb-1">${client.name}</h5>
          <span class="badge bg-success-green bg-opacity-10 text-success-green rounded-pill">Ativo</span>
          <div class="text-muted small mt-3">Registrado em:<br><strong class="text-dark small">${dt}</strong></div>
        </div>
        <div class="col-md-9">
          <h6 class="fw-bold text-primary-dark border-bottom pb-2 mb-3">Dados Pessoais & Corporativos</h6>
          <div class="row g-2 mb-4">
            <div class="col-sm-6 small"><strong>CPF:</strong> ${client.cpf}</div>
            <div class="col-sm-6 small"><strong>Nascimento:</strong> ${client.birthDate}</div>
            <div class="col-sm-6 small"><strong>Sexo:</strong> ${client.sex}</div>
            <div class="col-sm-6 small"><strong>Estado Civil:</strong> ${client.maritalStatus}</div>
            <div class="col-sm-6 small"><strong>Empresa:</strong> ${client.company}</div>
            <div class="col-sm-6 small"><strong>Cargo:</strong> ${client.role}</div>
          </div>
          
          <h6 class="fw-bold text-primary-dark border-bottom pb-2 mb-3">Contato & Endereço</h6>
          <div class="row g-2 mb-4">
            <div class="col-sm-6 small"><strong>Telefone:</strong> ${client.phone}</div>
            <div class="col-sm-6 small"><strong>WhatsApp:</strong> ${client.whatsapp}</div>
            <div class="col-sm-6 small"><strong>Email:</strong> ${client.email}</div>
            <div class="col-sm-6 small"><strong>Redes:</strong> In: ${client.instagram || '-'} | Li: ${client.linkedin || '-'}</div>
            <div class="col-12 small"><strong>Endereço:</strong> ${client.street}, ${client.number} ${client.complement ? ' - ' + client.complement : ''}, ${client.neighborhood}, ${client.city} - ${client.state} (CEP: ${client.cep})</div>
          </div>

          <div class="row g-3">
            <div class="col-sm-6">
              <h6 class="fw-bold text-primary-dark border-bottom pb-2 mb-2">Produtos de Interesse</h6>
              <ul class="list-group list-group-flush">${prods || '<li class="list-group-item text-muted small">Nenhum</li>'}</ul>
            </div>
            <div class="col-sm-6">
              <h6 class="fw-bold text-primary-dark border-bottom pb-2 mb-2">Serviços de Interesse</h6>
              <ul class="list-group list-group-flush">${servs || '<li class="list-group-item text-muted small">Nenhum</li>'}</ul>
            </div>
          </div>
        </div>
      </div>
    `;

    const myModal = new bootstrap.Modal(document.getElementById("clientDetailModal"));
    myModal.show();
  }

  function deleteClientAction(id) {
    if (confirm("Deseja realmente remover este cliente do protótipo?")) {
      window.RiscoDB.deleteClient(id);
      renderClientesTable();
      showToast("Cliente removido com sucesso.", "danger");
    }
  }

  // --- 3. PRODUTOS PANEL CRUD ---
  const productCrudForm = document.getElementById("productCrudForm");
  const productCrudModal = new bootstrap.Modal(document.getElementById("productCrudModal"));
  const btnNewProduct = document.getElementById("btnNewProduct");

  btnNewProduct.addEventListener("click", () => {
    document.getElementById("productModalTitle").textContent = "Cadastrar Produto";
    document.getElementById("crudProductId").value = "";
    productCrudForm.reset();
    productCrudModal.show();
  });

  productCrudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pid = document.getElementById("crudProductId").value;
    const name = document.getElementById("crudProductName").value;
    const desc = document.getElementById("crudProductDesc").value;
    const cat = document.getElementById("crudProductCat").value;
    const active = document.getElementById("crudProductActive").checked;
    
    const gName = document.getElementById("crudProductGroupName").value;
    const gLink = document.getElementById("crudProductGroupLink").value;
    const whatsappGroup = gName ? { name: gName, image: "", link: gLink } : null;

    const payload = { name, description: desc, category: cat, active };
    if (whatsappGroup) payload.whatsappGroup = whatsappGroup;

    if (pid) {
      window.RiscoDB.updateProduct(pid, payload);
      showToast("Produto atualizado.", "success");
    } else {
      window.RiscoDB.addProduct(payload);
      showToast("Produto criado com sucesso.", "success");
    }
    
    productCrudModal.hide();
    renderProductsCRUDTable();
  });

  function renderProductsCRUDTable() {
    const prods = window.RiscoDB.getProducts();
    const tbody = document.getElementById("productsTableBody");
    tbody.innerHTML = "";

    prods.forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><div style="width:40px;height:40px;display:flex;align-items:center;">${p.image}</div></td>
        <td class="fw-bold text-primary-dark small">${p.name}</td>
        <td class="small text-muted" style="max-width:250px;">${p.description}</td>
        <td><span class="badge bg-light text-dark border small">${p.category}</span></td>
        <td class="small">${p.whatsappGroup ? p.whatsappGroup.name : "<span class='text-muted'>Não vinculado</span>"}</td>
        <td><span class="badge bg-${p.active ? 'success' : 'secondary'}">${p.active ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div class="btn-group">
            <button class="btn btn-light btn-sm btn-edit-prod" data-id="${p.id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-light btn-sm text-danger btn-delete-prod" data-id="${p.id}"><i class="fas fa-trash-can"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Bindings
    tbody.querySelectorAll(".btn-edit-prod").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = window.RiscoDB.getProduct(btn.getAttribute("data-id"));
        if (!p) return;
        document.getElementById("productModalTitle").textContent = "Editar Produto";
        document.getElementById("crudProductId").value = p.id;
        document.getElementById("crudProductName").value = p.name;
        document.getElementById("crudProductDesc").value = p.description;
        document.getElementById("crudProductCat").value = p.category;
        document.getElementById("crudProductActive").checked = p.active;
        if (p.whatsappGroup) {
          document.getElementById("crudProductGroupName").value = p.whatsappGroup.name || "";
          document.getElementById("crudProductGroupLink").value = p.whatsappGroup.link || "";
        } else {
          document.getElementById("crudProductGroupName").value = "";
          document.getElementById("crudProductGroupLink").value = "";
        }
        productCrudModal.show();
      });
    });

    tbody.querySelectorAll(".btn-delete-prod").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Excluir este produto?")) {
          window.RiscoDB.deleteProduct(btn.getAttribute("data-id"));
          renderProductsCRUDTable();
          showToast("Produto excluído.", "danger");
        }
      });
    });
  }

  // --- 4. SERVICOS PANEL CRUD ---
  const serviceCrudForm = document.getElementById("serviceCrudForm");
  const serviceCrudModal = new bootstrap.Modal(document.getElementById("serviceCrudModal"));
  const btnNewService = document.getElementById("btnNewService");

  btnNewService.addEventListener("click", () => {
    document.getElementById("serviceModalTitle").textContent = "Cadastrar Serviço";
    document.getElementById("crudServiceId").value = "";
    serviceCrudForm.reset();
    serviceCrudModal.show();
  });

  serviceCrudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const sid = document.getElementById("crudServiceId").value;
    const name = document.getElementById("crudServiceName").value;
    const desc = document.getElementById("crudServiceDesc").value;
    const cat = document.getElementById("crudServiceCat").value;
    const active = document.getElementById("crudServiceActive").checked;
    
    const gName = document.getElementById("crudServiceGroupName").value;
    const gLink = document.getElementById("crudServiceGroupLink").value;
    const whatsappGroup = gName ? { name: gName, image: "", link: gLink } : null;

    const payload = { name, description: desc, category: cat, active };
    if (whatsappGroup) payload.whatsappGroup = whatsappGroup;

    if (sid) {
      window.RiscoDB.updateService(sid, payload);
      showToast("Serviço atualizado.", "success");
    } else {
      window.RiscoDB.addService(payload);
      showToast("Serviço criado com sucesso.", "success");
    }
    
    serviceCrudModal.hide();
    renderServicesCRUDTable();
  });

  function renderServicesCRUDTable() {
    const servs = window.RiscoDB.getServices();
    const tbody = document.getElementById("servicesTableBody");
    tbody.innerHTML = "";

    servs.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><div style="width:40px;height:40px;display:flex;align-items:center;">${s.image}</div></td>
        <td class="fw-bold text-primary-dark small">${s.name}</td>
        <td class="small text-muted" style="max-width:250px;">${s.description}</td>
        <td><span class="badge bg-light text-dark border small">${s.category}</span></td>
        <td class="small">${s.whatsappGroup ? s.whatsappGroup.name : "<span class='text-muted'>Não vinculado</span>"}</td>
        <td><span class="badge bg-${s.active ? 'success' : 'secondary'}">${s.active ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div class="btn-group">
            <button class="btn btn-light btn-sm btn-edit-serv" data-id="${s.id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-light btn-sm text-danger btn-delete-serv" data-id="${s.id}"><i class="fas fa-trash-can"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Bindings
    tbody.querySelectorAll(".btn-edit-serv").forEach(btn => {
      btn.addEventListener("click", () => {
        const s = window.RiscoDB.getService(btn.getAttribute("data-id"));
        if (!s) return;
        document.getElementById("serviceModalTitle").textContent = "Editar Serviço";
        document.getElementById("crudServiceId").value = s.id;
        document.getElementById("crudServiceName").value = s.name;
        document.getElementById("crudServiceDesc").value = s.description;
        document.getElementById("crudServiceCat").value = s.category;
        document.getElementById("crudServiceActive").checked = s.active;
        if (s.whatsappGroup) {
          document.getElementById("crudServiceGroupName").value = s.whatsappGroup.name || "";
          document.getElementById("crudServiceGroupLink").value = s.whatsappGroup.link || "";
        } else {
          document.getElementById("crudServiceGroupName").value = "";
          document.getElementById("crudServiceGroupLink").value = "";
        }
        serviceCrudModal.show();
      });
    });

    tbody.querySelectorAll(".btn-delete-serv").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Excluir este serviço?")) {
          window.RiscoDB.deleteService(btn.getAttribute("data-id"));
          renderServicesCRUDTable();
          showToast("Serviço excluído.", "danger");
        }
      });
    });
  }

  // --- 5. PLAYLIST PANEL ---
  const playlistAdminList = document.getElementById("playlistAdminList");
  const playlistSettingsForm = document.getElementById("playlistSettingsForm");
  const playlistCrudForm = document.getElementById("playlistCrudForm");
  const playlistCrudModal = new bootstrap.Modal(document.getElementById("playlistCrudModal"));
  const btnNewPlaylistItem = document.getElementById("btnNewPlaylistItem");

  btnNewPlaylistItem.addEventListener("click", () => {
    document.getElementById("playlistModalTitle").textContent = "Adicionar Item";
    document.getElementById("crudPlaylistId").value = "";
    playlistCrudForm.reset();
    playlistCrudModal.show();
  });

  playlistCrudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pid = document.getElementById("crudPlaylistId").value;
    const type = document.getElementById("crudPlaylistType").value;
    const url = document.getElementById("crudPlaylistUrl").value;
    const time = parseInt(document.getElementById("crudPlaylistTime").value);
    const active = document.getElementById("crudPlaylistActive").checked;

    let playlist = window.RiscoDB.getPlaylist();

    if (pid) {
      const idx = playlist.findIndex(item => item.id === pid);
      if (idx !== -1) {
        playlist[idx] = { ...playlist[idx], type, url, time, active };
      }
    } else {
      playlist.push({
        id: "item_" + Date.now(),
        type,
        url,
        time,
        active,
        order: playlist.length + 1
      });
    }

    window.RiscoDB.savePlaylist(playlist);
    playlistCrudModal.hide();
    renderPlaylistAdmin();
    showToast("Playlist salva.", "success");
  });

  playlistSettingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const orientation = document.getElementById("settingPlaylistOrientation").value;
    const defaultTime = parseInt(document.getElementById("settingPlaylistDefaultTime").value);
    const loop = document.getElementById("settingPlaylistLoop").checked;
    
    // Save to custom database sub-attributes
    const dbData = window.RiscoDB.data;
    dbData.playlistSettings = { orientation, defaultTime, loop };
    window.RiscoDB.save();
    
    showToast("Configurações da TV aplicadas.", "success");
  });

  function renderPlaylistAdmin() {
    const playlist = window.RiscoDB.getPlaylist();
    playlistAdminList.innerHTML = "";
    
    playlist.sort((a,b) => a.order - b.order).forEach((item, idx) => {
      const div = document.createElement("div");
      div.className = "playlist-admin-item";
      
      let previewHtml = "";
      if (item.url.startsWith("<svg") || item.url.startsWith("data:image/svg+xml")) {
        if (item.url.startsWith("data:image/svg+xml;utf8,")) {
          previewHtml = decodeURIComponent(item.url.replace("data:image/svg+xml;utf8,", ""));
        } else {
          previewHtml = item.url;
        }
      } else {
        previewHtml = `<img src="${item.url}" alt="Preview">`;
      }

      div.innerHTML = `
        <div class="playlist-admin-preview">${previewHtml}</div>
        <div class="flex-grow-1">
          <h6 class="fw-bold mb-1">Slide #${item.order} (${item.type === 'video' ? 'Vídeo Simulado' : 'Imagem'})</h6>
          <small class="text-muted">Tempo de exibição: <strong>${item.time}s</strong> | Status: <strong class="${item.active ? 'text-success' : 'text-danger'}">${item.active ? 'Ativo' : 'Inativo'}</strong></small>
        </div>
        <div class="d-flex gap-1">
          <button class="btn btn-light btn-sm btn-move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
          <button class="btn btn-light btn-sm btn-move-down" data-idx="${idx}" ${idx === playlist.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
          <button class="btn btn-light btn-sm btn-edit-slide" data-id="${item.id}"><i class="fas fa-edit"></i></button>
          <button class="btn btn-light btn-sm text-danger btn-delete-slide" data-id="${item.id}"><i class="fas fa-trash-can"></i></button>
        </div>
      `;
      playlistAdminList.appendChild(div);
    });

    // Populate Settings Inputs
    const dbData = window.RiscoDB.data;
    if (dbData.playlistSettings) {
      document.getElementById("settingPlaylistOrientation").value = dbData.playlistSettings.orientation || "horizontal";
      document.getElementById("settingPlaylistDefaultTime").value = dbData.playlistSettings.defaultTime || 7;
      document.getElementById("settingPlaylistLoop").checked = dbData.playlistSettings.loop !== false;
    }

    // Bindings
    playlistAdminList.querySelectorAll(".btn-move-up").forEach(btn => {
      btn.addEventListener("click", () => movePlaylistItem(parseInt(btn.getAttribute("data-idx")), -1));
    });
    playlistAdminList.querySelectorAll(".btn-move-down").forEach(btn => {
      btn.addEventListener("click", () => movePlaylistItem(parseInt(btn.getAttribute("data-idx")), 1));
    });
    playlistAdminList.querySelectorAll(".btn-edit-slide").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = window.RiscoDB.getPlaylist().find(i => i.id === btn.getAttribute("data-id"));
        if (!item) return;
        document.getElementById("playlistModalTitle").textContent = "Editar Item de Mídia";
        document.getElementById("crudPlaylistId").value = item.id;
        document.getElementById("crudPlaylistType").value = item.type;
        document.getElementById("crudPlaylistUrl").value = item.url;
        document.getElementById("crudPlaylistTime").value = item.time;
        document.getElementById("crudPlaylistActive").checked = item.active;
        playlistCrudModal.show();
      });
    });
    playlistAdminList.querySelectorAll(".btn-delete-slide").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Excluir este slide?")) {
          const list = window.RiscoDB.getPlaylist().filter(i => i.id !== btn.getAttribute("data-id"));
          list.forEach((it, i) => it.order = i + 1); // Reset indexes
          window.RiscoDB.savePlaylist(list);
          renderPlaylistAdmin();
          showToast("Slide excluído.", "danger");
        }
      });
    });
  }

  function movePlaylistItem(idx, direction) {
    let playlist = window.RiscoDB.getPlaylist();
    const temp = playlist[idx];
    playlist[idx] = playlist[idx + direction];
    playlist[idx + direction] = temp;
    
    // Recalculate orders
    playlist.forEach((it, i) => it.order = i + 1);
    window.RiscoDB.savePlaylist(playlist);
    renderPlaylistAdmin();
  }

  // --- 6. QR CODE DESIGNER CONFIGURATOR ---
  const settingQRPosition = document.getElementById("settingQRPosition");
  const settingQRColor = document.getElementById("settingQRColor");
  const settingQRColorPicker = document.getElementById("settingQRColorPicker");
  const settingQRSize = document.getElementById("settingQRSize");
  const qrSizeVal = document.getElementById("qrSizeVal");
  const settingQRBorder = document.getElementById("settingQRBorder");
  const settingQRTextTop = document.getElementById("settingQRTextTop");
  const settingQRTextBottom = document.getElementById("settingQRTextBottom");
  const settingQRActive = document.getElementById("settingQRActive");
  const settingQRLogo = document.getElementById("settingQRLogo");
  const btnSaveQRCodeSettings = document.getElementById("btnSaveQRCodeSettings");
  
  const miniTVMockup = document.getElementById("miniTVMockup");
  const miniQR = document.getElementById("miniQR");
  const miniQRTextTop = document.getElementById("miniQRTextTop");
  const miniQRTextBottom = document.getElementById("miniQRTextBottom");
  const miniQRIcon = document.getElementById("miniQRIcon");

  function renderQRConfigurator() {
    const settings = window.RiscoDB.getQRCodeSettings();
    
    // Fill form
    settingQRPosition.value = settings.position;
    settingQRColor.value = settings.color;
    settingQRColorPicker.value = settings.color;
    settingQRSize.value = settings.size;
    qrSizeVal.textContent = `${settings.size}px`;
    settingQRBorder.value = settings.border || 4;
    settingQRTextTop.value = settings.topText;
    settingQRTextBottom.value = settings.bottomText;
    settingQRActive.checked = settings.active;
    settingQRLogo.checked = !!settings.logoUrl;

    updateMiniTVMockup();
  }

  function updateMiniTVMockup() {
    // Apply configurations to the mini TV preview container
    const dbData = window.RiscoDB.data;
    const orientation = dbData.playlistSettings ? dbData.playlistSettings.orientation : "horizontal";
    
    if (orientation === "vertical") {
      miniTVMockup.className = "mini-tv-mockup vertical";
    } else {
      miniTVMockup.className = "mini-tv-mockup";
    }

    if (!settingQRActive.checked) {
      miniQR.style.display = "none";
      return;
    }
    miniQR.style.display = "flex";

    // Position
    miniQR.className = "mini-tv-qr-overlay";
    const pos = settingQRPosition.value;
    if (pos === "top-left") miniQR.classList.add("mini-pos-top-left");
    else if (pos === "top-right") miniQR.classList.add("mini-pos-top-right");
    else if (pos === "bottom-left") miniQR.classList.add("mini-pos-bottom-left");
    else if (pos === "center") miniQR.classList.add("mini-pos-center");
    else miniQR.classList.add("mini-pos-bottom-right");

    // Colors
    miniQR.style.borderColor = settingQRColor.value;
    miniQRTextTop.style.color = settingQRColor.value;
    miniQRIcon.style.color = settingQRColor.value;

    // Text overrides
    miniQRTextTop.textContent = settingQRTextTop.value.substring(0, 15);
    const btext = settingQRTextBottom.value.split("\n")[0] || "SCAN";
    miniQRTextBottom.textContent = btext.substring(0, 15);
  }

  // Live adjustments bind
  [settingQRPosition, settingQRColor, settingQRColorPicker, settingQRSize, settingQRBorder, settingQRTextTop, settingQRTextBottom, settingQRActive, settingQRLogo].forEach(input => {
    input.addEventListener("input", () => {
      if (input === settingQRColorPicker) {
        settingQRColor.value = settingQRColorPicker.value;
      }
      if (input === settingQRColor) {
        settingQRColorPicker.value = settingQRColor.value;
      }
      qrSizeVal.textContent = `${settingQRSize.value}px`;
      updateMiniTVMockup();
    });
  });

  btnSaveQRCodeSettings.addEventListener("click", () => {
    const payload = {
      position: settingQRPosition.value,
      color: settingQRColor.value,
      size: parseInt(settingQRSize.value),
      border: parseInt(settingQRBorder.value),
      topText: settingQRTextTop.value,
      bottomText: settingQRTextBottom.value,
      active: settingQRActive.checked,
      logoUrl: settingQRLogo.checked ? "data:image/svg..." : ""
    };
    
    window.RiscoDB.updateQRCodeSettings(payload);
    showToast("QR Code atualizado na TV com sucesso!", "success");
  });

  // --- 7. BRINDES CRUD ---
  const brindeCrudForm = document.getElementById("brindeCrudForm");
  const brindeCrudModal = new bootstrap.Modal(document.getElementById("brindeCrudModal"));
  const btnNewBrinde = document.getElementById("btnNewBrinde");

  btnNewBrinde.addEventListener("click", () => {
    document.getElementById("brindeModalTitle").textContent = "Novo Brinde";
    document.getElementById("crudBrindeId").value = "";
    brindeCrudForm.reset();
    brindeCrudModal.show();
  });

  brindeCrudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const bid = document.getElementById("crudBrindeId").value;
    const name = document.getElementById("crudBrindeName").value;
    const category = document.getElementById("crudBrindeCat").value;
    const totalQty = parseInt(document.getElementById("crudBrindeTotal").value);
    const remainingQty = parseInt(document.getElementById("crudBrindeRemaining").value);
    const active = document.getElementById("crudBrindeActive").checked;

    const payload = { name, category, totalQty, remainingQty, active };

    if (bid) {
      window.RiscoDB.updateBrinde(bid, payload);
      showToast("Brinde modificado.", "success");
    } else {
      window.RiscoDB.addBrinde(payload);
      showToast("Brinde adicionado.", "success");
    }
    
    brindeCrudModal.hide();
    renderBrindesCRUDTable();
  });

  function renderBrindesCRUDTable() {
    const list = window.RiscoDB.getBrindes();
    const tbody = document.getElementById("brindesTableBody");
    tbody.innerHTML = "";

    list.forEach(b => {
      const tr = document.createElement("tr");
      
      // Calculate inventory bar percentage
      const pct = Math.max(0, Math.min(100, (b.remainingQty / b.totalQty) * 100));
      let barClass = "bg-success";
      if (pct < 15) barClass = "bg-danger";
      else if (pct < 50) barClass = "bg-warning";

      tr.innerHTML = `
        <td><div style="width:30px;height:30px;">${b.image}</div></td>
        <td class="fw-bold text-primary-dark small">${b.name}</td>
        <td><span class="badge bg-light text-dark border small">${b.category}</span></td>
        <td><strong class="small">${b.totalQty}</strong></td>
        <td><strong class="small text-primary-dark">${b.remainingQty}</strong></td>
        <td>
          <div class="d-flex align-items-center gap-2" style="width:130px;">
            <div class="progress flex-grow-1" style="height: 6px;">
              <div class="progress-bar ${barClass}" role="progressbar" style="width: ${pct}%"></div>
            </div>
            <span class="small font-monospace text-xs">${Math.round(pct)}%</span>
          </div>
        </td>
        <td><span class="badge bg-${b.active ? 'success' : 'secondary'}">${b.active ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div class="btn-group">
            <button class="btn btn-light btn-sm btn-edit-brinde" data-id="${b.id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-light btn-sm text-danger btn-delete-brinde" data-id="${b.id}"><i class="fas fa-trash-can"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-brinde").forEach(btn => {
      btn.addEventListener("click", () => {
        const b = window.RiscoDB.getBrindes().find(i => i.id === btn.getAttribute("data-id"));
        if (!b) return;
        document.getElementById("brindeModalTitle").textContent = "Editar Brinde";
        document.getElementById("crudBrindeId").value = b.id;
        document.getElementById("crudBrindeName").value = b.name;
        document.getElementById("crudBrindeCat").value = b.category;
        document.getElementById("crudBrindeTotal").value = b.totalQty;
        document.getElementById("crudBrindeRemaining").value = b.remainingQty;
        document.getElementById("crudBrindeActive").checked = b.active;
        brindeCrudModal.show();
      });
    });

    tbody.querySelectorAll(".btn-delete-brinde").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Excluir este brinde?")) {
          window.RiscoDB.deleteBrinde(btn.getAttribute("data-id"));
          renderBrindesCRUDTable();
          showToast("Brinde removido.", "danger");
        }
      });
    });
  }

  // --- 8. SORTEIOS PANEL ROULETTE ---
  const rafflePrizeSelect = document.getElementById("rafflePrizeSelect");
  const raffleFilterState = document.getElementById("raffleFilterState");
  const raffleFilterProduct = document.getElementById("raffleFilterProduct");
  const raffleFilterSex = document.getElementById("raffleFilterSex");
  const raffleFilterCity = document.getElementById("raffleFilterCity");
  const raffleRepeatWinner = document.getElementById("raffleRepeatWinner");
  const raffleWinnerCount = document.getElementById("raffleWinnerCount");
  const btnExecuteRaffle = document.getElementById("btnExecuteRaffle");
  const casinoSpinnerBelt = document.getElementById("casinoSpinnerBelt");
  const rafflesHistoryBody = document.getElementById("rafflesHistoryBody");
  const raffleCandidatesCount = document.getElementById("raffleCandidatesCount");

  function renderSorteiosTab() {
    const brindes = window.RiscoDB.getBrindes().filter(b => b.active && b.remainingQty > 0);
    const clients = window.RiscoDB.getClients();
    const products = window.RiscoDB.getProducts();

    // Populate prizes
    rafflePrizeSelect.innerHTML = `<option value="" selected disabled>Escolha o prêmio...</option>`;
    brindes.forEach(b => {
      rafflePrizeSelect.innerHTML += `<option value="${b.id}">${b.name} (${b.remainingQty} rest.)</option>`;
    });

    // Populate States filter
    const states = [...new Set(clients.map(c => c.state).filter(Boolean))];
    raffleFilterState.innerHTML = `<option value="">Todos os Estados</option>`;
    states.forEach(st => {
      raffleFilterState.innerHTML += `<option value="${st}">${st}</option>`;
    });

    // Populate Products filter
    raffleFilterProduct.innerHTML = `<option value="">Todos os Produtos</option>`;
    products.forEach(p => {
      raffleFilterProduct.innerHTML += `<option value="${p.id}">${p.name}</option>`;
    });

    updateRaffleCandidatesCount();
    renderRafflesHistoryTable();
  }

  function getRaffleCandidates() {
    const clients = window.RiscoDB.getClients();
    const raffles = window.RiscoDB.getRaffles();
    
    const filterState = raffleFilterState.value;
    const filterCity = raffleFilterCity.value.trim().toLowerCase();
    const filterProd = raffleFilterProduct.value;
    const filterSex = raffleFilterSex.value;
    const allowRepeat = raffleRepeatWinner.checked;

    // Filter out previous winners if not allowed
    const previousWinnersIds = raffles.map(r => r.winnerId);

    return clients.filter(c => {
      if (!allowRepeat && previousWinnersIds.includes(c.id)) return false;
      
      const matchState = !filterState || c.state === filterState;
      const matchCity = !filterCity || c.city.toLowerCase().includes(filterCity);
      const matchProduct = !filterProd || (c.selectedProducts && c.selectedProducts.includes(filterProd));
      const matchSex = !filterSex || c.sex === filterSex;

      return matchState && matchCity && matchProduct && matchSex;
    });
  }

  function updateRaffleCandidatesCount() {
    const candidates = getRaffleCandidates();
    raffleCandidatesCount.textContent = candidates.length;
    btnExecuteRaffle.disabled = candidates.length === 0 || !rafflePrizeSelect.value;
  }

  [rafflePrizeSelect, raffleFilterState, raffleFilterProduct, raffleFilterSex, raffleFilterCity, raffleRepeatWinner].forEach(el => {
    el.addEventListener("change", updateRaffleCandidatesCount);
    el.addEventListener("input", updateRaffleCandidatesCount);
  });

  // Execute casino-style slot raffle
  btnExecuteRaffle.addEventListener("click", () => {
    const prizeId = rafflePrizeSelect.value;
    const prize = window.RiscoDB.getBrindes().find(b => b.id === prizeId);
    if (!prize) return;

    const candidates = getRaffleCandidates();
    if (candidates.length === 0) return;

    // Disable triggers during raffle
    btnExecuteRaffle.disabled = true;
    
    // Choose winner randomly
    const winner = candidates[Math.floor(Math.random() * candidates.length)];

    // Build roulette cards: repeat candidates to fill a belt of 30 cards
    casinoSpinnerBelt.innerHTML = "";
    casinoSpinnerBelt.style.transition = "none";
    casinoSpinnerBelt.style.left = "0px";
    
    const beltSize = 40;
    const beltList = [];
    
    for (let i = 0; i < beltSize; i++) {
      // Pick random client for cards
      const c = candidates[Math.floor(Math.random() * candidates.length)];
      beltList.push(c);
    }
    
    // Inject winning card exactly at index 35 (so it halts on it)
    beltList[35] = winner;

    beltList.forEach((c, idx) => {
      const card = document.createElement("div");
      card.className = "casino-candidate-card";
      if (idx === 35) card.id = "winning-card-slot";
      
      card.innerHTML = `
        <div class="fw-bold text-primary-dark text-truncate w-100">${c.name.split(" ")[0]} ${c.name.split(" ")[1] || ''}</div>
        <small class="text-muted text-xs">${c.company.substring(0, 18)}</small>
        <span class="badge bg-light text-primary border rounded-pill mt-1" style="font-size:9px;">${c.state}</span>
      `;
      casinoSpinnerBelt.appendChild(card);
    });

    // Run animation: move left offset by card width (180px card + 15px gap = 195px each)
    const cardWidth = 195;
    // Align index 35 exactly in the center indicator (offsets: viewport center minus half card width)
    const containerCenter = document.querySelector(".casino-spinner-container").offsetWidth / 2;
    const targetLeft = -((35 * cardWidth) + (cardWidth / 2) - containerCenter);

    // Trigger transition next tick
    setTimeout(() => {
      casinoSpinnerBelt.style.transition = "left 4.5s cubic-bezier(0.1, 0.8, 0.1, 1)";
      casinoSpinnerBelt.style.left = `${targetLeft}px`;
    }, 50);

    // Halt trigger
    setTimeout(() => {
      // Award highlights
      const winCard = document.getElementById("winning-card-slot");
      if (winCard) winCard.classList.add("active-winning");

      // Save Raffle to db
      window.RiscoDB.addRaffle({
        prizeId: prize.id,
        prizeName: prize.name,
        winnerId: winner.id,
        winnerName: winner.name,
        winnerCity: winner.city,
        winnerState: winner.state
      });

      // Decrement prize remaining count
      window.RiscoDB.updateBrinde(prize.id, { remainingQty: prize.remainingQty - 1 });

      showToast(`Parabéns para o vencedor: ${winner.name}!`, "success");
      
      // Fire confettis on admin tab
      fireAdminConfetti();

      // Refresh Sorteio panel status
      renderSorteiosTab();

    }, 4700);
  });

  function renderRafflesHistoryTable() {
    const list = window.RiscoDB.getRaffles();
    const tbody = document.getElementById("rafflesHistoryBody");
    tbody.innerHTML = "";

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center py-3 text-muted">Nenhum sorteio registrado.</td></tr>`;
      return;
    }

    list.forEach(r => {
      const tr = document.createElement("tr");
      const dt = new Date(r.date).toLocaleString("pt-BR");
      tr.innerHTML = `
        <td class="small font-monospace">${dt}</td>
        <td class="fw-bold text-primary-dark small">${r.winnerName}</td>
        <td class="small">${r.winnerCity} - ${r.winnerState}</td>
        <td><span class="badge bg-warning text-dark fw-bold small">${r.prizeName}</span></td>
        <td>
          <button class="btn btn-light btn-sm text-danger btn-delete-raffle" data-id="${r.id}"><i class="fas fa-trash-can"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-delete-raffle").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Remover este registro de sorteio?")) {
          // Remove from list
          const dbData = window.RiscoDB.data;
          dbData.raffles = dbData.raffles.filter(r => r.id !== btn.getAttribute("data-id"));
          window.RiscoDB.save();
          renderRafflesHistoryTable();
          showToast("Registro removido.", "danger");
        }
      });
    });
  }

  // simple confetti generator for admin wins
  function fireAdminConfetti() {
    // Setup a tiny confetti canvas dynamically inside the admin layout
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
  }

  // --- 9. WHATSAPP GROUPS CRUD ---
  const whatsappCrudForm = document.getElementById("whatsappCrudForm");
  const whatsappCrudModal = new bootstrap.Modal(document.getElementById("whatsappCrudModal"));
  const btnNewWhatsappGroup = document.getElementById("btnNewWhatsappGroup");
  const crudWhatsappLinksGrid = document.getElementById("crudWhatsappLinksGrid");

  btnNewWhatsappGroup.addEventListener("click", () => {
    document.getElementById("whatsappModalTitle").textContent = "Cadastrar Grupo";
    document.getElementById("crudWhatsappId").value = "";
    whatsappCrudForm.reset();
    populateWhatsappLinksSelector([]);
    whatsappCrudModal.show();
  });

  function populateWhatsappLinksSelector(checkedIds = []) {
    const products = window.RiscoDB.getProducts();
    const services = window.RiscoDB.getServices();
    crudWhatsappLinksGrid.innerHTML = "";

    products.forEach(p => {
      const isChecked = checkedIds.includes(p.id) ? "checked" : "";
      crudWhatsappLinksGrid.innerHTML += `
        <div class="col-6">
          <div class="form-check">
            <input class="form-check-input whatsapp-vinc-chk" type="checkbox" value="${p.id}" id="chk-vinc-${p.id}" ${isChecked}>
            <label class="form-check-label small" for="chk-vinc-${p.id}">${p.name} (Prod)</label>
          </div>
        </div>
      `;
    });

    services.forEach(s => {
      const isChecked = checkedIds.includes(s.id) ? "checked" : "";
      crudWhatsappLinksGrid.innerHTML += `
        <div class="col-6">
          <div class="form-check">
            <input class="form-check-input whatsapp-vinc-chk" type="checkbox" value="${s.id}" id="chk-vinc-${s.id}" ${isChecked}>
            <label class="form-check-label small" for="chk-vinc-${s.id}">${s.name} (Serv)</label>
          </div>
        </div>
      `;
    });
  }

  whatsappCrudForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const wid = document.getElementById("crudWhatsappId").value;
    const name = document.getElementById("crudWhatsappName").value;
    const link = document.getElementById("crudWhatsappLink").value;
    const active = document.getElementById("crudWhatsappActive").checked;

    // Collect checked vinc items
    const checkedVincs = Array.from(document.querySelectorAll(".whatsapp-vinc-chk:checked")).map(chk => chk.value);

    // Save to groups catalog inside our db mock
    const dbData = window.RiscoDB.data;
    if (!dbData.whatsappGroups) dbData.whatsappGroups = [];

    const payload = {
      id: wid || "w_" + Date.now(),
      name,
      link,
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
      relatedProducts: checkedVincs.filter(id => id.startsWith("p")),
      relatedServices: checkedVincs.filter(id => id.startsWith("s")),
      active
    };

    if (wid) {
      const idx = dbData.whatsappGroups.findIndex(g => g.id === wid);
      if (idx !== -1) dbData.whatsappGroups[idx] = payload;
    } else {
      dbData.whatsappGroups.push(payload);
    }
    
    window.RiscoDB.save();
    whatsappCrudModal.hide();
    renderWhatsappCRUDTable();
    showToast("Grupo de WhatsApp salvo.", "success");
  });

  function renderWhatsappCRUDTable() {
    const dbData = window.RiscoDB.data;
    if (!dbData.whatsappGroups) {
      // Map from products default groups to initialize
      dbData.whatsappGroups = [];
      window.RiscoDB.getProducts().forEach(p => {
        if (p.whatsappGroup) {
          dbData.whatsappGroups.push({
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
      window.RiscoDB.getServices().forEach(s => {
        if (s.whatsappGroup) {
          dbData.whatsappGroups.push({
            id: "wg_" + s.id,
            name: s.whatsappGroup.name,
            link: s.whatsappGroup.link,
            image: s.whatsappGroup.image,
            relatedProducts: [],
            relatedServices: [s.id],
            active: true
          });
        }
      });
      window.RiscoDB.save();
    }

    const tbody = document.getElementById("whatsappTableBody");
    tbody.innerHTML = "";

    dbData.whatsappGroups.forEach(g => {
      const tr = document.createElement("tr");
      const prodsStr = g.relatedProducts.map(pid => {
        const p = window.RiscoDB.getProduct(pid);
        return p ? `<span class="badge bg-light text-primary border small me-1">${p.name}</span>` : "";
      }).join("");

      const servsStr = g.relatedServices.map(sid => {
        const s = window.RiscoDB.getService(sid);
        return s ? `<span class="badge bg-light text-success border small me-1">${s.name}</span>` : "";
      }).join("");

      tr.innerHTML = `
        <td><div style="width:36px;height:36px;">${g.image}</div></td>
        <td class="fw-bold text-primary-dark small">${g.name}</td>
        <td class="small"><a href="${g.link}" target="_blank" class="font-monospace">${g.link}</a></td>
        <td><div class="d-flex flex-wrap gap-1">${prodsStr || '-'}</div></td>
        <td><div class="d-flex flex-wrap gap-1">${servsStr || '-'}</div></td>
        <td><span class="badge bg-${g.active ? 'success' : 'secondary'}">${g.active ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <div class="btn-group">
            <button class="btn btn-light btn-sm btn-edit-whatsapp" data-id="${g.id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-light btn-sm text-danger btn-delete-whatsapp" data-id="${g.id}"><i class="fas fa-trash-can"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-whatsapp").forEach(btn => {
      btn.addEventListener("click", () => {
        const wid = btn.getAttribute("data-id");
        const g = window.RiscoDB.data.whatsappGroups.find(i => i.id === wid);
        if (!g) return;
        
        document.getElementById("whatsappModalTitle").textContent = "Editar Grupo";
        document.getElementById("crudWhatsappId").value = g.id;
        document.getElementById("crudWhatsappName").value = g.name;
        document.getElementById("crudWhatsappLink").value = g.link;
        document.getElementById("crudWhatsappActive").checked = g.active;
        
        const activeVincs = [...g.relatedProducts, ...g.relatedServices];
        populateWhatsappLinksSelector(activeVincs);
        whatsappCrudModal.show();
      });
    });

    tbody.querySelectorAll(".btn-delete-whatsapp").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Excluir este grupo do WhatsApp?")) {
          const dbData = window.RiscoDB.data;
          dbData.whatsappGroups = dbData.whatsappGroups.filter(g => g.id !== btn.getAttribute("data-id"));
          window.RiscoDB.save();
          renderWhatsappCRUDTable();
          showToast("Grupo removido.", "danger");
        }
      });
    });
  }

  // --- 10. EMPRESA PANEL ---
  const companyDetailsForm = document.getElementById("companyDetailsForm");
  const companyLogoPreview = document.getElementById("companyLogoPreview");

  function renderCompanyDetails() {
    const comp = window.RiscoDB.getCompany();
    
    document.getElementById("companySocialName").value = comp.socialName || "";
    document.getElementById("companyTradeName").value = comp.tradeName || "";
    document.getElementById("companyCNPJ").value = comp.cnpj || "";
    document.getElementById("companyPhone").value = comp.phone || "";
    document.getElementById("companyEmail").value = comp.email || "";
    document.getElementById("companyWebsite").value = comp.website || "";
    document.getElementById("companyInstagram").value = comp.instagram || "";
    document.getElementById("companyFacebook").value = comp.facebook || "";
    document.getElementById("companyLinkedin").value = comp.linkedin || "";
    
    if (comp.address) {
      document.getElementById("companyCEP").value = comp.address.cep || "";
      document.getElementById("companyStreet").value = comp.address.street || "";
      document.getElementById("companyNumber").value = comp.address.number || "";
      document.getElementById("companyNeighborhood").value = comp.address.neighborhood || "";
      document.getElementById("companyCity").value = comp.address.city || "";
      document.getElementById("companyState").value = comp.address.state || "";
    }

    if (comp.logo) {
      companyLogoPreview.innerHTML = comp.logo;
    }
  }

  companyDetailsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const payload = {
      socialName: document.getElementById("companySocialName").value,
      tradeName: document.getElementById("companyTradeName").value,
      cnpj: document.getElementById("companyCNPJ").value,
      phone: document.getElementById("companyPhone").value,
      email: document.getElementById("companyEmail").value,
      website: document.getElementById("companyWebsite").value,
      instagram: document.getElementById("companyInstagram").value,
      facebook: document.getElementById("companyFacebook").value,
      linkedin: document.getElementById("companyLinkedin").value,
      address: {
        cep: document.getElementById("companyCEP").value,
        street: document.getElementById("companyStreet").value,
        number: document.getElementById("companyNumber").value,
        neighborhood: document.getElementById("companyNeighborhood").value,
        city: document.getElementById("companyCity").value,
        state: document.getElementById("companyState").value
      }
    };

    window.RiscoDB.updateCompany(payload);
    showToast("Dados da empresa atualizados.", "success");
  });

  // --- 11. RELATORIOS PANEL ---
  function renderReports() {
    const clients = window.RiscoDB.getClients();
    const products = window.RiscoDB.getProducts();

    if (chartInstances.relatorioConversao) chartInstances.relatorioConversao.destroy();
    if (chartInstances.relatorioEstados) chartInstances.relatorioEstados.destroy();

    // Counts products for charts
    const labelsProd = [];
    const countsProd = [];
    products.forEach(p => {
      labelsProd.push(p.name.substring(0, 15) + "...");
      const qty = clients.filter(c => c.selectedProducts && c.selectedProducts.includes(p.id)).length;
      countsProd.push(qty);
    });

    const ctxConv = document.getElementById("chartRelatorioConversao").getContext("2d");
    chartInstances.relatorioConversao = new Chart(ctxConv, {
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

    // Counts per State
    const stateCounts = {};
    clients.forEach(c => {
      if (c.state) {
        stateCounts[c.state] = (stateCounts[c.state] || 0) + 1;
      }
    });

    const ctxEst = document.getElementById("chartRelatorioEstados").getContext("2d");
    chartInstances.relatorioEstados = new Chart(ctxEst, {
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

  // EXPORT CSV UTILITY
  document.getElementById("btnExportCSV").addEventListener("click", () => {
    const clients = window.RiscoDB.getClients();
    if (clients.length === 0) {
      showToast("Nenhum cliente cadastrado para exportar.", "warning");
      return;
    }

    // CSV headers
    let csv = "Nome,CPF,Nascimento,Sexo,Estado Civil,Empresa,Cargo,Telefone,WhatsApp,Email,CEP,Logradouro,Numero,Bairro,Cidade,Estado,Data Cadastro\n";
    
    clients.forEach(c => {
      csv += `"${c.name}","${c.cpf}","${c.birthDate}","${c.sex}","${c.maritalStatus}","${c.company}","${c.role}","${c.phone}","${c.whatsapp}","${c.email}","${c.cep}","${c.street}","${c.number}","${c.neighborhood}","${c.city}","${c.state}","${c.dateJoined}"\n`;
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `risco360_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("CSV exportado com sucesso!", "success");
  });

  // --- 12. CONFIGURAÇÕES PANEL RESETS ---
  const btnClearStorage = document.getElementById("btnClearStorage");
  const btnSeedMockClient = document.getElementById("btnSeedMockClient");

  btnClearStorage.addEventListener("click", () => {
    if (confirm("Isto irá apagar todos os clientes e restaurar o protótipo para o estado inicial. Confirmar reset?")) {
      localStorage.removeItem("risco360_db");
      window.RiscoDB.init();
      showToast("Banco de dados local resetado.", "danger");
      // Reload tab to update
      renderDashboard();
    }
  });

  btnSeedMockClient.addEventListener("click", () => {
    const names = ["Gabriel Costa Lima", "Patricia Albuquerque", "Renato Abreu Pontes", "Larissa Souza Nunes", "Thiago Mota Vieira"];
    const companies = ["Aliança Comercial", "Abreu Advogados", "Pontes Transportes", "Nunes Software", "Vieira Consultoria"];
    const cities = [
      { c: "Belo Horizonte", s: "MG", cep: "30140-061" },
      { c: "Salvador", s: "BA", cep: "40015-000" },
      { c: "Recife", s: "PE", cep: "50010-000" },
      { c: "Curitiba", s: "PR", cep: "80020-100" },
      { c: "Porto Alegre", s: "RS", cep: "90020-000" }
    ];
    const sexes = ["Masculino", "Feminino"];
    
    const randomIdx = Math.floor(Math.random() * 5);
    const stateObj = cities[Math.floor(Math.random() * 5)];
    const chosenSex = sexes[Math.floor(Math.random() * 2)];

    // Create random product & services interest IDs
    const prodIds = window.RiscoDB.getProducts().slice(0, 2).map(p => p.id);
    const servIds = window.RiscoDB.getServices().slice(0, 2).map(s => s.id);

    const clientMock = {
      name: names[randomIdx],
      cpf: `${Math.floor(Math.random()*900)}.${Math.floor(Math.random()*900)}.${Math.floor(Math.random()*900)}-${Math.floor(Math.random()*99)}`,
      birthDate: `198${Math.floor(Math.random()*9)}-0${Math.floor(Math.random()*8)+1}-12`,
      sex: chosenSex,
      maritalStatus: "Solteiro(a)",
      company: companies[randomIdx],
      role: "Gerente",
      phone: `(11) 98${Math.floor(Math.random()*9000)}-${Math.floor(Math.random()*9000)}`,
      whatsapp: `(11) 98${Math.floor(Math.random()*9000)}-${Math.floor(Math.random()*9000)}`,
      email: `${names[randomIdx].toLowerCase().replace(" ", ".")}@empresa.com.br`,
      instagram: `@${names[randomIdx].toLowerCase().split(" ")[0]}`,
      linkedin: `in/${names[randomIdx].toLowerCase().split(" ")[0]}`,
      cep: stateObj.cep,
      street: "Rua do Mock",
      number: "100",
      complement: "",
      neighborhood: "Centro",
      city: stateObj.c,
      state: stateObj.s,
      selectedProducts: prodIds,
      selectedServices: servIds,
      status: "Ativo"
    };

    window.RiscoDB.addClient(clientMock);
    showToast("Cliente gerado com sucesso!", "success");
    
    // Refresh dashboard if active
    const activeItem = document.querySelector(".sidebar-menu-item.active");
    if (activeItem && activeItem.getAttribute("data-panel") === "dashboard") {
      renderDashboard();
    }
  });

  // Initial tab loading
  initTheme();
  renderDashboard();
});
