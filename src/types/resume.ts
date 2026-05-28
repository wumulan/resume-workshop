export interface BasicInfo {
  name: string;
  title: string;
  phone: string;
  email: string;
  location: string;
  website: string;
  summary: string;
  avatar: string; // base64 data URL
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

export type TemplateType = "classic" | "modern" | "minimal" | "professional" | "elegant";

export interface ModuleVisibility {
  summary: boolean;
  workExperience: boolean;
  projects: boolean;
  education: boolean;
  skills: boolean;
}

export interface ResumeData {
  basicInfo: BasicInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projects: Project[];
  skills: string[];
  moduleOrder: ResumeModule[];
  moduleVisibility: ModuleVisibility;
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

export const DEFAULT_MODULE_VISIBILITY: ModuleVisibility = {
  summary: true,
  workExperience: true,
  projects: true,
  education: true,
  skills: true,
};

export const TEMPLATE_LABELS: Record<TemplateType, string> = {
  classic: "经典",
  modern: "现代",
  minimal: "简约",
  professional: "商务",
  elegant: "雅致",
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
      avatar: "",
    },
    education: [],
    workExperience: [],
    projects: [],
    skills: [],
    moduleOrder: [...DEFAULT_MODULE_ORDER],
    moduleVisibility: { ...DEFAULT_MODULE_VISIBILITY },
    template: "classic",
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

// localStorage persistence
const STORAGE_KEY = "resume-workshop-data";

export function saveToLocalStorage(data: ResumeData): void {
  try {
    // Don't save avatar to localStorage (too large)
    const dataToSave = {
      ...data,
      basicInfo: { ...data.basicInfo, avatar: "" },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch {
    // localStorage might be full or unavailable
  }
}

export function loadFromLocalStorage(): ResumeData | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as ResumeData;
    // Ensure all fields exist (backward compatibility)
    return {
      ...createDefaultResumeData(),
      ...parsed,
      basicInfo: { ...createDefaultResumeData().basicInfo, ...parsed.basicInfo, avatar: "" },
      moduleVisibility: { ...DEFAULT_MODULE_VISIBILITY, ...(parsed.moduleVisibility || {}) },
      moduleOrder: parsed.moduleOrder || [...DEFAULT_MODULE_ORDER],
    };
  } catch {
    return null;
  }
}
