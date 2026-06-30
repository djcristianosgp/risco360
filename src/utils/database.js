// src/utils/database.js

const LOGO_URL = "https://img.localo.site/?dpr=1&fit=cover&format=image%2Fjpeg&height=600&quality=85&url=https%3A%2F%2Flh3.googleusercontent.com%2FHu2rwesL6TedI_63HMRsDvONcRlAVtHhiOqDCmmTVZyhww5cFUZh711qfL0gJJ9ZZfgwfb1bjgY1dFbW%3Ds0&width=1300&sig=_KrlSVZXWlhoNUxIa-30l6GFF0DtuOZZIP0xhVcd-4s";

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Seguro Cibernético Risco 360",
    description: "Proteção completa contra ataques de ransomware, sequestro de dados e responsabilidade civil digital para empresas.",
    category: "Seguros",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='3' width='20' height='14' rx='2' ry='2'></rect><line x1='8' y1='21' x2='16' y2='21'></line><line x1='12' y1='17' x2='12' y2='21'></line><path d='M12 7v4M9 10h6' stroke='%23F59E0B' stroke-width='2'/></svg>",
    whatsappGroup: {
      name: "Seguros Corporativos",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-seguros-risco"
    },
    active: true
  },
  {
    id: "p2",
    name: "Seguro Garantia Contratual",
    description: "Substitua cauções, depósitos judiciais ou fianças bancárias e otimize seu capital de giro com taxas flexíveis.",
    category: "Seguros",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='11' width='18' height='10' rx='2' ry='2'></rect><path d='M12 2L3 7v4c0 5.25 3.75 10.1 9 11.5 5.25-1.4 9-6.25 9-11.5V7L12 2z'></path></svg>",
    whatsappGroup: {
      name: "Seguros Corporativos",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-seguros-risco"
    },
    active: true
  },
  {
    id: "p3",
    name: "Crédito Home Equity Corporativo",
    description: "Obtenha recursos financeiros de alto volume com juros reduzidos utilizando imóveis como garantia de empréstimo.",
    category: "Crédito",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'></path><polyline points='9 22 9 12 15 12 15 22'></polyline></svg>",
    whatsappGroup: {
      name: "Crédito e Financiamento",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%232D6CDF' stroke-width='2'/><path d='M9 12l2 2 4-4' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-credito-risco"
    },
    active: true
  },
  {
    id: "p4",
    name: "Financiamento de Frotas & Máquinas",
    description: "Crédito sob medida para expansão operacional de frotas comerciais, caminhões e maquinários industriais.",
    category: "Financiamento",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='7.5' cy='18.5' r='2.5'></circle><circle cx='16.5' cy='18.5' r='2.5'></circle><path d='M12 2v20M17 13h-5v6h9v-3.5c0-1.38-1.12-2.5-2.5-2.5zM3 13h9v6H3a3 3 0 0 1 0-6z'></path></svg>",
    whatsappGroup: {
      name: "Crédito e Financiamento",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%232D6CDF' stroke-width='2'/><path d='M9 12l2 2 4-4' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-credito-risco"
    },
    active: true
  },
  {
    id: "p5",
    name: "Consórcios e Compra Planejada",
    description: "Planeje a aquisição de frotas, terrenos, galpões e faturamento com taxas de administração zeradas de juros.",
    category: "Ativos",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><line x1='12' y1='1v22'></line><path d='M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'></path></svg>",
    whatsappGroup: {
      name: "Consórcios e Ativos Risco",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%23F59E0B' stroke-width='2'/><path d='M12 6v12M9 9h6M9 15h6' stroke='%23ffffff' stroke-width='2'/></svg>",
      link: "https://chat.whatsapp.com/mock-ativos-risco"
    },
    active: true
  }
];

const DEFAULT_SERVICES = [
  {
    id: "s1",
    name: "Auditoria de Riscos 360°",
    description: "Identificação abrangente de gargalos patrimoniais, vulnerabilidades operacionais e riscos legais para corporações.",
    category: "Consultoria",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='11' cy='11' r='8'></circle><line x1='21' y1='21' x2='16.65' y2='16.65'></line><line x1='11' y1='8' x2='11' y2='14'></line><line x1='8' y1='11' x2='14' y2='11'></line></svg>",
    whatsappGroup: {
      name: "Consultorias de Prevenção",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><path d='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z' fill='%23F59E0B'/></svg>",
      link: "https://chat.whatsapp.com/mock-auditoria-risco"
    },
    active: true
  },
  {
    id: "s2",
    name: "Estruturação de Crédito & Finanças",
    description: "Assessoria no planejamento de fluxo de caixa, captação estruturada de recursos e alongamento de passivos.",
    category: "Finanças",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'></path></svg>",
    whatsappGroup: {
      name: "Consultorias de Prevenção",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><path d='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z' fill='%23F59E0B'/></svg>",
      link: "https://chat.whatsapp.com/mock-auditoria-risco"
    },
    active: true
  },
  {
    id: "s3",
    name: "Compra/Venda Intermediada de Ativos",
    description: "Assessoria integral e auditoria cadastral de segurança para compra e venda de frotas e bens industriais.",
    category: "Ativos",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'></path><path d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'></path></svg>",
    whatsappGroup: {
      name: "Consórcios e Ativos Risco",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%23F59E0B' stroke-width='2'/><path d='M12 6v12M9 9h6M9 15h6' stroke='%23ffffff' stroke-width='2'/></svg>",
      link: "https://chat.whatsapp.com/mock-ativos-risco"
    },
    active: true
  }
];

const DEFAULT_CLIENTS = [
  {
    id: "c_1",
    name: "Ana Silva Medeiros",
    cpf: "123.456.789-00",
    birthDate: "1988-04-12",
    sex: "Feminino",
    maritalStatus: "Casado(a)",
    company: "Medeiros Tech",
    role: "CEO / Diretora",
    phone: "(11) 98765-4321",
    whatsapp: "(11) 98765-4321",
    email: "ana.silva@medeirostech.com.br",
    instagram: "@anasilva_tech",
    linkedin: "in/anasilvamedeiros",
    cep: "01311-200",
    street: "Avenida Paulista",
    number: "1000",
    complement: "Sala 402",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP",
    selectedProducts: ["p1"],
    selectedServices: ["s1"],
    dateJoined: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1h ago
    status: "Ativo",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
  },
  {
    id: "c_2",
    name: "Carlos Eduardo Santos",
    cpf: "234.567.890-11",
    birthDate: "1992-08-25",
    sex: "Masculino",
    maritalStatus: "Solteiro(a)",
    company: "S&S Construções",
    role: "Gerente de Engenharia",
    phone: "(21) 97654-3210",
    whatsapp: "(21) 97654-3210",
    email: "carlos.eduardo@ssconstrucoes.com.br",
    instagram: "@carlosed_eng",
    linkedin: "in/carlos-eduardo-ss",
    cep: "20031-204",
    street: "Avenida Rio Branco",
    number: "120",
    complement: "Andar 10",
    neighborhood: "Centro",
    city: "Rio de Janeiro",
    state: "RJ",
    selectedProducts: ["p3", "p4"],
    selectedServices: ["s2"],
    dateJoined: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2h ago
    status: "Ativo",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  },
  {
    id: "c_3",
    name: "Beatriz Nogueira Lima",
    cpf: "345.678.901-22",
    birthDate: "1983-11-03",
    sex: "Feminino",
    maritalStatus: "Divorciado(a)",
    company: "Global Logistics",
    role: "Gestora de Riscos",
    phone: "(31) 99887-7665",
    whatsapp: "(31) 99887-7665",
    email: "beatriz.nogueira@globallog.com",
    instagram: "@biarisk_mgmt",
    linkedin: "in/beatriznogueiralima",
    cep: "30140-061",
    street: "Rua Sergipe",
    number: "450",
    complement: "",
    neighborhood: "Savassi",
    city: "Belo Horizonte",
    state: "MG",
    selectedProducts: ["p2"],
    selectedServices: ["s3"],
    dateJoined: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    status: "Ativo",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
  }
];

const DEFAULT_PLAYLIST = [
  {
    id: "item1",
    type: "image",
    url: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2312355B'/><stop offset='100%25' stop-color='%232D6CDF'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g1)'/><text x='50%25' y='42%25' font-family='Inter, sans-serif' font-size='78' font-weight='800' fill='%23FFFFFF' text-anchor='middle'>RISCO CONSULTORIA</text><text x='50%25' y='53%25' font-family='Inter, sans-serif' font-size='34' font-weight='400' fill='%2322C55E' text-anchor='middle'>Seguros, Crédito, Financiamentos e Ativos</text><text x='50%25' y='65%25' font-family='Inter, sans-serif' font-size='22' font-weight='300' fill='%23FFFFFF' opacity='0.7' text-anchor='middle'>Escaneie o QR Code, preencha o cadastro e participe dos sorteios!</text></svg>`,
    time: 7,
    active: true,
    order: 1
  },
  {
    id: "item2",
    type: "image",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%231E293B'/><stop offset='100%25' stop-color='%230F172A'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g2)'/><circle cx='300' cy='300' r='150' fill='%232D6CDF' opacity='0.2'/><circle cx='1600' cy='800' r='250' fill='%2322C55E' opacity='0.1'/><text x='50%25' y='40%25' font-family='Inter, sans-serif' font-size='60' font-weight='800' fill='%23FFFFFF' text-anchor='middle'>CRÉDITO SOB MEDIDA (HOME EQUITY)</text><text x='50%25' y='52%25' font-family='Inter, sans-serif' font-size='28' font-weight='400' fill='%23E2E8F0' text-anchor='middle'>Utilize seus imóveis comerciais para captar grandes volumes com menores juros</text></svg>",
    time: 8,
    active: true,
    order: 2
  },
  {
    id: "item3",
    type: "video",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g3' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2312355B'/><stop offset='100%25' stop-color='%23F59E0B'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g3)'/><g transform='translate(960, 450) scale(1)'><circle cx='0' cy='0' r='80' fill='%23FFFFFF' opacity='0.2'/><path d='M-15 -25 L30 0 L-15 25 Z' fill='%23FFFFFF'/></g><text x='50%25' y='65%25' font-family='Inter, sans-serif' font-size='50' font-weight='700' fill='%23FFFFFF' text-anchor='middle'>VÍDEO INSTITUCIONAL: PLANOS DE FINANCIAMENTO</text><text x='50%25' y='72%25' font-family='Inter, sans-serif' font-size='24' font-weight='300' fill='%23FFFFFF' opacity='0.9' text-anchor='middle'>Consórcios, créditos e compra programada de frotas</text></svg>",
    time: 12,
    active: true,
    order: 3
  }
];

const DEFAULT_BRINDES = [
  {
    id: "b1",
    name: "Copo Térmico Risco Consultoria",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%23F59E0B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2'></path><path d='M5 8h12v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8z'></path><path d='M6 2v4h10V2Z'></path></svg>",
    totalQty: 50,
    remainingQty: 32,
    category: "Brinde",
    active: true
  },
  {
    id: "b2",
    name: "Carregador Portátil Risco",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%23F59E0B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='5' y='2' width='14' height='20' rx='2' ry='2'></rect><path d='M12 18h.01'></path><path d='M9 6h6'></path></svg>",
    totalQty: 30,
    remainingQty: 18,
    category: "Brinde",
    active: true
  },
  {
    id: "b3",
    name: "Isenção de Taxa Consórcio (Voucher)",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='5' width='20' height='14' rx='2'></rect><line x1='12' y1='5' x2='12' y2='19'></line><path d='M2 9.5a2.5 2.5 0 0 1 0 5M22 9.5a2.5 2.5 0 0 0 0 5'></path></svg>",
    totalQty: 100,
    remainingQty: 95,
    category: "Cupom",
    active: true
  }
];

const DEFAULT_QRCODE_SETTINGS = {
  position: "bottom-right",
  size: 190,
  color: "#12355B",
  border: 12,
  topText: "SORTEIO DE BRINDES HOJE",
  bottomText: "ESCANEIE E CADASTRAR-SE\nRISCO CONSULTORIA",
  logoUrl: LOGO_URL,
  active: true
};

const DEFAULT_COMPANY = {
  logo: `<img src="${LOGO_URL}" alt="Risco Consultoria" style="height: 48px; border-radius: 8px; object-fit: contain;" />`,
  socialName: "Risco Consultoria de Seguros e Finanças LTDA",
  tradeName: "Risco Consultoria",
  cnpj: "87.654.321/0001-99",
  phone: "(11) 3344-5566",
  email: "contato@riscoconsultoria.com.br",
  website: "www.riscoconsultoria.com.br",
  instagram: "@risco_consultoria",
  facebook: "fb.com/riscoconsultoria",
  linkedin: "linkedin.com/company/riscoconsultoria",
  address: {
    cep: "01311-200",
    street: "Avenida Paulista",
    number: "1000",
    complement: "Andar 12, CJ 1205",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP"
  }
};

const DEFAULT_RAFFLES = [
  {
    id: "r1",
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5h ago
    prizeId: "b1",
    prizeName: "Copo Térmico Risco Consultoria",
    winnerId: "c_3",
    winnerName: "Beatriz Nogueira Lima",
    winnerCity: "Belo Horizonte",
    winnerState: "MG"
  }
];

class RiscoDatabase {
  constructor() {
    this.storageKey = "risco360_db";
    this.data = null;
    this.init();
  }

  init() {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      this.data = {
        products: DEFAULT_PRODUCTS,
        services: DEFAULT_SERVICES,
        clients: DEFAULT_CLIENTS,
        playlist: DEFAULT_PLAYLIST,
        brindes: DEFAULT_BRINDES,
        qrCodeSettings: DEFAULT_QRCODE_SETTINGS,
        company: DEFAULT_COMPANY,
        raffles: DEFAULT_RAFFLES
      };
      this.save();
    } else {
      try {
        this.data = JSON.parse(raw);
        // Force Risco Consultoria specific data upgrades if present with old data keys
        if (!this.data.company || this.data.company.tradeName !== "Risco Consultoria") {
          this.data.products = DEFAULT_PRODUCTS;
          this.data.services = DEFAULT_SERVICES;
          this.data.company = DEFAULT_COMPANY;
          this.data.brindes = DEFAULT_BRINDES;
          this.data.qrCodeSettings = DEFAULT_QRCODE_SETTINGS;
          this.data.playlist = DEFAULT_PLAYLIST;
          this.save();
        }
      } catch (e) {
        console.error("Erro no LocalStorage, resetando defaults.", e);
        this.data = {
          products: DEFAULT_PRODUCTS,
          services: DEFAULT_SERVICES,
          clients: DEFAULT_CLIENTS,
          playlist: DEFAULT_PLAYLIST,
          brindes: DEFAULT_BRINDES,
          qrCodeSettings: DEFAULT_QRCODE_SETTINGS,
          company: DEFAULT_COMPANY,
          raffles: DEFAULT_RAFFLES
        };
        this.save();
      }
    }
  }

  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    window.dispatchEvent(new Event("storage"));
  }

  // --- CRUD CLIENTES ---
  getClients() {
    return this.data.clients || [];
  }
  getClient(id) {
    return this.getClients().find(c => c.id === id);
  }
  addClient(client) {
    const newClient = {
      id: "c_" + Date.now(),
      dateJoined: new Date().toISOString(),
      status: "Ativo",
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random()*9000000)}?w=150`,
      ...client
    };
    if (!this.data.clients) this.data.clients = [];
    this.data.clients.unshift(newClient);
    this.save();
    return newClient;
  }
  updateClient(id, updatedFields) {
    const idx = this.data.clients.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.data.clients[idx] = { ...this.data.clients[idx], ...updatedFields };
      this.save();
      return this.data.clients[idx];
    }
    return null;
  }
  deleteClient(id) {
    this.data.clients = this.data.clients.filter(c => c.id !== id);
    this.save();
  }

  // --- CRUD PRODUTOS ---
  getProducts() {
    return this.data.products || [];
  }
  getProduct(id) {
    return this.getProducts().find(p => p.id === id);
  }
  addProduct(product) {
    const newProduct = {
      id: "p_" + Date.now(),
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M12 8v8M8 12h8'/></svg>",
      active: true,
      ...product
    };
    if (!this.data.products) this.data.products = [];
    this.data.products.push(newProduct);
    this.save();
    return newProduct;
  }
  updateProduct(id, updatedFields) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.data.products[idx] = { ...this.data.products[idx], ...updatedFields };
      this.save();
      return this.data.products[idx];
    }
    return null;
  }
  deleteProduct(id) {
    this.data.products = this.data.products.filter(p => p.id !== id);
    this.save();
  }

  // --- CRUD SERVIÇOS ---
  getServices() {
    return this.data.services || [];
  }
  getService(id) {
    return this.getServices().find(s => s.id === id);
  }
  addService(service) {
    const newService = {
      id: "s_" + Date.now(),
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5'><path d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/></svg>",
      active: true,
      ...service
    };
    if (!this.data.services) this.data.services = [];
    this.data.services.push(newService);
    this.save();
    return newService;
  }
  updateService(id, updatedFields) {
    const idx = this.data.services.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.data.services[idx] = { ...this.data.services[idx], ...updatedFields };
      this.save();
      return this.data.services[idx];
    }
    return null;
  }
  deleteService(id) {
    this.data.services = this.data.services.filter(s => s.id !== id);
    this.save();
  }

  // --- PLAYLIST ---
  getPlaylist() {
    return this.data.playlist || [];
  }
  savePlaylist(playlist) {
    this.data.playlist = playlist;
    this.save();
  }

  // --- BRINDES ---
  getBrindes() {
    return this.data.brindes || [];
  }
  updateBrinde(id, updatedFields) {
    const idx = this.data.brindes.findIndex(b => b.id === id);
    if (idx !== -1) {
      this.data.brindes[idx] = { ...this.data.brindes[idx], ...updatedFields };
      this.save();
      return this.data.brindes[idx];
    }
    return null;
  }
  addBrinde(brinde) {
    const newBrinde = {
      id: "b_" + Date.now(),
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%23F59E0B' stroke-width='1.5'><circle cx='12' cy='12' r='10'/><path d='M12 8v8M8 12h8'/></svg>",
      active: true,
      ...brinde
    };
    if (!this.data.brindes) this.data.brindes = [];
    this.data.brindes.push(newBrinde);
    this.save();
    return newBrinde;
  }
  deleteBrinde(id) {
    this.data.brindes = this.data.brindes.filter(b => b.id !== id);
    this.save();
  }

  // --- QRCODE SETTINGS ---
  getQRCodeSettings() {
    return this.data.qrCodeSettings || DEFAULT_QRCODE_SETTINGS;
  }
  updateQRCodeSettings(settings) {
    this.data.qrCodeSettings = { ...this.data.qrCodeSettings, ...settings };
    this.save();
  }

  // --- COMPANY ---
  getCompany() {
    return this.data.company || DEFAULT_COMPANY;
  }
  updateCompany(company) {
    this.data.company = { ...this.data.company, ...company };
    this.save();
  }

  // --- RAFFLES ---
  getRaffles() {
    return this.data.raffles || [];
  }
  addRaffle(raffle) {
    const newRaffle = {
      id: "r_" + Date.now(),
      date: new Date().toISOString(),
      ...raffle
    };
    if (!this.data.raffles) this.data.raffles = [];
    this.data.raffles.unshift(newRaffle);
    this.save();
    return newRaffle;
  }
}

// Singleton database instance
export const db = new RiscoDatabase();
export default db;
export { LOGO_URL };
