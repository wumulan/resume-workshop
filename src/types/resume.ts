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

/** Mock data for demo purposes */
export function createMockResumeData(): ResumeData {
  return {
    basicInfo: {
      name: "张明远",
      title: "高级前端工程师",
      phone: "138-0000-8888",
      email: "zhangmingyuan@email.com",
      location: "北京市",
      website: "github.com/zhangmingyuan",
      summary: "拥有5年前端开发经验，精通 React/Vue 技术栈，主导过多个中大型 Web 产品的架构设计与性能优化。擅长组件化开发与前端工程化建设，具备优秀的跨团队协作能力。",
      avatar: "",
    },
    education: [
      {
        id: "edu_mock_1",
        school: "北京大学",
        degree: "硕士",
        major: "计算机科学与技术",
        startDate: "2016.09",
        endDate: "2019.06",
        description: "GPA 3.8/4.0，获国家奖学金，发表 SCI 论文 2 篇",
      },
      {
        id: "edu_mock_2",
        school: "浙江大学",
        degree: "本科",
        major: "软件工程",
        startDate: "2012.09",
        endDate: "2016.06",
        description: "专业排名 Top 5%，获校级优秀毕业生",
      },
    ],
    workExperience: [
      {
        id: "work_mock_1",
        company: "字节跳动",
        position: "高级前端工程师",
        startDate: "2021.03",
        endDate: "至今",
        description: "主导抖音 Web 端核心模块架构设计与开发，支撑亿级日活用户访问，首屏加载速度提升 35%\n推动前端工程化建设，搭建统一组件库覆盖 80% 业务场景，人均开发效率提升 28%\n建立前端监控体系，线上 Crash 率从 0.8% 降低至 0.2%",
      },
      {
        id: "work_mock_2",
        company: "阿里巴巴",
        position: "前端工程师",
        startDate: "2019.07",
        endDate: "2021.02",
        description: "负责淘宝营销活动页面的开发与优化，参与双十一主会场前端方案设计\n实现可视化搭建系统，运营页面产出效率提升 60%，减少研发投入 40%",
      },
    ],
    projects: [
      {
        id: "proj_mock_1",
        name: "抖音 Web 端性能优化",
        role: "核心开发",
        startDate: "2022.01",
        endDate: "2022.06",
        description: "针对抖音 Web 端首屏加载慢、交互卡顿等性能瓶颈进行全面优化",
        highlights: [
          "首屏 LCP 从 3.2s 降至 1.8s，性能评分提升 45%",
          "引入 SSR + 流式渲染方案，TTFB 降低 60%",
          "建设性能监控看板，实现性能指标实时追踪",
        ],
      },
      {
        id: "proj_mock_2",
        name: "企业级组件库建设",
        role: "技术负责人",
        startDate: "2021.06",
        endDate: "2022.12",
        description: "从零搭建企业级前端组件库，覆盖 50+ 通用组件",
        highlights: [
          "组件库覆盖 80% 业务场景，减少重复开发",
          "建立自动化测试体系，测试覆盖率达 92%",
          "配套完善文档站与在线示例，团队采纳率 100%",
        ],
      },
    ],
    skills: ["React", "TypeScript", "Vue.js", "Next.js", "Node.js", "Webpack", "Vite", "Tailwind CSS", "Git", "性能优化"],
    moduleOrder: [...DEFAULT_MODULE_ORDER],
    moduleVisibility: { ...DEFAULT_MODULE_VISIBILITY },
    template: "classic",
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

// ==================== Version Management ====================

export interface ResumeVersion {
  id: string;
  timestamp: number;
  label: string;
  data: ResumeData;
  source: "manual" | "ai" | "auto";
}

export const VERSIONS_STORAGE_KEY = "resume-workshop-versions";
export const VERSION_LIMIT_KEY = "resume-workshop-version-limit";

export function getVersionLimit(): number {
  try {
    const saved = localStorage.getItem(VERSION_LIMIT_KEY);
    if (!saved) return 5;
    const parsed = parseInt(saved, 10);
    return isNaN(parsed) ? 5 : Math.min(Math.max(parsed, 1), 20);
  } catch {
    return 5;
  }
}

export function setVersionLimit(limit: number): void {
  try {
    localStorage.setItem(VERSION_LIMIT_KEY, String(Math.min(Math.max(limit, 1), 20)));
  } catch {
    // ignore
  }
}

export function loadVersions(): ResumeVersion[] {
  try {
    const saved = localStorage.getItem(VERSIONS_STORAGE_KEY);
    if (!saved) return [];
    return JSON.parse(saved) as ResumeVersion[];
  } catch {
    return [];
  }
}

export function saveVersion(version: ResumeVersion): void {
  try {
    const limit = getVersionLimit();
    const versions = loadVersions();
    // Remove duplicates with same timestamp (within 1s)
    const filtered = versions.filter((v) => Math.abs(v.timestamp - version.timestamp) > 1000);
    const newVersions = [version, ...filtered].slice(0, limit);
    localStorage.setItem(VERSIONS_STORAGE_KEY, JSON.stringify(newVersions));
  } catch {
    // ignore
  }
}

export function deleteVersion(id: string): void {
  try {
    const versions = loadVersions().filter((v) => v.id !== id);
    localStorage.setItem(VERSIONS_STORAGE_KEY, JSON.stringify(versions));
  } catch {
    // ignore
  }
}

export function clearAllVersions(): void {
  try {
    localStorage.removeItem(VERSIONS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// localStorage persistence
const STORAGE_KEY = "resume-workshop-data";

export function saveToLocalStorage(data: ResumeData): void {
  try {
    // Try saving with avatar first
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // If quota exceeded, save without avatar
    try {
      const dataToSave = {
        ...data,
        basicInfo: { ...data.basicInfo, avatar: "" },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch {
      // localStorage might be unavailable
    }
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
      basicInfo: {
        ...createDefaultResumeData().basicInfo,
        ...parsed.basicInfo,
        avatar: parsed.basicInfo?.avatar || "",
      },
      moduleVisibility: { ...DEFAULT_MODULE_VISIBILITY, ...(parsed.moduleVisibility || {}) },
      moduleOrder: parsed.moduleOrder || [...DEFAULT_MODULE_ORDER],
    };
  } catch {
    return null;
  }
}
