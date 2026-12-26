/* ─────────────────────────────────────────────────────────────────
   SURIYA'S DIGITAL HOME — Verified Portfolio Data
   Single source of truth for both 3D Digital Home and modals.
   Keep only verified facts, links, and local assets here.
───────────────────────────────────────────────────────────────── */

export const PERSONAL = {
  name: "Suriya C.",
  shortName: "SURIYA C.",
  logoText: "SURIYA.DEV",
  role: "Full Stack Developer",
  heroQuote: "Building Digital Experiences Through Code.",
  tagline: "Full Stack Developer specializing in Python, Django, React, and practical AI integration.",
  intro:
    "I'm Suriya C., a Computer Science & Engineering graduate (Class of 2026) focused on building clean, scalable full-stack web applications with Python, Django, React, and modern AI integration. Having completed my Full Stack Developer Internship at Pydun Technology Pvt. Ltd., I enjoy turning complex ideas into fast, thoughtful digital products.",
  careerGoals: [
    "Build reliable, well-architected web applications with Python, Django, and React.",
    "Integrate practical AI / ML workflows that solve genuine user problems.",
    "Grow as a Full Stack Software Engineer in a collaborative engineering team.",
  ],
  education: {
    degree: "B.E. — Computer Science and Engineering",
    institution: "Chendhuran College of Engineering and Technology",
    year: "2026 Graduate",
    hsc: {
      degree: "HSC — 12th Grade",
      institution: "Government Higher Secondary School",
      year: "2022",
    },
  },
  email: "mrsuriyan200549@gmail.com",
  emailHref: "mailto:mrsuriyan200549@gmail.com",
  gmailCompose:
    "https://mail.google.com/mail/u/0/#inbox?compose=DmwnWrRrlzpFgCmBnFkjDZnTrNBlrgmVfFFwhBNgvQhvSQMTqWDtVmZWfkLBKnqkHZrTkkCBdtQq",
  phone: "+91 7904998763",
  whatsappHref: "https://wa.me/917904998763",
  linkedin: "https://linkedin.com/in/suriya-c-64218930b",
  github: "https://github.com/mrsuryan",
  location: "Madurai, Tamil Nadu, India",
  portrait: "/suriya_img.webp",
  resumePath: "/Suriya_Resume.pdf",
  formEndpoint: "https://formspree.io/f/mgonjndk",
};

/**
 * Verified skills grouped by discipline.
 * Intentionally NO invented percentages or arbitrary ratings.
 */
export const SKILL_GROUPS = [
  {
    id: "frontend",
    label: "Frontend",
    accent: "#38bdf8",
    skills: [
      {
        name: "HTML",
        description: "Semantic markup, accessible document structure, forms, and SEO-friendly page layouts.",
      },
      {
        name: "CSS",
        description: "Responsive layouts using Flexbox, Grid, fluid typography, animations, and dark/light themes.",
      },
      {
        name: "JavaScript",
        description: "ES6+ syntax, DOM manipulation, async API integration, and modular frontend architecture.",
      },
      {
        name: "React",
        description: "Component-based UI development, hooks, state management, and Vite-powered single-page apps.",
      },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    accent: "#34d399",
    skills: [
      {
        name: "Python",
        description: "Core backend programming, scripting, data processing, and clean object-oriented design.",
      },
      {
        name: "Django",
        description: "MVC/MVT web architecture, authentication, ORM modeling, admin dashboards, and REST APIs.",
      },
    ],
  },
  {
    id: "database",
    label: "Database",
    accent: "#fbbf24",
    skills: [
      {
        name: "MySQL",
        description: "Relational schema design, CRUD queries, indexing basics, and Django ORM integration.",
      },
      {
        name: "SQLite",
        description: "Lightweight local database for rapid prototyping, development workflows, and small apps.",
      },
      {
        name: "PostgreSQL",
        description: "Structured relational data modeling and production-ready SQL database workflows.",
      },
    ],
  },
  {
    id: "aiml",
    label: "AI / ML",
    accent: "#c084fc",
    skills: [
      {
        name: "Scikit-learn",
        description: "TF-IDF vectorization, cosine similarity, and content-based recommendation pipelines.",
      },
      {
        name: "Pandas",
        description: "Data cleaning, transformation, filtering, and feature preparation for ML workflows.",
      },
      {
        name: "NumPy",
        description: "Numerical computing, array operations, and similarity scoring under the hood.",
      },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    accent: "#fb923c",
    skills: [
      {
        name: "Git",
        description: "Version control, branching, committing cleanly, and collaborative repository workflows.",
      },
      {
        name: "GitHub",
        description: "Remote code hosting, project documentation, portfolio repositories, and deployment triggers.",
      },
      {
        name: "VS Code",
        description: "Primary code editor for Python, Django, React, debugging, and integrated Git workflows.",
      },
    ],
  },
];

/**
 * Verified portfolio projects only — no invented links or screenshots.
 * Note: To add Surya Embroidery later, place its screenshot inside public/projects/
 * and append a verified entry here.
 */
export const PROJECTS = [
  {
    id: "cinematch",
    number: "01",
    icon: "🎬",
    title: "CineMatch — AI Movie Recommendation System",
    shortTitle: "CineMatch AI",
    desc: "Content-based AI movie recommendation web app using TF-IDF vectorization and Cosine Similarity, backed by Django and enriched with live movie metadata from OMDb API.",
    detailedDesc: {
      problem:
        "Users spend too long scrolling through massive catalogs trying to discover films that match their taste.",
      solution:
        "Built a Django & Django REST Framework web app applying NLP (TF-IDF) and Cosine Similarity via Scikit-learn, Pandas, and NumPy, paired with OMDb API metadata.",
      tech: "Python, Django, Django REST Framework, Scikit-learn, Pandas, NumPy, OMDb API",
      impact:
        "Delivers fast, personalized movie recommendations with clean search and rich movie detail cards.",
    },
    features: [
      "Personalized movie recommendations powered by TF-IDF vectorization",
      "Cosine similarity scoring computed over movie metadata",
      "Real-time movie details and posters integrated via OMDb API",
      "Structured backend built with Python, Django & Django REST Framework",
      "Data processing pipeline built with Pandas & NumPy",
    ],
    chips: ["Python", "Django", "DRF", "Scikit-learn", "Pandas", "NumPy", "OMDb API"],
    image: "/projects/cinemaflow_premium.webp",
    liveUrl: "https://movie-recommendations-1-90ca.onrender.com/",
    sourceUrl: "https://github.com/mrsuryan/Movie-recommendations",
    accent: "#38bdf8",
  },
  {
    id: "eduhub",
    number: "02",
    icon: "🎓",
    title: "EduHub — Digital Learning Portal",
    shortTitle: "EduHub Portal",
    desc: "A clean, fast digital learning portal organizing courses and study resources for quick navigation across desktop and mobile devices.",
    detailedDesc: {
      problem:
        "Students and learners often struggle with scattered study links and slow, cluttered resource websites.",
      solution:
        "Created a centralized, responsive portal with categorized course discovery, crisp navigation, and optimized asset loading.",
      tech: "JavaScript, Tailwind CSS, Responsive UI, Modern Web Architecture",
      impact:
        "Streamlined access to structured learning resources with a fast, mobile-friendly interface.",
    },
    features: [
      "Fast, clean navigation across categorized learning resources",
      "Fully responsive layout tuned for phones, tablets, and desktops",
      "Optimized asset loading for smooth page transitions",
      "Interactive course and study material showcase",
    ],
    chips: ["JavaScript", "Responsive UI", "Frontend", "Netlify"],
    image: "/projects/eduhub_premium.webp",
    liveUrl: "https://eduhuba.netlify.app/",
    sourceUrl: "https://github.com/mrsuryan/studio",
    accent: "#34d399",
  },
  {
    id: "ecommerce",
    number: "03",
    icon: "🛍️",
    title: "Full-Stack E-Commerce Website",
    shortTitle: "E-Commerce App",
    desc: "A dynamic full-stack e-commerce platform featuring product management, authentication, shopping cart flows, and a Django admin backend.",
    detailedDesc: {
      problem:
        "Small businesses need organized inventory tracking, secure accounts, and a straightforward shopping cart flow.",
      solution:
        "Engineered a modular Python, Django, and MySQL commerce application with authentication, CRUD inventory control, and real-time cart calculations.",
      tech: "Python, Django, MySQL, HTML, CSS, JavaScript",
      impact:
        "Brings inventory management and customer checkout together in one cohesive full-stack workflow.",
    },
    features: [
      "User authentication and profile management",
      "Full CRUD product and inventory dashboard",
      "Dynamic shopping cart with real-time total calculation",
      "Responsive storefront designed for mobile and desktop",
    ],
    chips: ["Python", "Django", "MySQL", "Full Stack"],
    image: "/projects/ecommerce_premium.webp",
    liveUrl: "Coming Soon",
    sourceUrl: "Coming Soon",
    accent: "#fbbf24",
  },
];

export const EXPERIENCE = {
  company: "Pydun Technology Pvt. Ltd.",
  role: "Full Stack Developer Intern (AI Integration)",
  duration: "January 2026 – March 2026",
  location: "Madurai, Tamil Nadu",
  bullets: [
    "Built and maintained full-stack web applications using Python and the Django framework.",
    "Designed and optimized relational MySQL database schemas for performance and reliability.",
    "Crafted responsive frontend interfaces with HTML5, CSS3, and JavaScript.",
    "Integrated third-party APIs and practical AI tools to enhance application workflows.",
  ],
};

export const CERTIFICATES = [
  {
    id: "pydun-fsai",
    title: "Full Stack Web Development with AI",
    issuer: "Pydun Technology Pvt. Ltd.",
    period: "January 2026 – March 2026",
    /**
     * Drop your actual certificate image (e.g. /certificates/pydun-certificate.webp)
     * into public/certificates/ and update this path to display the scan directly.
     */
    assetUrl: null,
    summary:
      "Completed practical training and internship project work covering full-stack web development with Python, Django, MySQL, modern frontend fundamentals, and AI integration.",
  },
  {
    id: "git-github",
    title: "Git & GitHub",
    issuer: "Udemy",
    period: "Verified Coursework",
    assetUrl: null,
    summary: "Version control, branching strategies, pull requests, and collaborative GitHub workflows.",
  },
  {
    id: "web-dev-beginners",
    title: "Web Dev for Beginners",
    issuer: "Simplilearn",
    period: "Verified Coursework",
    assetUrl: null,
    summary: "Core HTML, CSS, responsive design, and client-side web development foundations.",
  },
  {
    id: "intro-python",
    title: "Introduction to Python",
    issuer: "SoloLearn",
    period: "Verified Coursework",
    assetUrl: null,
    summary: "Python fundamentals including data structures, functions, control flow, and OOP concepts.",
  },
];
