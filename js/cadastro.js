// js/cadastro.js

document.addEventListener("DOMContentLoaded", () => {
  // Wizard state
  let currentStep = 1;
  const totalSteps = 6;
  
  // DOM Elements
  const wizardForm = document.getElementById("wizardForm");
  const stepPanels = document.querySelectorAll(".wizard-step-panel");
  const stepNodes = document.querySelectorAll(".wizard-step-node");
  const wizardProgressLine = document.getElementById("wizardProgressLine");
  const stepCounterBadge = document.getElementById("stepCounterBadge");
  
  const btnPrevStep = document.getElementById("btnPrevStep");
  const btnNextStep = document.getElementById("btnNextStep");
  
  const productsCatalogGrid = document.getElementById("productsCatalogGrid");
  const servicesCatalogGrid = document.getElementById("servicesCatalogGrid");
  const productValidationError = document.getElementById("productValidationError");
  const serviceValidationError = document.getElementById("serviceValidationError");
  
  // CEP Lookup elements
  const inputCEP = document.getElementById("inputCEP");
  const btnBuscarCEP = document.getElementById("btnBuscarCEP");
  const cepSearchStatus = document.getElementById("cepSearchStatus");
  const inputLogradouro = document.getElementById("inputLogradouro");
  const inputBairro = document.getElementById("inputBairro");
  const inputCidade = document.getElementById("inputCidade");
  const inputEstado = document.getElementById("inputEstado");
  
  // Final overlays
  const processingOverlay = document.getElementById("processingOverlay");
  const cadastroFormContainer = document.getElementById("cadastroFormContainer");
  const thankYouContainer = document.getElementById("thankYouContainer");
  const thankYouCarouselInner = document.getElementById("thankYouCarouselInner");
  const thankYouWhatsappGroups = document.getElementById("thankYouWhatsappGroups");
  
  // Modal Elements
  const winnerModalEl = document.getElementById("winnerModal");
  const winnerModal = new bootstrap.Modal(winnerModalEl);
  const winnerPrizeName = document.getElementById("winnerPrizeName");
  const winnerPrizeDesc = document.getElementById("winnerPrizeDesc");
  const winnerPrizeImgContainer = document.getElementById("winnerPrizeImgContainer");

  // Load Logo from DB
  const company = window.RiscoDB.getCompany();
  if (company && company.logo) {
    document.getElementById("companyLogoContainer").innerHTML = company.logo;
  }

  // --- SELECTION CATALOGS RENDER ---
  const activeProducts = window.RiscoDB.getProducts().filter(p => p.active);
  const activeServices = window.RiscoDB.getServices().filter(s => s.active);

  function renderCatalogs() {
    // 1. Render Products
    productsCatalogGrid.innerHTML = "";
    activeProducts.forEach(p => {
      const col = document.createElement("div");
      col.className = "col-md-6";
      col.innerHTML = `
        <div class="interest-card" data-id="${p.id}" data-type="product">
          <div class="checkbox-indicator"></div>
          ${p.image}
          <h5 class="fw-bold text-primary-dark mt-2 mb-1">${p.name}</h5>
          <p class="text-muted small mb-0">${p.description}</p>
        </div>
      `;
      productsCatalogGrid.appendChild(col);
    });

    // 2. Render Services
    servicesCatalogGrid.innerHTML = "";
    activeServices.forEach(s => {
      const col = document.createElement("div");
      col.className = "col-md-6";
      col.innerHTML = `
        <div class="interest-card" data-id="${s.id}" data-type="service">
          <div class="checkbox-indicator"></div>
          ${s.image}
          <h5 class="fw-bold text-primary-dark mt-2 mb-1">${s.name}</h5>
          <p class="text-muted small mb-0">${s.description}</p>
        </div>
      `;
      servicesCatalogGrid.appendChild(col);
    });

    // Bind card select click
    document.querySelectorAll(".interest-card").forEach(card => {
      card.addEventListener("click", () => {
        card.classList.toggle("selected");
        // Clear validation alert on click
        const type = card.getAttribute("data-type");
        if (type === "product") productValidationError.classList.add("d-none");
        if (type === "service") serviceValidationError.classList.add("d-none");
      });
    });
  }

  // --- CEP AUTOCOMPLETE (ViaCEP API) ---
  btnBuscarCEP.addEventListener("click", async () => {
    const cep = inputCEP.value.replace(/\D/g, "");
    if (cep.length !== 8) {
      showCEPStatus("CEP inválido. Digite 8 números.", "text-danger");
      return;
    }
    
    showCEPStatus("<i class='fas fa-spinner fa-spin'></i> Buscando...", "text-primary-blue");
    
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      
      if (data.erro) {
        showCEPStatus("CEP não localizado.", "text-danger");
        loadMockAddress();
      } else {
        showCEPStatus("CEP localizado!", "text-success-green");
        inputLogradouro.value = data.logradouro || "";
        inputBairro.value = data.bairro || "";
        inputCidade.value = data.localidade || "";
        inputEstado.value = data.uf || "";
        
        // Remove validation errors
        [inputLogradouro, inputBairro, inputCidade, inputEstado].forEach(el => {
          el.classList.remove("is-invalid");
        });
      }
    } catch (e) {
      console.warn("Erro no fetch do CEP, carregando dados mockados.", e);
      showCEPStatus("Serviço indisponível. Carregando dados fictícios...", "text-warning");
      loadMockAddress();
    }
  });

  function showCEPStatus(msg, className) {
    cepSearchStatus.innerHTML = msg;
    cepSearchStatus.className = `small ms-2 ${className}`;
  }

  function loadMockAddress() {
    setTimeout(() => {
      inputLogradouro.value = "Avenida Paulista";
      inputBairro.value = "Bela Vista";
      inputCidade.value = "São Paulo";
      inputEstado.value = "SP";
      [inputLogradouro, inputBairro, inputCidade, inputEstado].forEach(el => {
        el.classList.remove("is-invalid");
      });
    }, 800);
  }

  // --- VALIDATION AND STEP LOGIC ---
  function validateCurrentStep() {
    let isValid = true;
    const activePanel = document.querySelector(`.wizard-step-panel[data-step="${currentStep}"]`);
    
    // Standard input validations (Required fields)
    const requiredInputs = activePanel.querySelectorAll("input[required], select[required]");
    requiredInputs.forEach(input => {
      if (!input.checkValidity() || input.value.trim() === "") {
        input.classList.add("is-invalid");
        isValid = false;
      } else {
        input.classList.remove("is-invalid");
        input.classList.add("is-valid");
      }
    });

    // Custom validations
    if (currentStep === 4) {
      // Must select at least 1 product
      const selected = activePanel.querySelectorAll(".interest-card.selected");
      if (selected.length === 0) {
        productValidationError.classList.remove("d-none");
        isValid = false;
      } else {
        productValidationError.classList.add("d-none");
      }
    }

    if (currentStep === 5) {
      // Must select at least 1 service
      const selected = activePanel.querySelectorAll(".interest-card.selected");
      if (selected.length === 0) {
        serviceValidationError.classList.remove("d-none");
        isValid = false;
      } else {
        serviceValidationError.classList.add("d-none");
      }
    }

    return isValid;
  }

  function updateWizardUI() {
    // Toggles panels
    stepPanels.forEach(panel => {
      panel.classList.remove("active");
      if (parseInt(panel.getAttribute("data-step")) === currentStep) {
        panel.classList.add("active");
      }
    });

    // Toggle Node active styles
    stepNodes.forEach(node => {
      const stepVal = parseInt(node.getAttribute("data-step"));
      node.className = "wizard-step-node";
      if (stepVal === currentStep) {
        node.classList.add("active");
      } else if (stepVal < currentStep) {
        node.classList.add("completed");
      }
    });

    // Progress bar line width percentage
    const percent = ((currentStep - 1) / (totalSteps - 1)) * 100;
    wizardProgressLine.style.width = `${percent}%`;

    // Button states
    btnPrevStep.disabled = currentStep === 1;
    if (currentStep === totalSteps) {
      btnNextStep.innerHTML = `Finalizar Cadastro<i class="fas fa-check ms-2"></i>`;
      btnNextStep.className = "btn btn-success px-4 py-2";
    } else {
      btnNextStep.innerHTML = `Avançar<i class="fas fa-chevron-right ms-2"></i>`;
      btnNextStep.className = "btn btn-primary px-4 py-2";
    }

    stepCounterBadge.textContent = `Passo ${currentStep} de ${totalSteps}`;
  }

  // --- ACTIONS NAVIGATION ---
  btnNextStep.addEventListener("click", () => {
    if (validateCurrentStep()) {
      if (currentStep < totalSteps) {
        currentStep++;
        updateWizardUI();
      } else {
        // Complete flow
        saveRegistration();
      }
    } else {
      // Trigger HTML5 reports validation
      const activePanel = document.querySelector(`.wizard-step-panel[data-step="${currentStep}"]`);
      const invalidFields = activePanel.querySelectorAll(":invalid");
      if (invalidFields.length > 0) {
        invalidFields[0].focus();
      }
    }
  });

  btnPrevStep.addEventListener("click", () => {
    if (currentStep > 1) {
      currentStep--;
      updateWizardUI();
    }
  });

  // Allow clicking completed nodes to go back
  stepNodes.forEach(node => {
    node.addEventListener("click", () => {
      const target = parseInt(node.getAttribute("data-step"));
      if (target < currentStep) {
        currentStep = target;
        updateWizardUI();
      }
    });
  });

  // --- SUBMIT REGISTRATION ---
  function saveRegistration() {
    // Show Loading Screen
    processingOverlay.style.display = "flex";
    
    // Fetch values
    const selectedProdIds = Array.from(document.querySelectorAll(".interest-card[data-type='product'].selected")).map(c => c.getAttribute("data-id"));
    const selectedServIds = Array.from(document.querySelectorAll(".interest-card[data-type='service'].selected")).map(c => c.getAttribute("data-id"));

    const clientData = {
      name: document.getElementById("inputNome").value,
      cpf: document.getElementById("inputCPF").value,
      birthDate: document.getElementById("inputNascimento").value,
      sex: document.getElementById("inputSexo").value,
      maritalStatus: document.getElementById("inputEstadoCivil").value,
      company: document.getElementById("inputEmpresa").value,
      role: document.getElementById("inputCargo").value,
      phone: document.getElementById("inputTelefone").value,
      whatsapp: document.getElementById("inputWhatsapp").value,
      email: document.getElementById("inputEmail").value,
      instagram: document.getElementById("inputInstagram").value,
      linkedin: document.getElementById("inputLinkedin").value,
      cep: document.getElementById("inputCEP").value,
      street: document.getElementById("inputLogradouro").value,
      number: document.getElementById("inputNumero").value,
      complement: document.getElementById("inputComplemento").value,
      neighborhood: document.getElementById("inputBairro").value,
      city: document.getElementById("inputCidade").value,
      state: document.getElementById("inputEstado").value,
      selectedProducts: selectedProdIds,
      selectedServices: selectedServIds,
      status: "Ativo"
    };

    // Simulate saving delay to database
    setTimeout(() => {
      // 1. Save client to db
      const savedClient = window.RiscoDB.addClient(clientData);
      
      // 2. Hide processing & form card
      processingOverlay.style.display = "none";
      cadastroFormContainer.classList.add("d-none");
      
      // 3. Render and reveal thank you card
      renderThankYouState(savedClient);
      thankYouContainer.classList.remove("d-none");

      // 4. Instant prize allocation (chance)
      const wonPrize = calculateInstantPrize(savedClient);
      const alertEl = document.getElementById("thankYouStatusAlert");
      if (wonPrize) {
        alertEl.className = "alert alert-warning border-warning bg-warning bg-opacity-10 text-dark py-3 mb-4 fw-bold anim-fade-in";
        alertEl.innerHTML = `<i class="fas fa-crown text-warning me-2"></i>Parabéns! Você ganhou um prêmio imediato (${wonPrize.name}). Retire no estande! <button type="button" class="btn btn-warning btn-sm ms-2" onclick="bootstrap.Modal.getOrCreateInstance(document.getElementById('winnerModal')).show()">Ver Detalhes</button>`;
      } else {
        alertEl.className = "alert alert-info border-info bg-info bg-opacity-10 text-primary-dark py-3 mb-4 fw-bold anim-fade-in";
        alertEl.innerHTML = `<i class="fas fa-ticket-simple me-2"></i>Você já está participando dos próximos sorteios. Fique de olho na TV!`;
      }
    }, 2500);
  }

  // --- THANK YOU CONTEXT RENDER ---
  function renderThankYouState(client) {
    // 1. Build Personalized Playlist of selected products
    thankYouCarouselInner.innerHTML = "";
    let playlistItemsHtml = "";
    
    // Find playlist items matching chosen products categories or just general ones
    const activePlaylist = window.RiscoDB.getPlaylist().filter(item => item.active);
    
    client.selectedProducts.forEach((prodId, idx) => {
      const prod = window.RiscoDB.getProduct(prodId);
      if (prod) {
        playlistItemsHtml += `
          <div class="carousel-item ${idx === 0 ? "active" : ""}">
            <div class="bg-dark text-white p-5 text-center d-flex flex-column align-items-center justify-content-center" style="min-height: 250px;">
              <div class="mb-3">${prod.image}</div>
              <h4 class="fw-bold mb-2">${prod.name}</h4>
              <p class="text-white-50 px-4">${prod.description}</p>
              <span class="badge bg-warning text-dark mt-2 font-monospace">Controle Ativo</span>
            </div>
          </div>
        `;
      }
    });

    if (playlistItemsHtml === "") {
      // Fallback
      activePlaylist.forEach((item, idx) => {
        playlistItemsHtml += `
          <div class="carousel-item ${idx === 0 ? "active" : ""}">
            <div class="bg-dark text-white p-5 text-center d-flex flex-column align-items-center justify-content-center" style="min-height: 250px;">
              <h4 class="fw-bold mb-2">Risco 360 Inteligência</h4>
              <p class="text-white-50 px-4">Projetando resiliência e solidez financeira para a sua marca.</p>
            </div>
          </div>
        `;
      });
    }

    thankYouCarouselInner.innerHTML = playlistItemsHtml;

    // 2. Render WhatsApp Groups cards
    thankYouWhatsappGroups.innerHTML = "";
    
    // Collect related groups
    let groupsFound = [];
    client.selectedProducts.forEach(prodId => {
      const p = window.RiscoDB.getProduct(prodId);
      if (p && p.whatsappGroup) {
        groupsFound.push(p.whatsappGroup);
      }
    });
    client.selectedServices.forEach(servId => {
      const s = window.RiscoDB.getService(servId);
      if (s && s.whatsappGroup) {
        groupsFound.push(s.whatsappGroup);
      }
    });

    // Remove duplicates by name
    const uniqueGroups = groupsFound.filter((v, i, a) => a.findIndex(t => t.name === v.name) === i);

    if (uniqueGroups.length > 0) {
      uniqueGroups.forEach(g => {
        const div = document.createElement("div");
        div.className = "col-sm-6";
        div.innerHTML = `
          <div class="whatsapp-group-card">
            ${g.image}
            <div class="flex-grow-1">
              <h6 class="fw-bold text-primary-dark mb-0">${g.name}</h6>
              <span class="text-muted small">Suporte Exclusivo</span>
            </div>
            <a href="${g.link}" target="_blank" class="btn-whatsapp-join" onclick="alert('Simulando entrada no grupo: ${g.name}')">
              <i class="fab fa-whatsapp"></i> Entrar
            </a>
          </div>
        `;
        thankYouWhatsappGroups.appendChild(div);
      });
    } else {
      thankYouWhatsappGroups.innerHTML = `
        <div class="col-12 text-center py-4 text-muted border border-dashed rounded">
          <i class="fab fa-whatsapp fa-2x mb-2 text-muted"></i>
          <p class="mb-0">Nenhum canal exclusivo mapeado no momento.</p>
        </div>
      `;
    }
  }

  // --- INSTANT PRIZE SIMULATION ---
  function calculateInstantPrize(client) {
    // 35% chance to win immediately
    const chance = Math.random();
    if (chance <= 0.35) {
      const activeBrindes = window.RiscoDB.getBrindes().filter(b => b.active && b.remainingQty > 0);
      if (activeBrindes.length > 0) {
        // Draw random prize
        const prize = activeBrindes[Math.floor(Math.random() * activeBrindes.length)];
        
        // Decrement remaining qty
        window.RiscoDB.updateBrinde(prize.id, { remainingQty: prize.remainingQty - 1 });

        // Update modal info
        winnerPrizeName.textContent = prize.name;
        winnerPrizeImgContainer.innerHTML = prize.image;
        
        if (prize.category === "Cupom" || prize.category === "Vale Compra") {
          winnerPrizeDesc.textContent = `Seu código de resgate foi enviado para ${client.email}. Apresente este código no estande para validar seu desconto de imediato.`;
        } else {
          winnerPrizeDesc.textContent = `Parabéns, você ganhou um(a) ${prize.name}! Dirija-se ao estande da Risco 360 e informe seu nome: "${client.name}" para retirar seu prêmio.`;
        }

        // Show modal and start confetti
        setTimeout(() => {
          winnerModal.show();
          initConfetti();
        }, 800);

        return prize;
      }
    }
    return null;
  }

  // --- REAL CANVAS CONFETTI EFFECT ---
  let canvas = document.getElementById("confettiCanvas");
  let ctx = canvas.getContext("2d");
  let colors = ["#2D6CDF", "#22C55E", "#F59E0B", "#12355B", "#FFFFFF", "#FF3366"];
  let confettiParticles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener("resize", resizeCanvas);

  function initConfetti() {
    resizeCanvas();
    confettiParticles = [];
    for (let i = 0; i < 150; i++) {
      confettiParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      });
    }
    if (animId) cancelAnimationFrame(animId);
    drawConfetti();
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    confettiParticles.forEach((p, idx) => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
      p.x += Math.sin(p.tiltAngle);
      p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();
    });

    // Filter offscreen particles
    const activeParticles = confettiParticles.filter(p => p.y < canvas.height);
    if (activeParticles.length > 0) {
      confettiParticles = activeParticles;
      animId = requestAnimationFrame(drawConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Clean animation when modal closes
  winnerModalEl.addEventListener("hidden.bs.modal", () => {
    if (animId) {
      cancelAnimationFrame(animId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  });

  // Initial catalog load
  renderCatalogs();
  updateWizardUI();
});
