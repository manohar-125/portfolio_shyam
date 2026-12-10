export type ThemeMode = "dark" | "light";
export type ViewFilter = "all" | "ai-data" | "fullstack";

export type SandboxType =
  | "rag-router"
  | "rbac-api"
  | "expense-tracker"
  | "graph-coloring"
  | "workflow-stepper";

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ArchitectureNode {
  layer: string;
  title: string;
  detail: string;
  tech: string;
  accent?: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  domain: "ai-data" | "fullstack";
  period: string;
  metrics?: string;
  description: string;
  stack: string[];
  links: ProjectLink[];
  liveUrl?: string;
  highlights?: string[];
  architecture?: ArchitectureNode[];
  sandbox?: {
    type: SandboxType;
    title: string;
    subtitle: string;
  };
}

export interface ExperienceItem {
  title: string;
  company: string;
  period: string;
  description: string;
  highlights?: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location?: string;
  score?: string;
  period: string;
  description: string;
}

export interface SkillCategory {
  id: string;
  label: string;
  skills: string[];
}

export interface KpiItem {
  value: string;
  label: string;
}

export interface PortfolioData {
  name: string;
  monogram?: string;
  role: string;
  headline?: string;
  status?: string;
  openTo?: string;
  profileImage: string;
  heroGreeting?: string;
  intro: string;
  about: string;
  kpis?: KpiItem[];
  skills: string[];
  skillCategories?: SkillCategory[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements?: string[];
  resume: {
    file: string;
    label: string;
    description: string;
  };
  socials?: {
    email?: string;
    github?: string;
    linkedin?: string;
    leetcode?: string;
    portfolio?: string;
  };
  contact: {
    email: string;
    phone?: string;
    location: string;
    linkedin?: string;
    github?: string;
    leetcode?: string;
  };
}
