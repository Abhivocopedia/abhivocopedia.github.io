export type Brand = "github" | "linkedin" | "instagram" | "whatsapp" | "gmail";

export const profile = {
  name: "Abhinandana Bhatta",
  identity: "Abhivocopedia",
  role: "Cybersecurity Engineering Aspirant",
  secondaryRole: "Computer Science Undergraduate · Full-Stack Developer",
  location: "Davangere, Karnataka, India",
  email: "abhivocopedia@gmail.com",
  phone: "+91 63639 41035",
  photo: "/images/profile/image.jpeg",
  github: "https://github.com/Abhivocopedia",
  linkedin: "https://linkedin.com/in/abhinandana-bhatta",
  instagram: "https://instagram.com/abhivocopedia",
  whatsapp: "https://wa.me/916363941035",
  originLead:
    "I'm Abhi — from Kamalashile, a small village near Kundapura in Udupi district, Karnataka.",
  originStory: [
    "My curiosity about technology gradually grew into a strong interest in cybersecurity and ethical hacking. I'm drawn to understanding how digital systems work, where they can fail, and how they can be made safer.",
    "Alongside security, I've built a hands-on foundation in full-stack development, working with interfaces, APIs, databases and the systems that connect them. I learn best by building, experimenting and solving practical problems.",
    "I'm currently pursuing Computer Science and working towards a career in cybersecurity engineering, bringing the perspective of a software builder to the way I explore and secure systems."
  ],
  about:
    "I build software to solve practical problems, then look closely at how that software behaves under pressure. My work spans full-stack products, security-focused tooling, cloud-backed applications and connected systems. I am currently developing deeper foundations in application security, API security and secure engineering.",
  shortAbout:
    "A CSE undergraduate with a full-stack foundation and a growing focus on application security, secure systems and practical engineering.",
  currentEducation: "B.E. Computer Science & Engineering",
  currentInstitution: "Jain Institute of Technology, Davangere",
  currentSemester: "3rd Semester"
} as const;

export const projects = [
  {
    number: "01",
    title: "TrustRadar",
    projectType: "COLLABORATIVE",
    coverImage: "/images/projects/trustradar-cover.png",
    category: "SECURITY ANALYSIS",
    description:
      "A digital threat-awareness tool that helps inspect suspicious URLs, QR-code payloads and messages. It presents explainable risk indicators so users can understand why content may be unsafe.",
    details:
      "URL and domain checks · phishing indicators · QR decoding · PhishTank integration · optional AI-assisted message review",
    stack: ["React", "Vite", "Node.js", "Express", "ZXing", "PhishTank"],
    liveUrl: "https://trustradar.onrender.com",
    previewAddress: "trustradar.onrender.com"
  },
  {
    number: "02",
    title: "VanishDrop",
    projectType: "INDEPENDENT",
    coverImage: "/images/projects/vanishdrop-cover.png",
    category: "SECURE FILE SHARING",
    description:
      "A temporary file-sharing application designed around controlled access, expiry and download limits rather than permanent public links.",
    details:
      "SHA-256 token-hash storage · private object storage · expiring signed URLs · atomic download-limit enforcement",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "SHA-256"],
    liveUrl: "https://vanish-drop-av.vercel.app/",
    previewAddress: "vanish-drop-av.vercel.app"
  },
  {
    number: "03",
    title: "FEELSAFE",
    projectType: "INDEPENDENT",
    coverImage: "/images/projects/feelsafe-cover.png",
    category: "ANONYMOUS FEEDBACK",
    description:
      "An anonymous feedback and polling platform with configurable sessions, custom question types and protected administration workflows.",
    details:
      "Anonymous response collection · Supabase Row Level Security · protected admin workflows · AI-assisted insight reports · PDF export",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "NVIDIA Nemotron"],
    liveUrl: "https://anonymous-v2-sigma.vercel.app/",
    previewAddress: "anonymous-v2-sigma.vercel.app"
  },
  {
    number: "04",
    title: "Genesis Lab",
    projectType: "INDEPENDENT",
    coverImage: "/images/projects/genesis-lab-cover.png",
    category: "PERSONAL ENGINEERING LAB",
    description:
      "A personal engineering laboratory for documenting experiments, systems, software, electronics and ideas built from scratch.",
    details:
      "React + TypeScript + Vite frontend · Node.js + Express backend · REST endpoints for labs, projects and live platform stats",
    stack: ["React", "TypeScript", "Vite", "Node.js", "Express", "Tailwind CSS"],
    liveUrl: "https://genesis-lab-nu.vercel.app/",
    previewAddress: "genesis-lab-nu.vercel.app"
  },
  {
    number: "05",
    title: "NrityaVidyanilaya",
    projectType: "INDEPENDENT",
    coverImage: "/images/projects/nrityavidyanilaya-cover.png?v=20261206-1",
    category: "ACADEMY MANAGEMENT",
    description:
      "A digital academy portal for a classical dance and cultural institution, connecting students, teachers and administrators across everyday learning and operations.",
    details:
      "Role-based workspaces · batch and student management · daily attendance · timetables · UPI and admin-confirmed cash payments · assessments, polls and notifications",
    stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
    liveUrl: "https://nrityadvg.vercel.app",
    previewAddress: "nrityadvg.vercel.app"
  }
] as const;

export const skillGroups = [
  {
    title: "Programming",
    items: ["Python", "Java", "JavaScript", "TypeScript", "C/C++", "SQL"]
  },
  {
    title: "Web & APIs",
    items: ["React", "Next.js", "Node.js", "Express", "REST APIs"]
  },
  {
    title: "Data & Platforms",
    items: ["PostgreSQL", "Supabase", "MongoDB", "Vercel", "Render", "Docker"]
  },
  {
    title: "Security concepts applied in projects",
    items: [
      "URL & domain analysis",
      "Phishing indicators",
      "QR payload inspection",
      "Authentication & authorisation",
      "Row Level Security",
      "Token hashing",
      "Signed URLs",
      "Atomic database operations"
    ]
  }
] as const;

export const learningFocus = [
  "Application security",
  "API security",
  "Secure coding",
  "Network fundamentals",
  "Linux",
  "Python security automation"
] as const;

export const education = [
  {
    period: "2026 — PRESENT",
    qualification: "B.E. Computer Science & Engineering",
    institution: "Jain Institute of Technology, Davangere",
    detail: "Currently pursuing · 3rd Semester"
  },
  {
    period: "2025 — 2026",
    qualification: "B.E. Electronics & Communication Engineering",
    institution: "Shri Madhwa Vadiraja Institute of Technology and Management, Udupi",
    detail: "Completed Semesters I–II · First-year CGPA: 7.25 / 10"
  },
  {
    period: "2025",
    qualification: "Pre-University Course",
    institution: "Excellent P U College, Sunnari",
    detail: "76%"
  },
  {
    period: "2023",
    qualification: "SSLC",
    institution: "Government High School, Siddapura",
    detail: "91.03%"
  }
] as const;

export const contacts: {
  brand: Brand;
  label: string;
  value: string;
  href: string;
  action: string;
}[] = [
  {
    brand: "gmail",
    label: "Email",
    value: "abhivocopedia@gmail.com",
    href: "mailto:abhivocopedia@gmail.com",
    action: "WRITE"
  },
  {
    brand: "whatsapp",
    label: "WhatsApp",
    value: "+91 63639 41035",
    href: "https://wa.me/916363941035",
    action: "MESSAGE"
  },
  {
    brand: "instagram",
    label: "Instagram",
    value: "@abhivocopedia",
    href: "https://instagram.com/abhivocopedia",
    action: "FOLLOW"
  },
  {
    brand: "linkedin",
    label: "LinkedIn",
    value: "abhinandana-bhatta",
    href: "https://linkedin.com/in/abhinandana-bhatta",
    action: "CONNECT"
  },
  {
    brand: "github",
    label: "GitHub",
    value: "github.com/Abhivocopedia",
    href: "https://github.com/Abhivocopedia",
    action: "EXPLORE"
  }
];
