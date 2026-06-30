// js/database.js

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Risco Corporativo Premium",
    description: "Proteção integral contra riscos operacionais, financeiros e reputacionais para grandes corporações.",
    category: "Seguros",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='11' width='18' height='10' rx='2' ry='2'></rect><path d='M12 2L3 7v4c0 5.25 3.75 10.1 9 11.5 5.25-1.4 9-6.25 9-11.5V7L12 2z'></path></svg>",
    whatsappGroup: {
      name: "Risco Corporativo Premium",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></g></svg>",
      link: "https://chat.whatsapp.com/mock-corp-premium"
    },
    active: true
  },
  {
    id: "p2",
    name: "Seguro Cibernético Risco 360",
    description: "Defesa completa contra ataques de ransomware, vazamento de dados corporativos e responsabilidade cibernética.",
    category: "Seguros",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='3' width='20' height='14' rx='2' ry='2'></rect><line x1='8' y1='21' x2='16' y2='21'></line><line x1='12' y1='17' x2='12' y2='21'></line><path d='M12 7v4M9 10h6' stroke='%23F59E0B' stroke-width='2'/></svg>",
    whatsappGroup: {
      name: "Segurança Digital & LGPD",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%232D6CDF' stroke-width='2'/><path d='M9 12l2 2 4-4' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-cyber-security"
    },
    active: true
  },
  {
    id: "p3",
    name: "Garantia Contratual & Fiança",
    description: "Substituição ideal para depósitos caução ou cartas de fiança bancária, otimizando seu fluxo de caixa.",
    category: "Garantia",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'></path><polyline points='14 2 14 8 20 8'></polyline><line x1='16' y1='13' x2='8' y2='13'></line><line x1='16' y1='17' x2='8' y2='17'></line><polyline points='10 9 9 9 8 9'></polyline></svg>",
    whatsappGroup: {
      name: "Garantias Financeiras & Fiança",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%23F59E0B' stroke-width='2'/><path d='M12 6v12M9 9h6M9 15h6' stroke='%23ffffff' stroke-width='2'/></svg>",
      link: "https://chat.whatsapp.com/mock-garantia-fianca"
    },
    active: true
  },
  {
    id: "p4",
    name: "Previdência Privada Corporativa",
    description: "Retenção de talentos e planejamento de futuro com incentivos fiscais significativos para a sua empresa.",
    category: "Benefícios",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><line x1='12' y1='1v22'></line><path d='M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'></path></svg>",
    whatsappGroup: {
      name: "Previdência & Benefícios",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%23E2E8F0' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
      link: "https://chat.whatsapp.com/mock-previdencia"
    },
    active: true
  }
];

const DEFAULT_SERVICES = [
  {
    id: "s1",
    name: "Auditoria 360 de Riscos",
    description: "Mapeamento analítico e detalhado de todas as vulnerabilidades operacionais e financeiras de sua empresa.",
    category: "Consultoria",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='11' cy='11' r='8'></circle><line x1='21' y1='21' x2='16.65' y2='16.65'></line><line x1='11' y1='8' x2='11' y2='14'></line><line x1='8' y1='11' x2='14' y2='11'></line></svg>",
    whatsappGroup: {
      name: "Auditorias & Vistorias 360",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><path d='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z' fill='%23F59E0B'/></svg>",
      link: "https://chat.whatsapp.com/mock-auditoria"
    },
    active: true
  },
  {
    id: "s2",
    name: "Vistoria Técnica de Engenharia",
    description: "Inspeções prediais completas visando prevenção de acidentes e conformidade técnica contra sinistros.",
    category: "Engenharia",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'></path></svg>",
    whatsappGroup: {
      name: "Engenharia de Riscos & Vistorias",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%2322C55E' stroke-width='2'/><path d='M9 12l2 2 4-4' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/></svg>",
      link: "https://chat.whatsapp.com/mock-vistoria"
    },
    active: true
  },
  {
    id: "s3",
    name: "Plano de Continuidade de Negócios",
    description: "Criação de protocolos e processos para resiliência empresarial frente a desastres naturais ou crises severas.",
    category: "Planejamento",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'></path><path d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'></path></svg>",
    whatsappGroup: {
      name: "Continuidade de Negócios (BCP)",
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%2312355B'><rect width='24' height='24' fill='%2312355B'/><circle cx='12' cy='12' r='10' fill='none' stroke='%232D6CDF' stroke-width='2'/><path d='M12 8v8M8 12h8' stroke='%23ffffff' stroke-width='2'/></svg>",
      link: "https://chat.whatsapp.com/mock-bcp"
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
    selectedProducts: ["p2"],
    selectedServices: ["s1"],
    dateJoined: "2026-06-30T09:12:00-03:00",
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
    selectedProducts: ["p1", "p3"],
    selectedServices: ["s2"],
    dateJoined: "2026-06-30T08:45:00-03:00",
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
    selectedProducts: ["p1"],
    selectedServices: ["s3"],
    dateJoined: "2026-06-29T16:20:00-03:00",
    status: "Ativo",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
  },
  {
    id: "c_4",
    name: "Marcos Paulo Souza",
    cpf: "456.789.012-33",
    birthDate: "1975-01-30",
    sex: "Masculino",
    maritalStatus: "Casado(a)",
    company: "Souza Corretora",
    role: "Proprietário",
    phone: "(41) 99543-2112",
    whatsapp: "(41) 99543-2112",
    email: "marcos@souzacorretora.com.br",
    instagram: "@marcossouza_broker",
    linkedin: "in/marcospsouza",
    cep: "80020-100",
    street: "Rua XV de Novembro",
    number: "50",
    complement: "Sala 2",
    neighborhood: "Centro",
    city: "Curitiba",
    state: "PR",
    selectedProducts: ["p4"],
    selectedServices: ["s1"],
    dateJoined: "2026-06-29T10:10:00-03:00",
    status: "Pendente",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
  },
  {
    id: "c_5",
    name: "Juliana Mendes Ferreira",
    cpf: "567.890.123-44",
    birthDate: "1995-07-18",
    sex: "Feminino",
    maritalStatus: "Solteiro(a)",
    company: "Finanças Ágeis",
    role: "Diretora de Operações",
    phone: "(51) 98122-3344",
    whatsapp: "(51) 98122-3344",
    email: "juliana@financasageis.com",
    instagram: "@juli_mendesf",
    linkedin: "in/julianamendesferreira",
    cep: "90020-000",
    street: "Rua dos Andradas",
    number: "1100",
    complement: "Apto 1502",
    neighborhood: "Centro Histórico",
    city: "Porto Alegre",
    state: "RS",
    selectedProducts: ["p2", "p3"],
    selectedServices: ["s1", "s3"],
    dateJoined: "2026-06-28T14:30:00-03:00",
    status: "Ativo",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
  }
];

const DEFAULT_PLAYLIST = [
  {
    id: "item1",
    type: "image",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g1' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2312355B'/><stop offset='100%25' stop-color='%232D6CDF'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g1)'/><text x='50%25' y='42%25' font-family='Inter, sans-serif' font-size='82' font-weight='800' fill='%23FFFFFF' text-anchor='middle'>RISCO 360</text><text x='50%25' y='53%25' font-family='Inter, sans-serif' font-size='36' font-weight='400' fill='%2322C55E' text-anchor='middle'>A inteligência que protege o seu negócio</text><text x='50%25' y='65%25' font-family='Inter, sans-serif' font-size='22' font-weight='300' fill='%23FFFFFF' opacity='0.7' text-anchor='middle'>Escaneie o QR Code para fazer seu cadastro rápido!</text></svg>",
    time: 7,
    active: true,
    order: 1
  },
  {
    id: "item2",
    type: "image",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g2' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%231E293B'/><stop offset='100%25' stop-color='%230F172A'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g2)'/><circle cx='300' cy='300' r='150' fill='%232D6CDF' opacity='0.2'/><circle cx='1600' cy='800' r='250' fill='%2322C55E' opacity='0.1'/><text x='50%25' y='40%25' font-family='Inter, sans-serif' font-size='60' font-weight='800' fill='%23FFFFFF' text-anchor='middle'>SEGURANÇA CIBERNÉTICA ATIVA</text><text x='50%25' y='52%25' font-family='Inter, sans-serif' font-size='28' font-weight='400' fill='%23E2E8F0' text-anchor='middle'>Proteja os ativos digitais e informações confidenciais do seu negócio</text></svg>",
    time: 8,
    active: true,
    order: 2
  },
  {
    id: "item3",
    type: "video",
    url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080' viewBox='0 0 1920 1080'><defs><linearGradient id='g3' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2312355B'/><stop offset='100%25' stop-color='%23F59E0B'/></linearGradient></defs><rect width='100%25' height='100%25' fill='url(%23g3)'/><g transform='translate(960, 450) scale(1)'><circle cx='0' cy='0' r='80' fill='%23FFFFFF' opacity='0.2'/><path d='M-15 -25 L30 0 L-15 25 Z' fill='%23FFFFFF'/></g><text x='50%25' y='65%25' font-family='Inter, sans-serif' font-size='50' font-weight='700' fill='%23FFFFFF' text-anchor='middle'>VÍDEO INSTITUCIONAL: AUDITORIA 360°</text><text x='50%25' y='72%25' font-family='Inter, sans-serif' font-size='24' font-weight='300' fill='%23FFFFFF' opacity='0.9' text-anchor='middle'>Mapeamento preventivo contra riscos corporativos</text></svg>",
    time: 12,
    active: true,
    order: 3
  }
];

const DEFAULT_BRINDES = [
  {
    id: "b1",
    name: "Copo Térmico Risco 360",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%23F59E0B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M17 8h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2'></path><path d='M5 8h12v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8z'></path><path d='M6 2v4h10V2Z'></path></svg>",
    totalQty: 50,
    remainingQty: 32,
    category: "Brinde",
    active: true
  },
  {
    id: "b2",
    name: "EcoBag Sustentável Risco 360",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%23F59E0B' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z'></path><line x1='3' y1='6' x2='21' y2='6'></line><path d='M16 10a4 4 0 0 1-8 0'></path></svg>",
    totalQty: 100,
    remainingQty: 85,
    category: "Brinde",
    active: true
  },
  {
    id: "b3",
    name: "Cupom de 20% em Auditoria 360",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='5' width='20' height='14' rx='2'></rect><line x1='12' y1='5' x2='12' y2='19'></line><path d='M2 9.5a2.5 2.5 0 0 1 0 5M22 9.5a2.5 2.5 0 0 0 0 5'></path></svg>",
    totalQty: 200,
    remainingQty: 198,
    category: "Cupom",
    active: true
  },
  {
    id: "b4",
    name: "Vale-Almoço Executivo",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9'></path><path d='M13.73 21a2 2 0 0 1-3.46 0'></path></svg>",
    totalQty: 15,
    remainingQty: 4,
    category: "Vale Compra",
    active: true
  }
];

const DEFAULT_QRCODE_SETTINGS = {
  position: "bottom-right",
  size: 190,
  color: "#12355B",
  border: 12,
  topText: "GANHE BRINDES EXCLUSIVOS",
  bottomText: "ESCANEIE O QR CODE",
  logoUrl: "",
  active: true
};

const DEFAULT_COMPANY = {
  logo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='50' viewBox='0 0 180 50'><rect width='180' height='50' rx='8' fill='%2312355B'/><path d='M25 15L15 20l10 5 10-5-10-5zM15 30l10 5 10-5M15 25l10 5 10-5' stroke='%232D6CDF' stroke-width='2' fill='none'/><text x='50' y='32' font-family='Inter, sans-serif' font-size='20' font-weight='800' fill='%23FFFFFF'>Risco <tspan fill='%232D6CDF'>360</tspan></text></svg>",
  socialName: "Risco 360 Soluções de Gestão LTDA",
  tradeName: "Risco 360 Corporativo",
  cnpj: "12.345.678/0001-90",
  phone: "(11) 3254-9988",
  email: "contato@risco360.com.br",
  website: "www.risco360.com.br",
  instagram: "@risco360br",
  facebook: "fb.com/risco360oficial",
  linkedin: "linkedin.com/company/risco360",
  address: {
    cep: "01311-300",
    street: "Avenida Paulista",
    number: "1500",
    complement: "Andar 18, CJ 181",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP"
  }
};

const DEFAULT_RAFFLES = [
  {
    id: "r1",
    date: "2026-06-29T15:00:00-03:00",
    prizeId: "b1",
    prizeName: "Copo Térmico Risco 360",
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
      } catch (e) {
        console.error("Erro ao carregar dados do LocalStorage, reiniciando defaults.", e);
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
    return this.data.clients;
  }
  getClient(id) {
    return this.data.clients.find(c => c.id === id);
  }
  addClient(client) {
    const newClient = {
      id: "c_" + Date.now(),
      dateJoined: new Date().toISOString(),
      status: "Ativo",
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random()*9000000)}?w=150`,
      ...client
    };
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
    return this.data.products;
  }
  getProduct(id) {
    return this.data.products.find(p => p.id === id);
  }
  addProduct(product) {
    const newProduct = {
      id: "p_" + Date.now(),
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%232D6CDF' stroke-width='1.5'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M12 8v8M8 12h8'/></svg>",
      active: true,
      ...product
    };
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
    return this.data.services;
  }
  getService(id) {
    return this.data.services.find(s => s.id === id);
  }
  addService(service) {
    const newService = {
      id: "s_" + Date.now(),
      image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='none' stroke='%2322C55E' stroke-width='1.5'><path d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/></svg>",
      active: true,
      ...service
    };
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
    return this.data.playlist;
  }
  savePlaylist(playlist) {
    this.data.playlist = playlist;
    this.save();
  }

  // --- BRINDES ---
  getBrindes() {
    return this.data.brindes;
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
    return this.data.qrCodeSettings;
  }
  updateQRCodeSettings(settings) {
    this.data.qrCodeSettings = { ...this.data.qrCodeSettings, ...settings };
    this.save();
  }

  // --- COMPANY ---
  getCompany() {
    return this.data.company;
  }
  updateCompany(company) {
    this.data.company = { ...this.data.company, ...company };
    this.save();
  }

  // --- RAFFLES ---
  getRaffles() {
    return this.data.raffles;
  }
  addRaffle(raffle) {
    const newRaffle = {
      id: "r_" + Date.now(),
      date: new Date().toISOString(),
      ...raffle
    };
    this.data.raffles.unshift(newRaffle);
    this.save();
    return newRaffle;
  }
}

// Instantiate and bind to window
const db = new RiscoDatabase();
window.RiscoDB = db;
