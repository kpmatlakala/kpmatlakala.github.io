import { DEFAULT_HEADER_TEMPLATE, type HeaderTemplateId } from "@/lib/header-templates";

// lib/constants.ts - Central data store
export const PORTFOLIO_DATA = {
  profile: {
    name: "Kabelo P. Matlakala",
    title: "Technical Project Coordinator & Full-Stack Developer",
    shortBio: "Digital Designer & Developer",
    bio: "I'm a Software Engineer and Agile practitioner with experience bridging process and code. I facilitate Scrum workflows, coordinate technical projects from backlog to deployment, and build production-ready solutions with React, Node.js, and Python. My background in Mathematical Sciences informs my approach to data-driven decisions and systems thinking. I'm passionate about clean architecture, empathetic leadership, and tools that empower teams. Outside of work, I explore embedded systems (ESP32/AWS), contribute to open source, and mentor emerging developers in Limpopo.",
    profileImage: "/uploads/profile1.png",
    bannerImage: "/uploads/banner1-enh.png",
    email: "matlakalakabelo1@gmail.com",
    phone: "+27 (72) 713 8367",
    location: "Polokwane, South Africa",
    stats: [
      { label: "Projects", value: "10+" },
      { label: "Years", value: "2+" },
      { label: "Clients", value: "5+" },
    ],
    socialLinks: [
      {
        platform: "github",
        url: "https://github.com/kpmatlakala",
        label: "GitHub",
      },
      {
        platform: "linkedin",
        url: "https://linkedin.com",
        label: "LinkedIn",
      },
      // Uncomment and add more platforms as needed
      // { platform: "twitter", url: "https://twitter.com", label: "Twitter" },
      // { platform: "email", url: "mailto:matlakalakabelo1@gmail.com", label: "Email" }
    ],
  },

  skills: [
    {
      category: "Design",
      skills: [
        {
          name: "UI/UX Design",
          level: 90,
          tools: [
            "Figma",
            "Canva",
            "MS-PowerPoint",
            // "CorelDRAW",
            // "Photoshop",
            "Blender",
            "Unity",
          ],
        },
      ],
    },
    {
      category: "Frontend Development",
      skills: [
        {
          name: "Web Frontend",
          level: 95,
          tools: [
            "React",
            "Next.js",
            "Tailwind CSS",
            "Framer Motion",
            "React Native",
            "Unity",
          ],
        },
        {
          name: "Desktop Frontend",
          level: 85,
          tools: ["Windows Forms (C#/.NET)", "Electron", "Unity"],
        },
      ],
    },
    {
      category: "Mobile Development",
      skills: [
        {
          name: "Mobile Development",
          level: 85,
          tools: [
            "Android Studio (Kotlin, Jetpack Compose)",
            "React Native",
            "Unity",
          ],
        },
      ],
    },
    {
      category: "Backend Development",
      skills: [
        {
          name: "Backend",
          level: 85,
          tools: [
            "Node.js",
            "Express.js",
            "MongoDB",
            "Firebase",
            "MySQL",
            "PostgreSQL",
            "PHP",
            "Python",
            "SQL",
            "SQL Server",
            // "SSMS",
          ],
        },
      ],
    },
    {
      category: "Project Management",
      skills: [
        {
          name: "Project Management",
          level: 88,
          tools: [
            "Miro",
            "Trello",
            "Notion",
            "Slack",
            "Agile",
            "Scrum",
            "GitHub Copilot",
          ],
        },
      ],
    },
    {
      category: "DevOps & Tools",
      skills: [
        {
          name: "DevOps & Tools",
          level: 80,
          tools: [
            "Git",
            "GitHub",
            "Docker",
            "GitHub Actions",
            "Vercel",
            "Netlify",
            "Render",
          ],
        },
      ],
    },
  ],

  education: [
    {
      id: 1,
      degree: "BSc in Mathematical Science",
      institution: "University of Limpopo",
      duration: "2016 – 2024",
      location: "Polokwane, South Africa",
      description: `Focused on Computer Science and Applied Mathematics. Gained strong foundations in algorithms, programming (C++, Java, Python), and full-stack web technologies.`,
    },
    {
      id: 2,
      course: "Software Development Learnership (Full-Stack)",
      institution: "mLab CodeTribe Academy",
      duration: "March 2024 – March 2025",
      location: "Polokwane, South Africa",
      description: `Built web and mobile apps using React, Node.js, and Express. Practiced Agile, REST API design, and version control with Git.`,
    },
    {
      id: 3,
      course: "AI for Software Engineering (Python)",
      institution: "Power Learn Project (PLP) Academy",
      duration: "-- July 2025",
      location: "Remote",
      description: `Covered Python, web tech, and databases before specializing in AI for Software Engineering. Built ML apps with scikit-learn, pandas, and Streamlit.`,
    },
  ],

  projects: [
    {
      id: 1,
      title: "Clock App",
      category: "Web Development",
      description:
        "Real-time clock app with geolocation, WebGL animation, and programming quotes. Includes fullscreen and embedded modes.",
      image:
        "https://images.unsplash.com/photo-1501139083538-0139583c060f?q=80&w=1740",
      year: "2024",
      tech: ["HTML", "CSS", "JavaScript", "WebGL", "React"],
      status: "Live",
      liveUrl: "/projects/clock-app",
      githubUrl: "https://github.com/DeLightPlus/clock-app",
      featured: true,
    },
    {
      id: 2,
      title: "Weather App",
      category: "Web Development",
      description:
        "A weather app using the OpenWeatherMap API with location-based forecasts and clean responsive UI.",
      image:
        "https://images.unsplash.com/photo-1630260667842-830a17d12ec9?q=80",
      year: "2024",
      tech: ["React", "CSS", "OpenWeatherMap API"],
      status: "Live",
      liveUrl: "https://auroracast-weather.netlify.app/",
      githubUrl: "https://github.com/kpmatlakala/AuroraCast",
      featured: true,
    },
    {
      id: 3,
      title: "Frontend Mentor Challenges",
      category: "UI/UX Design",
      description:
        "A collection of frontend mini-projects with responsive layouts, CSS animations, and clean UI design.",
      image: "https://th.bing.com/th/id/OIP.IbDTC4_LJDzbVrj-stJIoQHaEK",
      year: "2025",
      tech: ["HTML", "CSS", "Javascript"],
      status: "Live",
      liveUrl: "https://kpm-frontendmentor.vercel.app/",
      githubUrl: "https://github.com/kpmatlakala/Frontend-Mentor",
      featured: true,
    },
    {
      id: 4,
      title: "Solar System Simulation",
      category: "Creative Coding",
      description:
        "A 3D interactive solar system built with React and Three.js. Includes orbit controls, animations, and planet info cards. Supports embedded and fullscreen modes.",
      image:
        "https://plus.unsplash.com/premium_photo-1717620945061-fdb31301a205?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8c29sYXIlMjBzeXN0ZW18ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=500https://images.unsplash.com/photo-1589691202964-2034707c216d", // optional, fallback only
      year: "2025",
      tech: ["React", "Three.js", "WebGL", "CSS"],
      status: "Live",
      liveUrl: "https://solar-system-sim.onrender.com/#/embed",
      githubUrl: "https://github.com/DeLightPlus/solar-system",
      featured: false,
    },
    {
      id: 5,
      title: "Todo List App",
      category: "Productivity",
      description:
        "Task management app with local SQLite3 storage. Features filtering, editing, and persistent task tracking.",
      image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b",
      year: "2024",
      tech: ["React", "SQLite3", "CSS"],
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/todo-app",
      featured: false,
    },
    {
      id: 6,
      title: "Shopping List App",
      category: "Productivity",
      description:
        "Manage shopping items with Redux Toolkit and localStorage. Features add/edit/delete with persistent state.",
      image:
        "https://img.freepik.com/premium-photo/buy-vegetable-online-concept_121826-1377.jpg",
      year: "2024",
      tech: ["React", "Redux Toolkit", "CSS"],
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/shopping-list",
      featured: false,
    },
    {
      id: 7,
      title: "Online Recipe App",
      category: "Web Development",
      description:
        "Recipe management tool using JSON Server. Supports CRUD operations and client-side persistence.",
      image:
        "https://img.freepik.com/premium-psd/close-up-person-preparing-family-recipes_23-2149292561.jpg",
      year: "2024",
      tech: ["React", "CSS", "JSON Server"],
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/online-recipes",
      featured: false,
    },
    {
      id: 8,
      title: "Restaurant Reservation App",
      category: "Full-Stack Development",
      description:
        "MERN stack app for managing table reservations and orders. Includes Firebase for backend and Redux for state.",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
      year: "2024",
      tech: ["React", "Redux", "Node.js", "Firebase"],
      status: "In Progress",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/restaurant-reservation",
      featured: true,
    },
    {
      id: 9,
      title: "Hotel Booking App",
      category: "Full-Stack Development",
      description:
        "Hotel booking system using React, Firebase, and Node.js. Supports user auth and room reservation.",
      image: "/assets/hotelapp_x_shots_so.png",
      year: "2024",
      tech: ["React", "Firebase", "Redux", "Node.js"],
      status: "Beta",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/hotel-booking",
      featured: false,
    },
    {
      id: 10,
      title: "Travel Planner App",
      category: "Full-Stack Development",
      description:
        "Group project app for planning trips, managing itineraries and syncing travel tasks using Firebase backend.",
      image:
        "https://img.freepik.com/free-vector/real-time-weather-forecast-app_1051-392.jpg",
      year: "2024",
      tech: ["React", "Redux", "Node.js", "Firebase"],
      status: "Completed",
      liveUrl: null,
      githubUrl: "https://github.com/DeLightPlus/travel-planner",
      featured: false,
    },

    // {
    //   id: 10,
    //   title: "Web Portfolio Challenge",
    //   category: "Web Design",
    //   description:
    //     "Responsive personal portfolio site with interactive layout, animations, and modern navigation.",
    //   image: "/portfolio-challenge/screenshot/ui-challenge_shots.png",
    //   year: "2025",
    //   tech: ["HTML", "CSS", "JavaScript"],
    //   status: "Live",
    //   liveUrl:
    //     "https://delightplus-portfolio.vercel.app/portfolio-challenge/index.html",
    //   githubUrl: "https://github.com/DeLightPlus/portfolio-challenge",
    //   featured: true,
    // },
    // {
    //   id: 11,
    //   title: "Mini Games Collection",
    //   category: "Game Development",
    //   description:
    //     "Browser game collection including Tetris, Snake, and memory match — all built with vanilla JS.",
    //   image: "/mini-games/banner.jpg",
    //   year: "2025",
    //   tech: ["HTML", "CSS", "JavaScript"],
    //   status: "Live",
    //   liveUrl: "https://delightplus-portfolio.vercel.app/mini-games/index.html",
    //   githubUrl: "https://github.com/DeLightPlus/mini-games",
    //   featured: false,
    // },
  ],

  experience: [
    {
      id: 1,
      company: "The Data Science Academy",
      location: "Polokwane, South Africa",
      position: "Project Coordinator | Scrum Master",
      duration: "October 2025 – Current",
      type: "Internship or Contract",
      description:
        "Coordinate Agile delivery of 4IR digital skills initiatives aligned with MICT SETA and QCTO standards. Facilitate sprint rituals, manage stakeholder communication, and ensure technical outputs meet compliance and impact goals.",
      achievements: [
        "Facilitated sprint planning and retrospectives for cross-functional teams delivering learner management tools and training dashboards",
        "Managed Jira backlogs and tracked velocity across 3+ concurrent capacity-building projects",
        "Translated MICT SETA/QCTO requirements into actionable user stories and acceptance criteria",
        "Mentored junior developers on Git workflows, code reviews, and Agile documentation practices",
      ],
    },
    {
      id: 2,
      company: "mLab CodeTribe Academy",
      location: "Polokwane, South Africa",
      position: "Software Developer Trainee",
      duration: "March 2024 – March 2025",
      type: "Full-time Training / Learnership",
      description:
        "Participated in an intensive full-stack development program covering modern web technologies, database systems, and mobile development using Agile workflows.",
      achievements: [
        "Built multiple web and mobile apps using React, React Native, Node.js, and Firebase",
        "Collaborated on group projects and contributed to Git-based workflows",
        "Designed and implemented REST APIs and real-time features",
      ],
    },
    {
      id: 3,
      company: "Power Learn Project (PLP) Academy",
      location: "Remote",
      position: "AI Engineering Intern",
      duration: "July 2025",
      type: "Internship",
      description:
        "Specialized in AI development and machine learning applications using Python and open-source tools. Worked on a range of real-world datasets and built AI-powered web applications.",
      achievements: [
        "Developed ML projects including Iris Classification, MNIST Digit Recognition, NER, and Sentiment Analysis",
        "Created the 'AI Toolkit Mastery' and 'ML Sandbox' web apps using Streamlit",
        "Implemented EDA, time series forecasting, and regression modeling",
      ],
    },
    {
      id: 4,
      company: "Eskom Expo for Young Scientists",
      location: "Polokwane, South Africa",
      position: "Volunteer Mentor",
      duration: "2019 - Current",
      type: "Volunteer",
      description:
        "Guided high school students in preparing science and technology projects for competition. Supported research, presentation skills, and scientific method understanding.",
      achievements: [
        "Mentored 3+ student groups through research and prototyping",
        "Helped teams reach regional competition levels",
        "Encouraged interest in STEM among youth",
      ],
    },
    {
      id: 5,
      company: "Frontend Mentor (Freelance)",
      location: "Remote",
      position: "Frontend Developer",
      duration: "May 2025 – Present",
      type: "Freelance",
      description:
        "Built pixel-perfect frontend solutions based on real-world design briefs from Frontend Mentor. Focused on responsive layouts, accessibility, and semantic HTML.",
      achievements: [
        "Completed 10+ frontend challenges (Newbie to Advanced)",
        "Utilized HTML5, CSS3, and JavaScript with clean and reusable code",
        "Improved speed and performance across multiple deployed UIs",
        "Applied mobile-first and accessibility-first design principles",
      ],
    },
  ],

  testimonials: [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "Product Manager at TechCorp",
      image:
        "https://images.unsplash.com/photo-1494790108755-2616c99fd84c?w=60&h=60&fit=crop&crop=face",
      quote:
        "Exceptional work and attention to detail. The designs exceeded our expectations and user engagement increased significantly.",
    },
    {
      id: 2,
      name: "Michael Chen",
      role: "CEO at StartupXYZ",
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face",
      quote:
        "Professional, creative, and always delivered on time. I highly recommend working with this talented designer.",
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      role: "Marketing Director",
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face",
      quote:
        "The brand identity work was outstanding. It perfectly captured our company's vision and values.",
    },
  ],

  services: [
    {
      id: 1,
      title: "Web Design & Development",
      description:
        "Custom websites built with modern technologies and best practices for optimal performance and user experience.",
      features: [
        "Responsive Design",
        "Performance Optimization",
        "SEO Friendly",
        "CMS Integration",
      ],
    },
    {
      id: 2,
      title: "UI/UX Design",
      description:
        "User-centered design solutions that drive engagement and conversions through research-backed design decisions.",
      features: [
        "User Research",
        "Wireframing & Prototyping",
        "Usability Testing",
        "Design Systems",
      ],
    },
    {
      id: 3,
      title: "Brand Identity",
      description:
        "Complete brand identity packages that make your business stand out with memorable visual communication.",
      features: [
        "Logo Design",
        "Brand Guidelines",
        "Marketing Materials",
        "Brand Strategy",
      ],
    },
  ],
  settings: {
    headerTemplate: DEFAULT_HEADER_TEMPLATE as HeaderTemplateId,
    sectionOrder: [
      "hero",
      "about",
      "skills",
      "education",
      "projects",
      "services",
      "experience",
      "contact",
      "footer",
    ],
    hiddenSections: [] as string[],
    customSections: [] as Array<{ id: string; title: string; body: string }>,
    projectLocations: {
      main: false,
      blogs: true,
    },
    siteCopy: {
      effects: {
        heroAboutParallax: true,
        ignoreReducedMotion: true,
      },
      header: {
        logoText: "KPM",
        resumeHref: "/KP-Matlakala-Resume.pdf",
        termsHref: "#",
        feedbackHref: "#",
        navItems: [
          { label: "About", href: "#about", visible: true },
          { label: "Services", href: "#services", visible: true },
          { label: "Experience", href: "#experience", visible: true },
          {
            label: "Work & Writing",
            href: "work-and-writing",
            visible: true,
          },
          { label: "Contact", href: "#contact", visible: true },
        ],
        menuHeading: "Quick Access",
        themeLabel: "Theme",
        threeDLabel: "3D",
        settingsLabel: "Settings",
        resumeLabel: "Download Resume",
        termsLabel: "Terms & Conditions",
        feedbackLabel: "Feedback",
      },
      hero: {
        greeting: "Hello",
        namePrefix: "I'm",
        studyPeriod: "2016 → 2024",
        availabilityBadge: "Available",
        availabilityBadgeVisible: true,
        availabilityText: "Open for freelance & remote/onsite work",
        availabilityTextVisible: true,
        downloadCvLabel: "Download CV",
        downloadCvVisible: true,
        viewMyWorkLabel: "View My Work",
        viewMyWorkVisible: true,
      },
      about: {
        heading: "About Me",
        skillsHeading: "Skills & Expertise",
        educationHeading: "Education & Training",
      },
      experience: {
        heading: "Professional Journey",
        introduction: "A timeline of growth, learning, and creative evolution",
      },
      projects: {
        heading: "Featured Projects",
        introduction:
          "A selection of my recent work showcasing different skills and approaches to solving complex design challenges.",
        showMoreLabel: "-- Show More --",
        showLessLabel: "-- Show Less --",
      },
      services: {
        heading: "What I Offer",
        introduction:
          "Comprehensive design and development services to bring your vision to life",
      },
      contact: {
        heading: "Ready to Start Your Project?",
        body: "Let's collaborate to transform your ideas into stunning digital experiences that engage users and drive results.",
        primaryLabel: "Get In Touch",
        secondaryLabel: "View Work & Writing",
      },
      footer: {
        heading: "Let's Work Together",
        body: "Ready to bring your vision to life? I'm always excited to work on new projects and collaborate with passionate teams.",
        copyrightSuffix: "All rights reserved.",
      },
      workAndWriting: {
        eyebrow: "Work & Writing",
        metaDescription: "Projects and writing by Kabelo P. Matlakala.",
        heading: "Projects and ideas, in one place.",
        introduction:
          "Explore selected builds and read technical notes, project lessons, and reflections as articles are published.",
        projectsNavLabel: "Projects",
        articlesNavLabel: "Articles",
        portfolioNavLabel: "Portfolio",
        projectsHeading: "Projects",
        articlesHeading: "Articles",
        emptyArticlesHeading: "Writing is coming soon",
        emptyArticlesBody:
          "Technical articles and project notes will appear here.",
        readArticleLabel: "Read article",
        backToWorkLabel: "← Work & Writing",
      },
    },
  },
};
