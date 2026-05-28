export interface BasicInfo {
  name: string;
  title: string;
  phone: string;
  email: string;
  location: string;
  website: string;
  summary: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  highlights: string[];
}

export type ResumeModule = "summary" | "workExperience" | "projects" | "education" | "skills";

export type TemplateType = "classic" | "modern" | "minimal";

export interface ResumeData {
  basicInfo: BasicInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projects: Project[];
  skills: string[];
  moduleOrder: ResumeModule[];
  template: TemplateType;
}

export type ResumeSection = "basicInfo" | "education" | "workExperience" | "projects" | "skills";

export const DEFAULT_MODULE_ORDER: ResumeModule[] = [
  "summary",
  "workExperience",
  "projects",
  "education",
  "skills",
];

export const TEMPLATE_LABELS: Record<TemplateType, string> = {
  classic: "经典",
  modern: "现代",
  minimal: "简约",
};

export function createDefaultResumeData(): ResumeData {
  return {
    basicInfo: {
      name: "",
      title: "",
      phone: "",
      email: "",
      location: "",
      website: "",
      summary: "",
    },
    education: [],
    workExperience: [],
    projects: [],
    skills: [],
    moduleOrder: [...DEFAULT_MODULE_ORDER],
    template: "classic",
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
