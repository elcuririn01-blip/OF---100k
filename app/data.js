// Demonstração ilustrativa; valores de exemplo do MODELO.md.





const APP = {
  nome: "Serralheria no Preço Certo",
  frase: "Orçamento de serralheria por áudio",
  instalador: "Eduardo",
  empresa: "ES Serralheria",
  cidade: "Campinas, SP",
  telefone: "(19) 99865-7120",
  hoje: "Sexta, 17 de outubro",
  mes: "outubro",
  orcadoMes: 3880,
  aprovadosPct: 0,
  garantia: "1 ano de garantia na estrutura e solda",
  validade: "Válido por 7 dias",
  precoRevisao: 180, 
};




const CATALOGO = [
  {
    "id": "estrutura",
    "nome": "Metalon galvanizado chapa 18 + lambril",
    "det": "Caixa, cabos e roldanas com margem de corte · 1 conjunto",
    "tipo": "mat",
    "preco": 1320,
    "cor": "cobre",
    "icone": "package"
  },
  {
    "id": "motor",
    "nome": "Kit motor basculante 1/3 HP rápido",
    "det": "2 controles + trava elétrica · 1 kit",
    "tipo": "mat",
    "preco": 650,
    "cor": "cobre",
    "icone": "package"
  },
  {
    "id": "consumiveis",
    "nome": "Consumíveis: discos, solda, galvite, tinta PU e thinner",
    "det": "1 kit",
    "tipo": "mat",
    "preco": 220,
    "cor": "cobre",
    "icone": "package"
  },
  {
    "id": "fabricacao",
    "nome": "Fabricação, solda e acabamento",
    "det": "Portão basculante 3×2,2 m · 6,6 m²",
    "tipo": "mo",
    "preco": 980,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "pintura",
    "nome": "Fundo galvite e pintura na pistola",
    "det": "Pintura completa",
    "tipo": "mo",
    "preco": 320,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "instalacao",
    "nome": "Frete, chumbamento e instalação do motor",
    "det": "Instalação completa",
    "tipo": "mo",
    "preco": 390,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "reforco-pilar",
    "nome": "Reforço de pilar sem concreto + puxar ponto elétrico pro motor",
    "det": "Imprevisto combinado da história",
    "tipo": "mo",
    "preco": 260,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "ponto-eletrico",
    "nome": "Sem ponto elétrico pro motor",
    "det": "Imprevisto avulso de exemplo",
    "tipo": "mo",
    "preco": 150,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "retirada",
    "nome": "Retirada de portão antigo chumbado",
    "det": "Imprevisto avulso de exemplo",
    "tipo": "mo",
    "preco": 220,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "nivelamento",
    "nome": "Trilho ou piso da garagem fora de nível",
    "det": "Imprevisto avulso de exemplo",
    "tipo": "mo",
    "preco": 200,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "fabricacao-simples",
    "nome": "Solda e reparo",
    "det": "Serviço de exemplo",
    "tipo": "mo",
    "preco": 180,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "trava",
    "nome": "Troca de roldana",
    "det": "Serviço de exemplo",
    "tipo": "mo",
    "preco": 160,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "cobertura",
    "nome": "Cobertura metálica",
    "det": "Mão de obra de exemplo",
    "tipo": "mo",
    "preco": 900,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "telha",
    "nome": "Telha galvalume",
    "det": "Material de exemplo",
    "tipo": "mat",
    "preco": 180,
    "cor": "cobre",
    "icone": "package"
  },
  {
    "id": "grade",
    "nome": "Grade de janela",
    "det": "Serviço de exemplo",
    "tipo": "mo",
    "preco": 250,
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "id": "revisao",
    "nome": "Revisão de portão e motor",
    "det": "Lubrificação e ajustes",
    "tipo": "mo",
    "preco": 180,
    "cor": "azul",
    "icone": "wrench"
  }
];

const IMPREVISTOS = ["reforco-pilar", "ponto-eletrico", "retirada", "nivelamento"];

const SERVICOS = [
  {
    "id": "pintura",
    "nome": "Portão basculante",
    "icone": "wrench",
    "cor": "azul"
  },
  {
    "id": "fabricacao",
    "nome": "Portão de correr",
    "icone": "wrench",
    "cor": "azul"
  },
  {
    "id": "cobertura",
    "nome": "Cobertura",
    "icone": "wrench",
    "cor": "azul"
  },
  {
    "id": "instalacao",
    "nome": "Instalação",
    "icone": "wrench",
    "cor": "azul"
  },
  {
    "id": "trava",
    "nome": "Consertos",
    "icone": "wrench",
    "cor": "azul"
  }
];


const PORTES = ["3×2,2 m"];
const FATOR_PORTE = { "3×2,2 m": 1 };





const NOVO = {
  "numero": 428,
  "cliente": "Márcia Oliveira",
  "telefone": "(19) 99812-4470",
  "endereco": "Rua das Acácias, 210",
  "bairro": "Cambuí",
  "portão": "Garagem: Portão Basculante 3×2,2 m + Motor",
  "servico": "pintura",
  "porte": "3×2,2 m",
  "fabricacao": "tecnico",
  "instalacao": true,
  "vitri": true,
  "trava": false,
  "pintura": "normal",
  "resumo": "Garagem: Portão Basculante 3×2,2 m + Motor",
  "itens": [
    [
      "estrutura",
      1
    ],
    [
      "motor",
      1
    ],
    [
      "consumiveis",
      1
    ],
    [
      "fabricacao",
      1
    ],
    [
      "pintura",
      1
    ],
    [
      "instalacao",
      1
    ]
  ],
  "imprevisto": "reforco-pilar",
  "aprovaEm": "Entrada a combinar"
};


const FALA = "Orçamento pra Dona Márcia. Portão basculante fechado de três por dois e vinte, metalon galvanizado chapa dezoito com lambril, motor um terço rápido com dois controles e trava, pintado na pistola com galvite e instalado.";
const MARCAS_FALA = [
  {
    "trecho": "Dona Márcia",
    "rotulo": "Cliente",
    "valor": "Márcia Oliveira",
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "trecho": "Portão basculante fechado de três por dois e vinte",
    "rotulo": "Serviço",
    "valor": "Portão 3×2,2 m",
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "trecho": "metalon galvanizado chapa dezoito com lambril",
    "rotulo": "Material",
    "valor": "Chapa 18 galvanizada",
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "trecho": "motor um terço rápido com dois controles e trava",
    "rotulo": "Motor",
    "valor": "1/3 HP + trava",
    "cor": "azul",
    "icone": "wrench"
  },
  {
    "trecho": "pintado na pistola com galvite e instalado",
    "rotulo": "Acabamento",
    "valor": "Pintura e instalação",
    "cor": "azul",
    "icone": "wrench"
  }
];


const AGENDA = [
  { hora: "08:30", tipo: "Revisão de portão", eq: "Portão preto · entrega 17h", cliente: "Juliana Prado", local: "Cambuí · Ap 32", status: "aprovado", cor: "gelo", icone: "shield-check" },
  { hora: "13:30", tipo: "Avaliação", eq: "Grade com risco na porta", cliente: "Carlos Henrique", local: "Taquaral", status: "orcar", cor: "roxo", icone: "magnifying-glass" },
  { hora: "16:00", tipo: "Roldanas", eq: "Cobertura · roldanas amarelados", cliente: "Sérgio Mendes", local: "Barão Geraldo", status: "160", cor: "volt", icone: "headlights" },
];



const ORCAMENTOS = [
  { n: 427, dia: "Hoje", hora: "10:12", cliente: "Marcos Tavares", tel: "(19) 99604-1187", bairro: "Taquaral", eq: "Portão cinza", servico: "Fabricação", status: "enviado", cor: "azul", icone: "sparkle", itens: [["fabricacao-simples", 1], ["motor", 1]] },
  { n: 426, dia: "Hoje", hora: "08:05", cliente: "Locadora Bom Caminho", tel: "(19) 3242-7781", bairro: "Centro", eq: "3 portões da empresa", servico: "Instalação", status: "aprovado", cor: "agua", icone: "shower", itens: [["instalacao", 3], ["consumiveis", 3]] },
  { n: 425, dia: "Ontem", hora: "17:40", cliente: "Ana Luísa Rocha", tel: "(19) 99127-5530", bairro: "Taquaral", eq: "Portão branco", servico: "Revisão de portão", status: "aprovado", cor: "gelo", icone: "shield-check", itens: [["instalacao", 1], ["fabricacao", 1], ["pintura", 1], ["estrutura", 1], ["motor", 1], ["consumiveis", 1]] },
  { n: 424, dia: "Ontem", hora: "14:22", cliente: "Rodrigo Lima", tel: "(19) 99841-2209", bairro: "Botafogo", eq: "Grade vermelha", servico: "Roldanas", status: "aprovado", cor: "volt", icone: "headlights", itens: [["trava", 1]] },
  { n: 423, dia: "Ontem", hora: "09:10", cliente: "Garagem Seminovos Castelo", tel: "(19) 3236-4410", bairro: "Castelo", eq: "5 portões", servico: "Fabricação", status: "visto", cor: "azul", icone: "sparkle", itens: [["fabricacao-simples", 5], ["motor", 5]] },
  { n: 422, dia: "15 de outubro", hora: "18:02", cliente: "Fernanda Alves", tel: "(19) 99733-0918", bairro: "Guanabara", eq: "Portão preto", servico: "Manutenção", status: "aprovado", cor: "agua", icone: "arrows-clockwise", itens: [["revisao", 1]] },
  { n: 421, dia: "15 de outubro", hora: "11:30", cliente: "Bruno Cardoso", tel: "(19) 99280-6654", bairro: "Castelo", eq: "Cobertura galvanizada", servico: "Cobertura", status: "visto", cor: "roxo", icone: "shield", itens: [["cobertura", 1], ["telha", 4]] },
  { n: 420, dia: "14 de outubro", hora: "16:45", cliente: "Patrícia Nunes", tel: "(19) 99512-3368", bairro: "Bosque", eq: "Grade branca", servico: "Grade", status: "aprovado", cor: "roxo", icone: "steering-wheel", itens: [["grade", 1]] },
  { n: 419, dia: "14 de outubro", hora: "09:20", cliente: "Transportes Vila Rica", tel: "(19) 3251-0094", bairro: "Centro", eq: "2 portões", servico: "Revisão de portão", status: "recusado", cor: "gelo", icone: "shield-check", itens: [["fabricacao", 2], ["pintura", 2], ["estrutura", 2]] },
];


const CLIENTES = [
  { nome: "Sérgio Mendes", bairro: "Barão Geraldo", eq: "Cobertura galvanizada", ultimo: "Revisão de portão · abr/26", proxima: "Hoje", vence: true },
  { nome: "Renata Siqueira", bairro: "Cambuí", eq: "Portão preto", ultimo: "Revisão de portão · abr/26", proxima: "Esta semana", vence: true },
  { nome: "Gustavo Prates", bairro: "Taquaral", eq: "Portão cinza", ultimo: "Cobertura + revisão de portão · abr/26", proxima: "Esta semana", vence: true },
  { nome: "Dra. Paula Reis", bairro: "Cambuí", eq: "Grade branca", ultimo: "Revisão de portão · abr/26", proxima: "22 out", vence: true },
  { nome: "Luciana Ferraz", bairro: "Nova Campinas", eq: "Portão branco", ultimo: "Revisão de portão · abr/26", proxima: "24 out", vence: true },
  { nome: "Thiago Moura", bairro: "Castelo", eq: "Portão azul", ultimo: "Fabricação + revisão de portão · abr/26", proxima: "27 out", vence: true },
  { nome: "Autoescola Pequeno Mundo", bairro: "Guanabara", eq: "3 portões da empresa", ultimo: "Revisão de portão · abr/26", proxima: "28 out", vence: true },
  { nome: "Mercado Irmãos Silva", bairro: "Jd. Chapadão", eq: "Van de entrega", ultimo: "Revisão de portão · mai/26", proxima: "30 out", vence: true },
  { nome: "Vinícius Araújo", bairro: "Bosque", eq: "Moto 300 cc", ultimo: "Revisão de portão · mai/26", proxima: "31 out", vence: true },
  { nome: "Ana Luísa Rocha", bairro: "Taquaral", eq: "Portão branco", ultimo: "Revisão de portão · ontem", proxima: "abr/27", vence: false },
  { nome: "Rodrigo Lima", bairro: "Botafogo", eq: "Grade vermelha", ultimo: "Roldanas · ontem", proxima: "abr/27", vence: false },
];


const MSG = {
  orcamento: "Oi, Márcia! Aqui é o {instalador} 👋 Segue o orçamento do portão basculante com motor da sua garagem, separado em material e mão de obra. Total: {total}",
  resposta: "Deu pra ver certinho o material e o motor! Fechado, quanto é de entrada?",
  confirma: "Combinado, Dona Márcia! Vou mandar os dados da entrada. ✅",
  revisao: "Oi {nome}! Aqui é o {instalador}, da {empresa} 👋 Já faz 1 ano do serviço. Tá na hora da revisão do portão: lubrificar as roldanas, ver os cabos de aço, a ferrugem e ajustar o motor. Quer agendar essa semana?",
};
