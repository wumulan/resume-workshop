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

export interface ResumeData {
  basicInfo: BasicInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projects: Project[];
  skills: string[];
}

export type ResumeSection = "basicInfo" | "education" | "workExperience" | "projects" | "skills";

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
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
