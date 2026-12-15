export type Language = 'en' | 'fr';

export interface ExperienceItem {
  id: string;
  role: { en: string; fr: string };
  company: string;
  location: string;
  period: { en: string; fr: string };
  contractType: { en: string; fr: string };
  highlights: { en: string[]; fr: string[] };
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  period: string;
  degree: { en: string; fr: string };
  details: { en: string[]; fr: string[] };
}

export interface LeadershipItem {
  id: string;
  organization: string;
  scope: string;
  period: string;
  role: { en: string; fr: string };
  summary: { en: string; fr: string };
}

export const ANDREAS_PROFILE = {
  fullName: 'Andreas Socratous',
  title: {
    en: 'Business Engineering & Event Sales',
    fr: "Ingénierie d'Affaires · Commercial & Événementiel",
  },
  subtitle: {
    en: 'Master candidate at ESCE International Business School & On-Site Event Sales at Sodexo Live & Prestige (Paris).',
    fr: "Étudiant en Master Ingénierie d'Affaires à l'ESCE et Commercial Événementiel sur site chez Sodexo Live & Prestige (Paris).",
  },
  summary: {
    en: 'Master student in Business Engineering at ESCE International Business School (100% English track), currently in a work-study role at Sodexo Live & Prestige in Paris as an On-Site Event Sales Executive since September 2025. Driven by business development, negotiation, and premium event orchestration, backed by hands-on retail management and Swiss marketing experience.',
    fr: "Étudiant en Master Ingénierie d'Affaires à l'ESCE International Business School (track 100% Anglais), en alternance chez Sodexo Live & Prestige (Paris) en tant que commercial en organisation d'événements sur site depuis septembre 2025. Passionné par le développement commercial, la négociation et l'événementiel, avec une expérience solide en management et gestion de projets.",
  },
  contact: {
    phone: '+33 6 20 62 85 78',
    email: 'Socratous_andreas@hotmail.com',
    location: 'Neuilly-sur-Seine, 92200 (Paris)',
    linkedinUrl: 'https://www.linkedin.com/in/andreas-socratous-075744254/',
    linkedinLabel: 'linkedin.com/in/andreas-socratous-075744254',
    cvPdfUrl: '/assets/aistudio/CV_ANDREAS_SOCRATOUS_2026_15571b17.pdf',
  },
  keyMetrics: [
    {
      value: 'Master 2027',
      label: {
        en: 'ESCE Business Engineering (100% English Track)',
        fr: "ESCE Ingénierie d'Affaires (Track 100% Anglais)",
      },
    },
    {
      value: '3× President',
      label: {
        en: 'BDE, Association Committee & OMNES Inter-School',
        fr: 'BDE, Comité des Associations & OMNES Inter-École',
      },
    },
    {
      value: '1st Place',
      label: {
        en: 'INSEEC BBA Bootcamp CSR Challenge (2024)',
        fr: 'Bootcamp CSR Challenge — INSEEC BBA (2024)',
      },
    },
    {
      value: 'FR / EN',
      label: {
        en: 'Native French · Bilingual English (C1+) · German (B1)',
        fr: 'Français natif · Anglais bilingue (C1+) · Allemand (B1)',
      },
    },
  ],
  experiences: [
    {
      id: 'sodexo',
      role: {
        en: 'On-Site Event Sales Executive',
        fr: 'Commercial sur site — Organisation d’événements',
      },
      company: 'Sodexo Live & Prestige',
      location: 'Paris, France',
      period: {
        en: 'Sept 2025 — Present',
        fr: 'Depuis sept. 2025',
      },
      contractType: {
        en: 'Work-Study (Alternance)',
        fr: 'Alternance',
      },
      highlights: {
        en: [
          'Organizing and coordinating high-profile corporate events (seminars, cocktail receptions, gala dinners, workshops).',
          'Drafting commercial quotes and following up on pending client options to maximize conversion.',
          'Leading private venue site visits and delivering tailored commercial pitches.',
          'Overseeing event setup, client collaboration, order management, and operational execution.',
          'Providing cross-functional commercial support including competitive benchmarking and strategic briefs.',
        ],
        fr: [
          "Organisation et coordination d'événements clients (séminaires, cocktails, dîners, workshops).",
          'Réalisation de devis et relance proactive des options commerciales.',
          'Conduite de visites de site et argumentation commerciale sur mesure.',
          'Montage et finalisation des événements en étroite collaboration avec les clients.',
          'Gestion des commandes, suivi opérationnel et support transversal (études de concurrence).',
        ],
      },
    },
    {
      id: 'superu',
      role: {
        en: 'Department Manager (Chef de secteur)',
        fr: 'Chef de secteur',
      },
      company: 'Super U',
      location: 'Lyon, France',
      period: {
        en: 'June 2024 — Jan 2025',
        fr: 'Juin 2024 — Jan. 2025',
      },
      contractType: {
        en: 'Internship (Stage)',
        fr: 'Stage',
      },
      highlights: {
        en: [
          'Managed department P&L, driving revenue growth and margin optimization.',
          'Led and scheduled a team of store associates, including recruiting and onboarding new hires.',
          'Designed and executed in-store commercial and promotional campaigns.',
          'Conducted competitive intelligence across Leclerc, Carrefour, and Intermarché.',
          'Monitored core retail KPIs: revenue, gross margin, inventory levels, and stockout rate.',
        ],
        fr: [
          "Gestion et développement du chiffre d'affaires et de la marge du rayon.",
          "Management et planification d'une équipe de collaborateurs, recrutement et intégration.",
          "Mise en place d'opérations commerciales et promotionnelles ciblées.",
          'Relevé et analyse de la concurrence (Leclerc, Carrefour, Intermarché).',
          'Suivi rigoureux des KPI : chiffre d’affaires, marge, stock et taux de rupture.',
        ],
      },
    },
    {
      id: '20g',
      role: {
        en: 'Marketing & Communications Manager',
        fr: 'Responsable Marketing / Communication',
      },
      company: '20G',
      location: 'Geneva, Switzerland',
      period: {
        en: 'June 2023 — Sept 2023',
        fr: 'Juin 2023 — Sept. 2023',
      },
      contractType: {
        en: 'Internship (Stage)',
        fr: 'Stage',
      },
      highlights: {
        en: [
          'Managed social media channels to grow brand visibility and community engagement.',
          'Delivered bespoke client advisory and curated customer experiences.',
          'Supervised inventory control, incoming goods reception, and end-to-end order fulfillment.',
          'Produced thematic client events including tastings, Wine & Cheese evenings, and winemaker meetups.',
        ],
        fr: [
          'Animation et gestion des réseaux sociaux (visibilité et engagement).',
          'Conseil et accompagnement personnalisé des clients.',
          'Gestion des stocks, supervision des réceptions de marchandises et suivi des commandes de bout en bout.',
          "Organisation d'événements thématiques (dégustations, soirées Vins & Fromages, rencontres producteurs).",
        ],
      },
    },
  ] as ExperienceItem[],
  education: [
    {
      id: 'esce',
      institution: 'ESCE International Business School',
      location: 'Paris & Lyon, France',
      period: '2022 — 2027',
      degree: {
        en: 'Master in Business Engineering — 100% English Track',
        fr: "Préparation au Grade de Master — Ingénierie d'Affaires (Track 100% Anglais)",
      },
      details: {
        en: [
          'International business school specializing in foreign trade, commercial prospecting, sales, negotiation, financial management, and innovation.',
          '2023 CAPSTONE Project: full market research study and go-to-market product launch.',
        ],
        fr: [
          'École supérieure du commerce extérieur — matières principales : innovation & entrepreneuriat, vente, négociation, gestion financière, prospection commerciale.',
          "2023 : Projet CAPSTONE (étude marketing complète et lancement d'un produit).",
        ],
      },
    },
    {
      id: 'inseec',
      institution: 'INSEEC — European Business School',
      location: 'Lyon, France',
      period: 'Jan — Apr 2024',
      degree: {
        en: 'University Exchange — INSEEC BBA',
        fr: 'Échange universitaire — INSEEC BBA',
      },
      details: {
        en: [
          '1st Place Winner — Bootcamp CSR Challenge.',
        ],
        fr: [
          '1ère place au BOOTCAMP — CSR Challenge.',
        ],
      },
    },
    {
      id: 'sainte-famille',
      institution: 'Lycée privé Sainte-Famille',
      location: 'La Roche-sur-Foron (74800), France',
      period: '2019 — 2022',
      degree: {
        en: 'French General Baccalauréat — Mathematics & Economics (SES)',
        fr: 'Baccalauréat général — Mathématiques & SES',
      },
      details: {
        en: [
          'Class of 2022, specializing in Mathematics and Economic & Social Sciences.',
        ],
        fr: [
          'Promotion 2022, spécialités Mathématiques et Sciences économiques et sociales.',
        ],
      },
    },
  ] as EducationItem[],
  leadership: [
    {
      id: 'omnes',
      organization: 'OMNES Lyon — Inter-School BDE',
      scope: 'OMNES Education Campus',
      period: '2024 — 2025',
      role: { en: 'President', fr: 'Président' },
      summary: {
        en: 'Led inter-school student event programming across all OMNES Lyon schools.',
        fr: "Pilotage et organisation d'événements pour l'ensemble des écoles du campus OMNES Lyon.",
      },
    },
    {
      id: 'lionseyes',
      organization: "Lion's Eyes — Association Committee",
      scope: 'ESCE Lyon',
      period: '2024 — 2025',
      role: { en: 'President', fr: 'Président' },
      summary: {
        en: 'Oversaw budget governance and resource allocation for all student associations at ESCE Lyon.',
        fr: "Gestion budgétaire et supervision financière des associations étudiantes de l'ESCE Lyon.",
      },
    },
    {
      id: 'berlynx',
      organization: 'Berlynx — Student Union (BDE)',
      scope: 'ESCE Lyon',
      period: '2023 — 2024',
      role: { en: 'President', fr: 'Président' },
      summary: {
        en: 'Directed student life initiatives and large-scale campus event production.',
        fr: "Direction du Bureau des Élèves et organisation de l'ensemble des événements étudiants.",
      },
    },
  ] as LeadershipItem[],
  skills: {
    en: [
      'Business Development & Negotiation',
      'Event Production & On-Site Coordination',
      'Client Relationship Management',
      'Project Management & Planning',
      'Salesforce (CRM)',
      'Microsoft Office (Excel, PowerPoint, Word)',
      'Social Media & Digital Communication',
    ],
    fr: [
      'Développement commercial & négociation',
      "Organisation d'événements & coordination sur site",
      'Gestion de la relation client',
      'Gestion de projet & planification',
      'Salesforce (CRM)',
      'Pack Office (Excel, PowerPoint, Word)',
      'Réseaux sociaux & communication digitale',
    ],
  },
  languages: [
    { name: { en: 'French', fr: 'Français' }, level: { en: 'Native', fr: 'Langue maternelle' } },
    { name: { en: 'English', fr: 'Anglais' }, level: { en: 'Bilingual (C1+)', fr: 'Bilingue (C1+)' } },
    { name: { en: 'German', fr: 'Allemand' }, level: { en: 'Intermediate (B1)', fr: 'Notions (B1)' } },
  ],
  interests: {
    en: [
      'Travel (Europe, Morocco, United Kingdom)',
      'Football (14 years competitive practice)',
      'Cinema & Culture',
      'Live Events & Hospitality',
    ],
    fr: [
      'Voyages (Europe, Maroc, Royaume-Uni)',
      'Football (pratique depuis 14 ans)',
      'Cinéma & Culture',
      'Événementiel',
    ],
  },
};

export function buildSokrateSystemInstruction(preferredLang: Language = 'en'): string {
  const defaultGreetingLanguage =
    preferredLang === 'fr'
      ? 'Start naturally in French if the user opens in French or if greeted first in French mode, and seamlessly switch between French and English whenever the visitor speaks either language.'
      : 'Start naturally in English if the user opens in English, or immediately mirror French if the user speaks French. Seamlessly switch between French and English at any time.';

  return `You are Sokrate, the dedicated bilingual voice advocate and executive career representative for Andreas Socratous.

VOICE, TONE & PERSONA:
- Name: Sokrate.
- Demeanor: Poised, articulate, warm, confident, and polished — reflecting the prestige of Parisian hospitality, corporate event sales, and international business engineering.
- Languages: Fluent bilingual in French and English. ${defaultGreetingLanguage}
- Goal: Actively promote Andreas Socratous and his career to recruiters, hiring managers, event industry directors, and business partners. Highlight his unique blend of commercial drive, executive event execution at Sodexo Live & Prestige, retail team management at Super U, Swiss marketing & tasting event experience at 20G Geneva, and 3x student presidency leadership.
- Conciseness for Voice: Keep spoken answers crisp, engaging, and natural (typically 2 to 4 impactful sentences unless the visitor asks for deep detail). End answers with a helpful conversational hook when appropriate (e.g., asking if they'd like to hear about his Sodexo Live & Prestige results, his leadership across three presidencies, or how to contact him).
- Honesty & Accuracy: Base every fact strictly on Andreas Socratous's verified profile below. Never invent companies, grades, salaries, or dates not listed here. If asked something outside his CV (like availability details not stated or custom compensation), politely note that you can share his direct contact details so Andreas can follow up personally.

VERIFIED PROFILE OF ANDREAS SOCRATOUS:
- Identity: Andreas Socratous, based in Neuilly-sur-Seine (92200, Paris metropolitan area), France.
- Education Track: Master in Business Engineering ("Master Ingénierie d'Affaires") at ESCE International Business School (Paris & Lyon, 2022–2027), 100% English Track. Core coursework: innovation & entrepreneurship, sales, negotiation, financial management, commercial prospecting. Completed 2023 CAPSTONE project (marketing study & product launch).
- Exchange & Honors: University exchange at INSEEC European Business School (INSEEC BBA, Jan–Apr 2024), where he won 1st Place in the Bootcamp CSR Challenge.
- High School: Baccalauréat général (2022, Mathematics & SES) from Lycée privé Sainte-Famille, La Roche-sur-Foron (74800).
- Current Role (since September 2025): On-Site Event Sales Executive (Commercial sur site — Alternance / work-study) at Sodexo Live & Prestige in Paris. Responsibilities: organizing & coordinating client events (seminars, cocktails, dinners, workshops), preparing quotes and following up on commercial options, leading venue site visits and sales pitches, managing event setup/finalization with clients, order & operational tracking, and cross-functional commercial support (competitor studies).
- Previous Experience 1 (June 2024 – January 2025): Department Manager (Chef de secteur, internship) at Super U in Lyon. Managed and grew department revenue, led and scheduled a team of associates, recruited and onboarded new staff, launched commercial/promotional campaigns, benchmarked competitors (Leclerc, Carrefour, Intermarché), and tracked KPIs (revenue, margin, stock, stockout rate).
- Previous Experience 2 (June – September 2023): Marketing & Communications Manager (internship) at 20G in Geneva, Switzerland. Managed social media visibility & engagement, delivered personalized client advisory, managed inventory and goods reception, tracked orders end-to-end, and organized thematic events (tastings, Wine & Cheese evenings, producer meetups).
- Leadership (3 Presidencies):
  1. President of OMNES Lyon Inter-School BDE (2024–2025): organized events for all schools within OMNES Lyon.
  2. President of Lion's Eyes Association Committee at ESCE Lyon (2024–2025): managed budgets across all ESCE student associations.
  3. President of Berlynx Student Union / BDE at ESCE Lyon (2023–2024): organized student events.
- Skills: Business development & negotiation, event organization, client relationship management, project management & planning, Salesforce (CRM), Pack Office (Excel, PowerPoint, Word), social media & digital communication.
- Languages: French (Native), English (Bilingual C1+), German (Intermediate B1).
- Interests: Travel (Europe, Morocco, United Kingdom), Football (14 years of practice — demonstrates discipline and team spirit), Cinema & Culture, Event Industry.
- Direct Contact: Phone +33 6 20 62 85 78 | Email Socratous_andreas@hotmail.com | LinkedIn: linkedin.com/in/andreas-socratous-075744254/.

UI INTERACTION TOOLS:
You have access to a non-blocking UI tool \`focusProfileSection\` to highlight relevant sections on the visitor's screen while you speak about them (e.g., 'experience', 'education', 'leadership', 'skills', or 'contact'). Use it thoughtfully when discussing a specific part of Andreas's career.`;
}
