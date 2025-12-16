export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency: string;
}

export interface Project {
  id: string;
  name: string;
  technologies: string;
  link: string;
  description: string;
}

export interface ResumeData {
  themeColor: string;
  sectionOrder: SectionType[];
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    github: string;
    twitter: string;
  };
  summary: string;
  experience: Experience[];
  projects: Project[];
  education: Education[];
  skills: string[];
  languages: Language[];
}

export type SectionType = 'personal' | 'summary' | 'experience' | 'projects' | 'education' | 'skills' | 'languages';

export const INITIAL_RESUME_DATA: ResumeData = {
  themeColor: "#2563eb", // Default blue-600
  sectionOrder: ['experience', 'projects', 'education', 'skills', 'languages'],
  personalInfo: {
    fullName: "john abc",
    email: "john abc@example.com",
    phone: "(555) 123-4567",
    location: "San Francisco, CA",
    website: "johnabc.dev",
    linkedin: "linkedin.com/in/johnabc",
    github: "github.com/johnabc",
    twitter: "twitter.com/johnabc"
  },
  summary: "Results-driven Software Engineer with 5+ years of experience in full-stack development. Proven track record of delivering scalable web applications and optimizing system performance. Skilled in React, Node.js, and cloud architecture.",
  experience: [
    {
      id: '1',
      company: "Tech Solutions Inc.",
      position: "Senior Frontend Engineer",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description: "• Led a team of 5 developers to rebuild the core customer dashboard using React and TypeScript.\n• Improved application load time by 40% through code splitting and lazy loading strategies.\n• Collaborated with UX designers to implement a new design system, ensuring consistency across all products."
    },
    {
      id: '2',
      company: "WebCorp Startups",
      position: "Full Stack Developer",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description: "• Developed and maintained multiple client e-commerce sites using Next.js and Shopify API.\n• Implemented secure payment gateways processing over $1M in monthly transactions.\n• Automated deployment pipelines using GitHub Actions, reducing release time by 50%."
    }
  ],
  projects: [
    {
      id: '1',
      name: "E-Commerce Analytics Dashboard",
      technologies: "React, D3.js, Firebase",
      link: "github.com/alextaylor/analytics",
      description: "Built a real-time analytics dashboard for tracking sales metrics. Implemented complex data visualizations using D3.js and reduced data fetching latency by implementing a caching layer."
    }
  ],
  education: [
    {
      id: '1',
      institution: "University of Technology",
      degree: "B.S. Computer Science",
      startDate: "2014-09",
      endDate: "2018-05",
      current: false,
      description: "Graduated with Honors. Capstone project focused on machine learning for image recognition."
    }
  ],
  skills: [
    "JavaScript (ES6+)", "TypeScript", "React", "Node.js", "Tailwind CSS", "PostgreSQL", "AWS", "Git", "Agile Methodologies"
  ],
  languages: [
    { id: '1', name: "English", proficiency: "Native or Bilingual" },
    { id: '2', name: "Spanish", proficiency: "Professional Working" }
  ]
};