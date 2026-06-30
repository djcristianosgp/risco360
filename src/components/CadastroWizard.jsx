// src/components/CadastroWizard.jsx
import React, { useState, useEffect, useRef } from "react";
import db, { LOGO_URL } from "../utils/database";
import { renderMedia } from "../utils/media";

export default function CadastroWizard({ setView }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    nascimento: "",
    sexo: "",
    estadoCivil: "",
    empresa: "",
    cargo: "",
    telefone: "",
    whatsapp: "",
    email: "",
    instagram: "",
    linkedin: "",
    cep: "",
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
    selectedProducts: [],
    selectedServices: [],
    checkLGPD: false,
    checkNovidades: true,
    checkWhatsapp: true,
    checkEmail: true
  });

  const [productsCatalog, setProductsCatalog] = useState([]);
  const [servicesCatalog, setServicesCatalog] = useState([]);
  const [validationError, setValidationError] = useState("");
  const [cepSearchStatus, setCepSearchStatus] = useState("");

  // Prize Drawing states
  const [wonPrize, setWonPrize] = useState(null);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  
  // Confetti Refs
  const canvasRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // Load catalog options
  useEffect(() => {
    db.init();
    setProductsCatalog(db.getProducts().filter(p => p.active));
    setServicesCatalog(db.getServices().filter(s => s.active));
  }, []);

  // --- CEP AUTOCOMPLETE (ViaCEP API) ---
  const handleCEPLookup = async () => {
    const cleanCep = formData.cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) {
      setCepSearchStatus("CEP inválido.");
      return;
    }
    
    setCepSearchStatus("Buscando...");
    
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();
      
      if (data.erro) {
        setCepSearchStatus("CEP não localizado.");
        loadMockAddress();
      } else {
        setCepSearchStatus("CEP localizado!");
        setFormData(prev => ({
          ...prev,
          logradouro: data.logradouro || "",
          bairro: data.bairro || "",
          cidade: data.localidade || "",
          estado: data.uf || ""
        }));
      }
    } catch (e) {
      setCepSearchStatus("CEP não localizado. Carregando dados fictícios...");
      loadMockAddress();
    }
  };

  const loadMockAddress = () => {
    setTimeout(() => {
      setFormData(prev => ({
        ...prev,
        logradouro: "Avenida Paulista",
        bairro: "Bela Vista",
        cidade: "São Paulo",
        estado: "SP"
      }));
      setCepSearchStatus("Dados mockados carregados.");
    }, 600);
  };

  // --- TOGGLE CHECK CARDS ---
  const toggleInterest = (id, type) => {
    setValidationError("");
    if (type === "product") {
      setFormData(prev => {
        const selected = prev.selectedProducts.includes(id)
          ? prev.selectedProducts.filter(item => item !== id)
          : [...prev.selectedProducts, id];
        return { ...prev, selectedProducts: selected };
      });
    } else {
      setFormData(prev => {
        const selected = prev.selectedServices.includes(id)
          ? prev.selectedServices.filter(item => item !== id)
          : [...prev.selectedServices, id];
        return { ...prev, selectedServices: selected };
      });
    }
  };

  // --- VALIDATION AND NAVIGATION ---
  const validateStep = () => {
    setValidationError("");
    // Personal, contact, and address data (steps 1, 2, 3) are not mandatory for this prototype
    if (currentStep === 4) {
      if (formData.selectedProducts.length === 0) {
        setValidationError("Por favor, selecione pelo menos um produto de interesse.");
        return false;
      }
    }
    if (currentStep === 5) {
      if (formData.selectedServices.length === 0) {
        setValidationError("Por favor, selecione pelo menos um serviço de interesse.");
        return false;
      }
    }
    if (currentStep === 6) {
      if (!formData.checkLGPD) {
        setValidationError("Você precisa aceitar os termos de LGPD para concluir.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (currentStep < 6) {
        setCurrentStep(prev => prev + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      setValidationError("");
    }
  };

  // --- SUBMIT REGISTRATION ---
  const handleSubmit = () => {
    setIsProcessing(true);

    const clientPayload = {
      name: formData.nome,
      cpf: formData.cpf,
      birthDate: formData.nascimento,
      sex: formData.sexo,
      maritalStatus: formData.estadoCivil,
      company: formData.empresa,
      role: formData.cargo,
      phone: formData.telefone,
      whatsapp: formData.whatsapp,
      email: formData.email,
      instagram: formData.instagram,
      linkedin: formData.linkedin,
      cep: formData.cep,
      street: formData.logradouro,
      number: formData.numero,
      complement: formData.complemento,
      neighborhood: formData.bairro,
      city: formData.cidade,
      state: formData.estado,
      selectedProducts: formData.selectedProducts,
      selectedServices: formData.selectedServices,
      status: "Ativo"
    };

    setTimeout(() => {
      // Save client
      const savedClient = db.addClient(clientPayload);
      setIsProcessing(false);
      setIsSubmitted(true);

      // Trigger instant prize draw (35% win rate)
      const chance = Math.random();
      if (chance <= 0.35) {
        const activeBrindes = db.getBrindes().filter(b => b.active && b.remainingQty > 0);
        if (activeBrindes.length > 0) {
          const prize = activeBrindes[Math.floor(Math.random() * activeBrindes.length)];
          // Decrement qty
          db.updateBrinde(prize.id, { remainingQty: prize.remainingQty - 1 });
          setWonPrize(prize);
          
          setTimeout(() => {
            setShowWinnerModal(true);
          }, 800);
        }
      }
    }, 2000);
  };

  // --- CONFETTI DRAW EFFECT ---
  useEffect(() => {
    if (!showWinnerModal) {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#2D6CDF", "#22C55E", "#F59E0B", "#12355B", "#FFFFFF", "#FF3366"];
    let particles = [];
    
    for (let i = 0; i < 150; i++) {
      particles.push({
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

    const drawConfetti = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, idx) => {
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

      const activeParticles = particles.filter(p => p.y < canvas.height);
      if (activeParticles.length > 0) {
        particles = activeParticles;
        animFrameIdRef.current = requestAnimationFrame(drawConfetti);
      }
    };

    drawConfetti();

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [showWinnerModal]);

  // Find related WhatsApp Groups for thank you screen
  const getSelectedWhatsappGroups = () => {
    const groups = [];
    const dbData = db.data;
    if (dbData.whatsappGroups) {
      dbData.whatsappGroups.forEach(g => {
        if (!g.active) return;
        const matchProd = g.relatedProducts.some(id => formData.selectedProducts.includes(id));
        const matchServ = g.relatedServices.some(id => formData.selectedServices.includes(id));
        if (matchProd || matchServ) {
          groups.push(g);
        }
      });
    }
    return groups;
  };

  const selectedGroups = getSelectedWhatsappGroups();

  return (
    <div className="cadastro-wrapper">
      {/* Confetti */}
      {showWinnerModal && <canvas id="confettiCanvas" ref={canvasRef} />}

      {/* Loading Overlay */}
      {isProcessing && (
        <div className="processing-overlay d-flex">
          <div className="spinner-risk" />
          <h3 className="mb-2 fw-bold">Estamos cadastrando seus dados...</h3>
          <p className="text-white-50">Preparando seus brindes e confirmando sua participação.</p>
        </div>
      )}

      {!isSubmitted ? (
        /* WIZARD CARD */
        <div className="cadastro-card anim-slide-up">
          {/* Header */}
          <div className="bg-primary-dark p-4 d-flex justify-content-between align-items-center border-bottom border-light border-opacity-10">
            <div>
              <img src={LOGO_URL} alt="Risco Consultoria" style={{ height: "40px", borderRadius: "6px" }} />
            </div>
            <span className="badge bg-primary-blue px-3 py-2 rounded-pill font-monospace">
              Passo {currentStep} de 6
            </span>
          </div>

          {/* Progress Indicator */}
          <div className="p-4 bg-light border-bottom border-light">
            <div className="wizard-progress">
              <div className="wizard-progress-bar">
                <div 
                  className="wizard-progress-line" 
                  style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
                />
              </div>
              {[1, 2, 3, 4, 5, 6].map(num => (
                <div 
                  key={num} 
                  className={`wizard-step-node ${currentStep === num ? "active" : currentStep > num ? "completed" : ""}`}
                  onClick={() => num < currentStep && setCurrentStep(num)}
                >
                  <div className="step-circle">{num}</div>
                  <div className="step-label d-none d-sm-block">
                    {num === 1 ? "Pessoal" : num === 2 ? "Contato" : num === 3 ? "Endereço" : num === 4 ? "Produtos" : num === 5 ? "Serviços" : "Consentir"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="p-4 p-sm-5">
            {validationError && (
              <div className="alert alert-danger mb-4">
                <i className="fas fa-exclamation-circle me-2" />
                {validationError}
              </div>
            )}

            {/* Step 1: Pessoal */}
            {currentStep === 1 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-3 text-primary-dark"><i className="fas fa-user-circle me-2 text-primary-blue" />Dados Pessoais</h4>
                <p className="text-muted mb-4">Insira seus dados pessoais para iniciar a sua participação.</p>
                <div className="row g-3">
                  <div className="col-12">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.nome}
                        onChange={e => setFormData({ ...formData, nome: e.target.value })}
                        placeholder="Nome"
                      />
                      <label>Nome Completo</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.cpf}
                        onChange={e => setFormData({ ...formData, cpf: e.target.value })}
                        placeholder="CPF"
                      />
                      <label>CPF</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="date" 
                        className="form-control" 
                        value={formData.nascimento}
                        onChange={e => setFormData({ ...formData, nascimento: e.target.value })}
                      />
                      <label>Data de Nascimento</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <select 
                        className="form-select" 
                        value={formData.sexo}
                        onChange={e => setFormData({ ...formData, sexo: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        <option value="Feminino">Feminino</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Prefiro não informar">Prefiro não informar</option>
                      </select>
                      <label>Sexo</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <select 
                        className="form-select" 
                        value={formData.estadoCivil}
                        onChange={e => setFormData({ ...formData, estadoCivil: e.target.value })}
                      >
                        <option value="">Selecione...</option>
                        <option value="Solteiro(a)">Solteiro(a)</option>
                        <option value="Casado(a)">Casado(a)</option>
                        <option value="Divorciado(a)">Divorciado(a)</option>
                        <option value="Viúvo(a)">Viúvo(a)</option>
                      </select>
                      <label>Estado Civil</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.empresa}
                        onChange={e => setFormData({ ...formData, empresa: e.target.value })}
                        placeholder="Empresa"
                      />
                      <label>Empresa</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.cargo}
                        onChange={e => setFormData({ ...formData, cargo: e.target.value })}
                        placeholder="Cargo"
                      />
                      <label>Cargo</label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Contato */}
            {currentStep === 2 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-3 text-primary-dark"><i class="fas fa-address-book me-2 text-primary-blue"></i>Contato</h4>
                <p className="text-muted mb-4">Como podemos nos comunicar com você?</p>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="tel" 
                        className="form-control" 
                        value={formData.telefone}
                        onChange={e => setFormData({ ...formData, telefone: e.target.value })}
                        placeholder="Telefone"
                      />
                      <label>Telefone Comercial</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="tel" 
                        className="form-control" 
                        value={formData.whatsapp}
                        onChange={e => setFormData({ ...formData, whatsapp: e.target.value })}
                        placeholder="WhatsApp"
                      />
                      <label>WhatsApp</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <div class="form-floating">
                      <input 
                        type="email" 
                        className="form-control" 
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        placeholder="E-mail"
                      />
                      <label>E-mail Corporativo</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.instagram}
                        onChange={e => setFormData({ ...formData, instagram: e.target.value })}
                        placeholder="Instagram"
                      />
                      <label>Instagram (Opcional)</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.linkedin}
                        onChange={e => setFormData({ ...formData, linkedin: e.target.value })}
                        placeholder="LinkedIn"
                      />
                      <label>LinkedIn (Opcional)</label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Endereço */}
            {currentStep === 3 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-3 text-primary-dark"><i className="fas fa-map-marked-alt me-2 text-primary-blue" />Endereço</h4>
                <p className="text-muted mb-4">Insira o endereço da sua empresa.</p>
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="input-group">
                      <div className="form-floating flex-grow-1">
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.cep}
                          onChange={e => setFormData({ ...formData, cep: e.target.value })}
                          placeholder="CEP"
                        />
                        <label>CEP</label>
                      </div>
                      <button type="button" className="btn btn-outline-primary" onClick={handleCEPLookup}>
                        <i className="fas fa-search" /> Buscar
                      </button>
                    </div>
                  </div>
                  <div className="col-md-6 d-flex align-items-center">
                    <small className="text-muted ms-2">{cepSearchStatus}</small>
                  </div>
                  
                  <div className="col-md-9">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.logradouro}
                        onChange={e => setFormData({ ...formData, logradouro: e.target.value })}
                        placeholder="Rua"
                      />
                      <label>Logradouro</label>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.numero}
                        onChange={e => setFormData({ ...formData, numero: e.target.value })}
                        placeholder="Num"
                      />
                      <label>Número</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.complemento}
                        onChange={e => setFormData({ ...formData, complemento: e.target.value })}
                        placeholder="Compl"
                      />
                      <label>Complemento (Opcional)</label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.bairro}
                        onChange={e => setFormData({ ...formData, bairro: e.target.value })}
                        placeholder="Bairro"
                      />
                      <label>Bairro</label>
                    </div>
                  </div>
                  <div className="col-md-8">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.cidade}
                        onChange={e => setFormData({ ...formData, cidade: e.target.value })}
                        placeholder="Cidade"
                      />
                      <label>Cidade</label>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="form-floating">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={formData.estado}
                        onChange={e => setFormData({ ...formData, estado: e.target.value })}
                        maxLength="2"
                        placeholder="UF"
                      />
                      <label>Estado (UF)</label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Produtos */}
            {currentStep === 4 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-1 text-primary-dark"><i className="fas fa-boxes me-2 text-primary-blue" />Produtos de Interesse</h4>
                <p className="text-muted mb-4">Selecione pelo menos um produto do qual deseja receber mais informações ou testar.</p>
                <div className="row g-3">
                  {productsCatalog.map(p => (
                    <div key={p.id} className="col-md-6">
                      <div 
                        className={`interest-card ${formData.selectedProducts.includes(p.id) ? "selected" : ""}`}
                        onClick={() => toggleInterest(p.id, "product")}
                      >
                        <div className="checkbox-indicator" />
                        {renderMedia(p.image, { height: "60px", marginBottom: "12px", display: "flex", justifyContent: "center", alignItems: "center" })}
                        <h5 className="fw-bold text-primary-dark mt-2 mb-1">{p.name}</h5>
                        <p className="text-muted small mb-0">{p.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Serviços */}
            {currentStep === 5 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-1 text-primary-dark"><i className="fas fa-handshake-angle me-2 text-success-green" />Serviços de Interesse</h4>
                <p className="text-muted mb-4">Selecione os serviços que sua empresa precisa atualmente.</p>
                <div className="row g-3">
                  {servicesCatalog.map(s => (
                    <div key={s.id} className="col-md-6">
                      <div 
                        className={`interest-card ${formData.selectedServices.includes(s.id) ? "selected" : ""}`}
                        onClick={() => toggleInterest(s.id, "service")}
                      >
                        <div className="checkbox-indicator" />
                        {renderMedia(s.image, { height: "60px", marginBottom: "12px", display: "flex", justifyContent: "center", alignItems: "center" })}
                        <h5 className="fw-bold text-primary-dark mt-2 mb-1">{s.name}</h5>
                        <p className="text-muted small mb-0">{s.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Consentir */}
            {currentStep === 6 && (
              <div className="anim-fade-in">
                <h4 className="fw-bold mb-3 text-primary-dark"><i className="fas fa-check-double me-2 text-primary-blue" />Termos & Consentimento</h4>
                <p className="text-muted mb-4">Para concluir seu cadastro, leia e aceite as políticas abaixo.</p>
                
                <div className="card-saas p-4 bg-light border-rounded mb-4">
                  <div className="form-check mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="checkLGPD"
                      checked={formData.checkLGPD}
                      onChange={e => setFormData({ ...formData, checkLGPD: e.target.checked })}
                    />
                    <label className="form-check-label fw-bold text-primary-dark" htmlFor="checkLGPD">
                      Consentimento Geral de LGPD *
                    </label>
                    <p className="small text-muted mt-1">Autorizo o processamento dos meus dados pessoais para fins de participação na Risco Consultoria e sorteios de brindes, nos termos da Lei Geral de Proteção de Dados.</p>
                  </div>

                  <hr className="my-3 opacity-25" />

                  <div className="form-check mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="checkNovidades"
                      checked={formData.checkNovidades}
                      onChange={e => setFormData({ ...formData, checkNovidades: e.target.checked })}
                    />
                    <label className="form-check-label fw-bold text-primary-dark" htmlFor="checkNovidades">
                      Aceito receber novidades e informativos
                    </label>
                  </div>

                  <div className="form-check mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="checkWhatsapp"
                      checked={formData.checkWhatsapp}
                      onChange={e => setFormData({ ...formData, checkWhatsapp: e.target.checked })}
                    />
                    <label className="form-check-label fw-bold text-primary-dark" htmlFor="checkWhatsapp">
                      Autorizo contato via WhatsApp
                    </label>
                  </div>

                  <div className="form-check mb-3">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id="checkEmail"
                      checked={formData.checkEmail}
                      onChange={e => setFormData({ ...formData, checkEmail: e.target.checked })}
                    />
                    <label className="form-check-label fw-bold text-primary-dark" htmlFor="checkEmail">
                      Autorizo contato via E-mail
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="d-flex justify-content-between border-top border-light pt-4 mt-4">
              <button 
                type="button" 
                className="btn btn-light px-4 py-2 border text-muted" 
                onClick={handlePrev}
                disabled={currentStep === 1}
              >
                <i className="fas fa-chevron-left me-2" />Voltar
              </button>
              <button 
                type="button" 
                className={`btn px-4 py-2 ${currentStep === 6 ? "btn-success" : "btn-primary"}`}
                onClick={handleNext}
              >
                {currentStep === 6 ? "Finalizar Cadastro" : "Avançar"}
                <i className={`fas ${currentStep === 6 ? "fa-check" : "fa-chevron-right"} ms-2`} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* THANK YOU PANEL */
        <div className="cadastro-card anim-scale-up">
          <div className="bg-primary-dark text-white p-5 text-center position-relative">
            <div className="mb-4">
              <i className="fas fa-circle-check text-success-green fa-5x" />
            </div>
            <h2 className="fw-bold mb-2">Obrigado pelo seu cadastro!</h2>
            <p className="fs-5 text-white-50">Você está concorrendo aos brindes do estande da Risco Consultoria.</p>
          </div>

          <div className="p-4 p-sm-5">
            {/* Draw outcomes status box */}
            {wonPrize ? (
              <div className="alert alert-warning border-warning bg-warning bg-opacity-10 text-dark py-3 mb-4 fw-bold anim-fade-in">
                <i className="fas fa-crown text-warning me-2" />
                Parabéns! Você ganhou um prêmio imediato ({wonPrize.name}). Retire no estande!
                <button type="button" className="btn btn-warning btn-sm ms-3" onClick={() => setShowWinnerModal(true)}>
                  Ver Detalhes
                </button>
              </div>
            ) : (
              <div className="alert alert-info border-info bg-info bg-opacity-10 text-primary-dark py-3 mb-4 fw-bold anim-fade-in">
                <i className="fas fa-ticket-simple me-2" />
                Você já está participando dos próximos sorteios. Fique de olho na TV de Resultados!
              </div>
            )}

            <h5 className="fw-bold mb-3 text-primary-dark"><i className="fas fa-tv text-primary-blue me-2" />Playlist Personalizada</h5>
            <p className="text-muted small mb-3">Estes são os conteúdos mais indicados para os produtos que você selecionou:</p>
            
            {/* Custom Carousel slider */}
            <div className="thankyou-playlist-container mb-4">
              <div id="thankYouCarousel" className="carousel slide" data-bs-ride="carousel">
                <div className="carousel-inner">
                  {formData.selectedProducts.length > 0 ? (
                    formData.selectedProducts.map((pid, idx) => {
                      const prod = productsCatalog.find(item => item.id === pid);
                      if (!prod) return null;
                      return (
                        <div key={pid} className={`carousel-item ${idx === 0 ? "active" : ""}`}>
                          <div className="bg-dark text-white p-5 text-center d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "230px" }}>
                            {renderMedia(prod.image, { height: "45px", marginBottom: "8px", display: "flex", justifyContent: "center", alignItems: "center" })}
                            <h5 className="fw-bold mb-1">{prod.name}</h5>
                            <p className="text-white-50 px-4 small mb-0">{prod.description}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="carousel-item active">
                      <div className="bg-dark text-white p-5 text-center d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "230px" }}>
                        <h5 className="fw-bold mb-1">Risco Consultoria</h5>
                        <p className="text-white-50 px-4 small mb-0">Protegendo e impulsionando o seu patrimônio.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <h5 className="fw-bold mb-3 text-primary-dark"><i className="fab fa-whatsapp text-success-green me-2" />Canais no WhatsApp</h5>
            <p className="text-muted small mb-3">Acesse canais rápidos de comunicação com nossa equipe especializada:</p>
            
            <div className="row g-3">
              {selectedGroups.length > 0 ? (
                selectedGroups.map(g => (
                  <div key={g.id} className="col-sm-6">
                    <div className="whatsapp-group-card d-flex align-items-center justify-content-between p-3 border rounded">
                      <div className="d-flex align-items-center gap-2">
                        {renderMedia(g.image, { width: "35px", height: "35px", display: "flex", justifyContent: "center", alignItems: "center" })}
                        <div className="fw-bold text-primary-dark small">{g.name}</div>
                      </div>
                      <a href={g.link} target="_blank" rel="noreferrer" className="btn-whatsapp-join btn-sm">
                        <i className="fab fa-whatsapp" /> Entrar
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12 text-center py-3 text-muted">
                  Sem canais exclusivos no momento.
                </div>
              )}
            </div>

            <div className="text-center mt-5">
              <button 
                type="button" 
                className="btn btn-outline-primary px-4 py-2" 
                onClick={() => {
                  setFormData({
                    nome: "", cpf: "", nascimento: "", sexo: "", estadoCivil: "", empresa: "", cargo: "",
                    telefone: "", whatsapp: "", email: "", instagram: "", linkedin: "",
                    cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "",
                    selectedProducts: [], selectedServices: [],
                    checkLGPD: false, checkNovidades: true, checkWhatsapp: true, checkEmail: true
                  });
                  setWonPrize(null);
                  setCurrentStep(1);
                  setIsSubmitted(false);
                }}
              >
                <i className="fas fa-rotate-left me-2" />Novo Cadastro
              </button>
              <button type="button" className="btn btn-primary px-4 py-2 ms-3" onClick={() => setView("tv")}>
                <i className="fas fa-tv me-2" />Voltar para TV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Winner Modal */}
      {showWinnerModal && wonPrize && (
        <div className="modal fade show" style={{ display: "block", backgroundColor: "rgba(0,0,0,0.85)", zIndex: 10000 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content winner-modal-content">
              <button 
                type="button" 
                className="btn-close btn-close-white position-absolute top-0 end-0 m-3" 
                onClick={() => setShowWinnerModal(false)}
              />
              
              <div className="py-2">
                <div className="fs-1 text-warning mb-2"><i className="fas fa-crown" /></div>
                <h2 className="fw-extrabold text-warning uppercase mb-1">PARABÉNS!</h2>
                <h5 className="text-white-50 mb-4">Você ganhou um prêmio imediato!</h5>
                
                <div className="winner-prize-img">
                  {renderMedia(wonPrize.image, { height: "65px", display: "flex", justifyContent: "center", alignItems: "center" })}
                </div>

                <h3 className="fw-bold text-white mb-2">{wonPrize.name}</h3>
                <p className="text-white-50 px-4 mb-4">
                  Dirija-se ao estande da Risco Consultoria e fale com nossos consultores para retirar seu prêmio.
                </p>
                
                <div className="alert alert-warning bg-opacity-10 border-warning text-warning rounded-pill py-2 d-inline-block px-4">
                  <i className="fas fa-hand-holding-heart me-2" />Retire no estande principal!
                </div>

                <button 
                  type="button" 
                  className="btn btn-warning w-100 py-3 mt-4 rounded-pill fw-bold text-dark fs-5" 
                  onClick={() => setShowWinnerModal(false)}
                >
                  Garantir Meu Prêmio!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
