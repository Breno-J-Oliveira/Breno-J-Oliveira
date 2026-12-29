// Fonte única de conteúdo do README. Todas as informações vêm do currículo,
// do README anterior e das instruções do próprio Breno. Nada é inventado.
import { C } from "./design.mjs";

export const links = {
  github: "https://github.com/Breno-J-Oliveira",
  linkedin: "https://www.linkedin.com/in/brenojoliveira/",
  portfolio: "https://breno-oliveira.vercel.app/",
  email: "mailto:breno.emailsenai@gmail.com",
  cv: "https://github.com/Breno-J-Oliveira/Breno-J-Oliveira/raw/refs/heads/main/assets/curriculo/Breno-Oliveira-CV.pdf",
  visitors:
    "https://komarev.com/ghpvc/?username=Breno-J-Oliveira&color=5B3FA0&labelColor=2A0245&style=flat-square&label=VISITANTES",
};

// Faixa de fatos da abertura.
export const info = [
  { label: "CARGO ATUAL", value: "Gerente de Operações · Axtron.IO" },
  { label: "LOCALIZAÇÃO", value: "Santo André, SP · Brasil" },
  { label: "FORMAÇÃO", value: "Técnico em Des. de Sistemas · SENAI" },
];

export const about = "Concluí o Técnico em Desenvolvimento de Sistemas no SENAI A. Jacob Lafer. Lá, aprendi a planejar e construir sistemas em equipe.\n\nTambém sou Gerente de Operações na **Axtron.IO**, onde coordeno uma equipe remota de cinco pessoas. Organizar prioridades e acompanhar entregas me ensinou a olhar para o processo inteiro, não só para a minha etapa.\n\nNo desenvolvimento, é essa visão que me interessa: entender como as partes de um sistema se conectam, da regra de negócio ao dado salvo. Aprendo construindo projetos e complemento a prática com cursos.";

export const focusTech = [
  { label: "TypeScript", brand: "siTypescript" },
  { label: "Node.js", brand: "siNodedotjs" },
  { label: "NestJS", brand: "siNestjs" },
  { label: "React", brand: "siReact" },
  { label: "Next.js", brand: "siNextdotjs" },
  { label: "PostgreSQL", brand: "siPostgresql" },
];

export const differentials = [
  { title: "APIs e regras de negócio", text: "No Nexly, criei APIs para agenda, estoque e vendas." },
  { title: "Back-end e Full Stack", text: "No Zenith, uso Next.js na interface e NestJS no back-end." },
  { title: "Dados multiempresa", text: "No Nexly, atuei no isolamento de dados por empresa com RLS." },
  { title: "Segurança de aplicações", text: "O NexusAuth reúne login, permissões por papel e 2FA." },
  { title: "Testes e qualidade", text: "O NexusAuth usa Jest; o Purple Talent, unittest e Playwright." },
  { title: "Integração de serviços", text: "O Zenith se integra ao NexusAuth e ao Gemini." },
  { title: "Liderança", text: "Na Axtron.IO, distribuo atividades e alinho os prazos da equipe." },
  { title: "Organização", text: "Estruturei um fluxo que dobrou as entregas mensais e reduziu o retrabalho em cerca de 50%." },
  { title: "Comunicação", text: "Alinho prioridades e prazos e apoio a equipe durante as entregas." },
];

const T = (label, brand) => ({ label, brand });

export const categories = [
  {
    id: "linguagens",
    short: "Linguagens",
    title: "Linguagens de programação",
    icon: "code-xml",
    accent: C.vanitySoft,
    open: true,
    note: "Linguagens usadas em projetos, estudos e cursos. TypeScript, JavaScript, Python, PHP e SQL são as mais presentes no meu currículo.",
    items: [
      T("TypeScript", "siTypescript"), T("JavaScript", "siJavascript"), T("Python", "siPython"), T("PHP", "siPhp"),
      T("SQL"), T("Java", "siOpenjdk"), T("C", "siC"), T("C++", "siCplusplus"), T("C#"), T("Bash", "siGnubash"),
      T("PowerShell"), T("Portugol"), T("Rust", "siRust"),
    ],
  },
  {
    id: "backend",
    short: "Back-end e APIs",
    title: "Back-end e APIs",
    icon: "server",
    accent: C.blueSoft,
    note: "Construção de APIs, regras de negócio e integração entre serviços.",
    items: [
      T("Node.js", "siNodedotjs"), T("NestJS", "siNestjs"), T("Express", "siExpress"), T("Flask", "siFlask"),
      T("APIs REST"), T("JSON", "siJson"), T("Integração de serviços"),
    ],
  },
  {
    id: "frontend",
    short: "Front-end",
    title: "Front-end e interfaces",
    icon: "layout-dashboard",
    accent: C.lilac,
    note: "Interfaces web com React e Next.js, componentes reutilizáveis e prototipação.",
    items: [
      T("React", "siReact"), T("Next.js", "siNextdotjs"), T("HTML", "siHtml5"), T("CSS", "siCss3"),
      T("Tailwind CSS", "siTailwindcss"), T("Bootstrap", "siBootstrap"), T("shadcn/ui", "siShadcnui"), T("Zustand"),
      T("React Hook Form", "siReacthookform"), T("TanStack Query", "siReactquery"), T("TanStack Table", "siReacttable"),
      T("Figma", "siFigma"), T("PWA", "siPwa"),
    ],
  },
  {
    id: "dados",
    short: "Dados e ORM",
    title: "Banco de dados e ORM",
    icon: "database",
    accent: C.vanitySoft,
    note: "Modelagem relacional e persistência com bancos SQL, cache e ORM.",
    items: [
      T("PostgreSQL", "siPostgresql"), T("MySQL", "siMysql"), T("MariaDB", "siMariadb"), T("SQLite", "siSqlite"),
      T("Redis", "siRedis"), T("Prisma", "siPrisma"), T("IndexedDB"), T("Dexie.js"), T("PDO"), T("Modelagem relacional"),
    ],
  },
  {
    id: "seguranca",
    short: "Segurança",
    title: "Segurança e autenticação",
    icon: "shield-check",
    accent: C.pinkSoft,
    note: "Autenticação, autorização e proteção de dados aplicadas principalmente no NexusAuth e no Nexly.",
    items: [
      T("JWT", "siJsonwebtokens"), T("RS256"), T("JWKS"), T("OAuth 2.0"), T("Passport.js", "siPassport"), T("Argon2id"),
      T("bcrypt"), T("RBAC"), T("RLS"), T("CORS"), T("2FA"), T("Rate limiting"),
    ],
  },
  {
    id: "testes",
    short: "Testes",
    title: "Testes e qualidade",
    icon: "badge-check",
    accent: C.lilac,
    note: "Testes automatizados, diagnóstico de falhas e documentação técnica.",
    items: [
      T("Jest", "siJest"), T("Vitest", "siVitest"), T("Playwright"), T("Supertest"), T("PHPUnit", "siPhpunit"),
      T("unittest", "siPython"), T("Testes de APIs"), T("Diagnóstico de falhas"), T("Documentação técnica"),
    ],
  },
  {
    id: "devops",
    short: "DevOps",
    title: "DevOps e infraestrutura",
    icon: "boxes",
    accent: C.blueSoft,
    note: "Versionamento, automação, contêineres e publicação de aplicações.",
    items: [
      T("Git", "siGit"), T("GitHub", "siGithub"), T("GitHub Actions", "siGithubactions"), T("Docker", "siDocker"),
      T("CI/CD"), T("Turborepo", "siTurborepo"), T("Linux", "siLinux"), T("Ubuntu", "siUbuntu"), T("Arch Linux", "siArchlinux"),
      T("QEMU", "siQemu"), T("Vercel", "siVercel"), T("Railway", "siRailway"), T("GitHub Pages", "siGithubpages"),
      T("XAMPP", "siXampp"), T("Apache", "siApache"), T("Postman", "siPostman"), T("Swagger", "siSwagger"),
      T("OpenAPI", "siOpenapiinitiative"), T("Vite", "siVite"), T("ESLint", "siEslint"),
    ],
  },
  {
    id: "bibliotecas",
    short: "Bibliotecas",
    title: "Bibliotecas e integrações",
    icon: "plug",
    accent: C.vanitySoft,
    note: "Bibliotecas e serviços externos usados nos projetos.",
    items: [
      T("Axios", "siAxios"), T("Fetch API"), T("Zod", "siZod"), T("Nodemailer"), T("Chart.js", "siChartdotjs"), T("Recharts"),
      T("Matplotlib"), T("Leaflet", "siLeaflet"), T("NumPy", "siNumpy"), T("Werkzeug"), T("Open-Meteo"), T("Stripe", "siStripe"),
    ],
  },
  {
    id: "multiplataforma",
    short: "Multiplataforma",
    title: "Desenvolvimento multiplataforma",
    icon: "smartphone",
    accent: C.lilac,
    note: "Aplicações desktop e mobile exploradas em projetos e estudos.",
    items: [T("Tauri", "siTauri"), T("Expo", "siExpo"), T("React Native", "siReact"), T("Flet")],
  },
  {
    id: "arquitetura",
    short: "Arquitetura",
    title: "Arquitetura e engenharia",
    icon: "blocks",
    accent: C.blueSoft,
    note: "Padrões e práticas de engenharia aplicados em projetos acadêmicos e pessoais.",
    items: [
      T("MVC"), T("POO"), T("SOLID"), T("Clean Code"), T("Design Patterns"), T("Algoritmos"), T("Estruturas de dados"),
      T("Monorepo"), T("Multi-tenancy"), T("Scrum"), T("TDD"), T("Análise de regras de negócio"),
    ],
  },
  {
    id: "hardware",
    short: "Hardware",
    title: "Hardware e virtualização",
    icon: "microchip",
    accent: C.vanitySoft,
    note: "Prototipação com placas e máquinas virtuais para laboratórios.",
    items: [T("Arduino", "siArduino"), T("Raspberry Pi", "siRaspberrypi"), T("QEMU", "siQemu")],
  },
  {
    id: "ia",
    short: "Inteligência artificial",
    title: "Inteligência artificial",
    icon: "brain",
    accent: C.pinkSoft,
    note:
      "Uso IA para apoiar análise, documentação, pesquisa e revisão, mantendo a responsabilidade humana pelas decisões e pela validação do código. " +
      "No Zenith, o Gemini apoia o resumo diário e o chat. No KEEPER, o OCR participa da leitura de placas.",
    groups: [
      {
        title: "Assistência ao desenvolvimento e pesquisa",
        items: [
          T("ChatGPT", "siOpenai"), T("OpenAI Codex", "siOpenai"), T("Claude", "siClaude"), T("Claude Code", "siClaude"),
          T("Gemini", "siGooglegemini"), T("NotebookLM"),
        ],
      },
      { title: "Visão computacional e OCR", items: [T("OpenCV", "siOpencv"), T("Tesseract OCR")] },
      { title: "Fundamentos", items: [T("Fundamentos de Inteligência Artificial")], caption: "Curso do SENAI São Paulo (jul. a ago. de 2026)." },
    ],
  },
];

export const projects = [
  {
    n: "01",
    id: "nexly",
    name: "Nexly",
    layers: ["Next.js", "NestJS", "PostgreSQL"],
    accent: "#7DB8D8",
    image: "assets/projects/nexly.jpg",
    desc: "Pequenos negócios precisam que agenda, estoque e vendas trabalhem juntos. O Nexly reúne os três em um sistema multiempresa.",
    kind: "TCC aprovado · Em equipe",
    status: "Concluído",
    statusText: "Concluído · TCC aprovado",
    tech: ["TypeScript", "NestJS", "Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"],
    contribution: "Atuei principalmente no back-end, com APIs e regras de negócio. Ao concluir um atendimento, o sistema dá baixa nos insumos.",
    highlight: "Políticas de RLS no PostgreSQL isolam os dados de cada empresa.",
    study: "https://breno-oliveira.vercel.app/projetos/nexly/",
    code: "https://github.com/Breno-J-Oliveira/Nexly",
    live: { url: "https://nexly-web.vercel.app/", key: "demo", label: "Demonstração" },
  },
  {
    n: "02",
    id: "purple-talent",
    name: "Purple Talent",
    layers: ["JavaScript", "Flask", "SQLite"],
    accent: "#B79CFF",
    image: "assets/projects/purple-talent.jpg",
    desc: "Plataforma acadêmica de recrutamento em cibersegurança, com vagas, candidaturas e avaliação por mentores.",
    kind: "Projeto acadêmico · Equipe de 5",
    status: "Publicado",
    statusText: "Em andamento · plataforma publicada",
    tech: ["Python", "Flask", "SQLite", "JavaScript", "QEMU", "Playwright"],
    contribution: "Participei do desenvolvimento em uma equipe de cinco pessoas.",
    highlight: "Os desafios práticos rodam em máquinas virtuais Ubuntu descartáveis, criadas com QEMU.",
    study: "https://breno-oliveira.vercel.app/projetos/purple-talent/",
    code: "https://github.com/Breno-J-Oliveira/CTI-PurpleTalent",
  },
  {
    n: "03",
    id: "zenith",
    name: "Zenith",
    layers: ["Next.js", "NestJS", "Prisma"],
    accent: "#FF4D6D",
    image: "assets/projects/zenith.svg",
    desc: "Workspace pessoal para organizar tarefas, metas, rotinas e calendário em um só lugar.",
    kind: "Projeto pessoal",
    status: "Em desenvolvimento",
    statusText: "Em desenvolvimento",
    tech: ["Next.js", "NestJS", "TypeScript", "Prisma", "Turborepo"],
    contribution: "Projeto individual em monorepo, com interface em Next.js e back-end em NestJS.",
    highlight: "Integração com o NexusAuth para autenticação e com o Gemini para o resumo diário e o chat.",
    study: "https://breno-oliveira.vercel.app/projetos/zenith/",
    code: "https://github.com/Breno-J-Oliveira/Zenith",
  },
  {
    n: "04",
    id: "nexusauth",
    name: "NexusAuth",
    layers: [null, "NestJS", "PostgreSQL"],
    accent: "#8FA8F0",
    image: "assets/projects/nexusauth.jpg",
    desc: "API que centraliza autenticação, sessões e permissões de acesso.",
    kind: "Projeto pessoal · Individual",
    status: "Em andamento",
    statusText: "Em andamento",
    tech: ["NestJS", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Docker", "Jest"],
    contribution: "Projeto individual: desenvolvo a API e as regras de login, sessão e permissão.",
    highlight: "JWT RS256 com JWKS, OAuth com Google e GitHub, RBAC, 2FA e limitação de requisições.",
    study: "https://breno-oliveira.vercel.app/projetos/nexusauth/",
    code: "https://github.com/Breno-J-Oliveira/NexusAuth",
  },
];
