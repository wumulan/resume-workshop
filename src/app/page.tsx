"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { flushSync } from "react-dom";
import {
  ResumeData,
  ResumeSection,
  ResumeModule,
  TemplateType,
  ModuleVisibility,
  createDefaultResumeData,
  createMockResumeData,
  generateId,
  DEFAULT_MODULE_ORDER,
  DEFAULT_MODULE_VISIBILITY,
  TEMPLATE_LABELS,
  saveToLocalStorage,
  loadFromLocalStorage,
} from "@/types/resume";
import { BasicInfoForm } from "@/components/resume/BasicInfoForm";
import { EducationForm } from "@/components/resume/EducationForm";
import { WorkExperienceForm } from "@/components/resume/WorkExperienceForm";
import { ProjectForm } from "@/components/resume/ProjectForm";
import { SkillsForm } from "@/components/resume/SkillsForm";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { ModuleSorter } from "@/components/resume/ModuleSorter";

type TabId = "basicInfo" | "education" | "workExperience" | "projects" | "skills" | "layout";

const TABS: { id: TabId; label: string; section?: ResumeSection }[] = [
  { id: "basicInfo", label: "基本信息", section: "basicInfo" },
  { id: "education", label: "教育经历", section: "education" },
  { id: "workExperience", label: "工作经历", section: "workExperience" },
  { id: "projects", label: "项目经历", section: "projects" },
  { id: "skills", label: "技能特长", section: "skills" },
  { id: "layout", label: "排版设置" },
];

export default function Home() {
  const [data, setData] = useState<ResumeData>(createMockResumeData);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("basicInfo");
  const [optimizing, setOptimizing] = useState<ResumeSection | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const resumePaperRef = useRef<HTMLDivElement | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved) setData(saved);
    setLoaded(true);
  }, []);

  // Save to localStorage on change (debounced)
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => saveToLocalStorage(data), 500);
    return () => clearTimeout(timer);
  }, [data, loaded]);

  // ==================== AI 优化 ====================

  const handleOptimize = useCallback(async (section: ResumeSection) => {
    if (optimizing) return;
    setOptimizing(section);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data }),
      });

      if (!response.ok || !response.body) throw new Error("优化请求失败");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) continue;
          const payload = trimmed.slice(6);
          if (payload === "[DONE]") continue;

          try {
            const parsed = JSON.parse(payload);
            if (parsed.type === "optimized" && parsed.data) {
              setData((prev) => {
                const newData = { ...prev };
                for (const [key, value] of Object.entries(parsed.data)) {
                  if (key === "basicInfo" && typeof value === "object" && value !== null) {
                    // Merge basicInfo fields, ensuring no undefined values
                    newData.basicInfo = {
                      ...prev.basicInfo,
                      ...Object.fromEntries(
                        Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined && v !== null)
                      ),
                    };
                  } else if (key === "workExperience" && Array.isArray(value)) {
                    newData.workExperience = value.map((item: Record<string, unknown>, idx: number) => ({
                      ...prev.workExperience[idx],
                      ...item,
                    }));
                  } else if (key === "projects" && Array.isArray(value)) {
                    newData.projects = value.map((item: Record<string, unknown>, idx: number) => ({
                      ...prev.projects[idx],
                      ...item,
                    }));
                  } else if (key === "education" && Array.isArray(value)) {
                    newData.education = value.map((item: Record<string, unknown>, idx: number) => ({
                      ...prev.education[idx],
                      ...item,
                    }));
                  } else if (key === "skills" && Array.isArray(value)) {
                    newData.skills = value as string[];
                  }
                }
                return newData;
              });
            }
          } catch {
            // skip non-JSON lines
          }
        }
      }
    } catch (err) {
      console.error("AI 优化失败:", err);
    } finally {
      setOptimizing(null);
    }
  }, [data, optimizing]);

  // ==================== PDF 导出 ====================

  const waitForImages = useCallback(async (root: HTMLElement) => {
    const images = Array.from(root.querySelectorAll("img"));
    await Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      })
    );
  }, []);

  const handleExportPDF = useCallback(async () => {
    const paper = resumePaperRef.current;
    if (!paper) {
      alert("简历预览区域未找到，请刷新页面后重试");
      return;
    }

    const html2canvas = (await import("html2canvas-pro")).default;
    const { jsPDF } = await import("jspdf");

    await document.fonts.ready;
    await waitForImages(paper);

    try {
      // 预览区外层使用了 scale(0.72)。直接截取会把缩放后的尺寸带入导出，
      // 导致文字挤压、flex 宽度坍塌、头像等图片资源丢失。
      // 这里在 html2canvas 的克隆文档中取消预览缩放，并锁定 A4 像素宽度导出。
      const canvas = await html2canvas(paper, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        imageTimeout: 0,
        scrollX: 0,
        scrollY: -window.scrollY,
        width: 794,
        height: 1123,
        windowWidth: 794,
        windowHeight: 1123,
        onclone: async (clonedDoc) => {
          const scaleWrapper = clonedDoc.getElementById("resume-scale-wrapper");
          if (scaleWrapper) {
            scaleWrapper.style.transform = "none";
            scaleWrapper.style.transformOrigin = "top left";
            scaleWrapper.style.width = "794px";
          }

          const clonedPaper = clonedDoc.querySelector(".resume-paper") as HTMLElement | null;
          if (clonedPaper) {
            clonedPaper.style.width = "794px";
            clonedPaper.style.height = "1123px";
            clonedPaper.style.maxWidth = "794px";
            clonedPaper.style.minWidth = "794px";
            clonedPaper.style.margin = "0";
            clonedPaper.style.boxShadow = "none";
            clonedPaper.style.transform = "none";
          }

          await clonedDoc.fonts.ready;
          if (clonedPaper) await waitForImages(clonedPaper);
        },
      });

      const ctx = canvas.getContext("2d");
      const pixelBuffer = ctx?.getImageData(0, 0, canvas.width, canvas.height).data;
      const isBlank = pixelBuffer
        ? !pixelBuffer.some((v, index) => index % 4 !== 3 && v !== 255)
        : false;
      if (isBlank) {
        alert("PDF生成异常，将尝试使用浏览器打印功能导出。请在弹出的打印对话框中选择「另存为PDF」");
        window.print();
        return;
      }

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST");

      const name = data.basicInfo.name || "简历";
      pdf.save(`${name}_简历.pdf`);
    } catch (err) {
      console.error("PDF导出失败:", err);
      alert("PDF导出失败，请重试");
    }
  }, [data.basicInfo.name, waitForImages]);
  // ==================== BasicInfo handlers ====================

  const handleBasicInfoChange = useCallback((field: string, value: string) => {
    setData((prev) => ({
      ...prev,
      basicInfo: { ...prev.basicInfo, [field]: value },
    }));
  }, []);

  // ==================== Education handlers ====================

  const handleEducationChange = useCallback((index: number, field: string, value: string) => {
    setData((prev) => {
      const updated = [...prev.education];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, education: updated };
    });
  }, []);

  const handleEducationAdd = useCallback(() => {
    setData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: generateId(), school: "", degree: "", major: "", startDate: "", endDate: "", description: "" },
      ],
    }));
  }, []);

  const handleEducationRemove = useCallback((index: number) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  }, []);

  // ==================== WorkExperience handlers ====================

  const handleWorkExperienceChange = useCallback((index: number, field: string, value: string) => {
    setData((prev) => {
      const updated = [...prev.workExperience];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, workExperience: updated };
    });
  }, []);

  const handleWorkExperienceAdd = useCallback(() => {
    setData((prev) => ({
      ...prev,
      workExperience: [
        ...prev.workExperience,
        { id: generateId(), company: "", position: "", startDate: "", endDate: "", description: "" },
      ],
    }));
  }, []);

  const handleWorkExperienceRemove = useCallback((index: number) => {
    setData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((_, i) => i !== index),
    }));
  }, []);

  // ==================== Project handlers ====================

  const handleProjectChange = useCallback((index: number, field: string, value: string | string[]) => {
    setData((prev) => {
      const updated = [...prev.projects];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, projects: updated };
    });
  }, []);

  const handleProjectAdd = useCallback(() => {
    setData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { id: generateId(), name: "", role: "", startDate: "", endDate: "", description: "", highlights: [] },
      ],
    }));
  }, []);

  const handleProjectRemove = useCallback((index: number) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  }, []);

  // ==================== Skills handlers ====================

  const handleSkillsChange = useCallback((skills: string[]) => {
    setData((prev) => ({ ...prev, skills }));
  }, []);

  // ==================== Layout handlers ====================

  const handleModuleOrderChange = useCallback((moduleOrder: ResumeModule[]) => {
    setData((prev) => ({ ...prev, moduleOrder }));
  }, []);

  const handleModuleVisibilityChange = useCallback((moduleVisibility: ModuleVisibility) => {
    setData((prev) => ({ ...prev, moduleVisibility }));
  }, []);

  const handleTemplateChange = useCallback((template: TemplateType) => {
    flushSync(() => {
      setData((prev) => ({ ...prev, template }));
    });
  }, []);

  // ==================== AI Optimize button for tab ====================

  const currentTabSection = TABS.find((t) => t.id === activeTab)?.section;

  // ==================== Render ====================

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#E8E6E1]">
        <div className="max-w-[1440px] mx-auto px-6 h-14 flex items-center justify-between">
          <h1 className="text-[16px] font-bold text-[#1A1A1A] tracking-wide">
            简历工坊
          </h1>
          <div className="flex items-center gap-3">
            {/* Template quick switch */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-[#6B7280]">模板：</span>
              <div className="flex gap-1">
                {(Object.entries(TEMPLATE_LABELS) as [TemplateType, string][]).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => handleTemplateChange(type)}
                    className={`h-6 px-2 text-[10px] rounded transition-all duration-200 ${
                      data.template === type
                        ? "bg-[#2A6F6F] text-white font-medium"
                        : "bg-[#F0EEEA] text-[#6B7280] hover:bg-[#E8E6E1]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-px h-5 bg-[#E8E6E1]" />
            <button
              onClick={() => handleOptimize("basicInfo")}
              disabled={!!optimizing}
              className="h-8 px-4 text-[12px] font-medium rounded-md bg-[#2A6F6F] text-white hover:bg-[#235858] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
            >
              <span className="text-[10px]">&#10024;</span>
              {optimizing ? "AI 优化中..." : "AI 一键优化"}
            </button>
            <button
              onClick={handleExportPDF}
              className="h-8 px-4 text-[12px] font-medium rounded-md bg-[#D4940A] text-white hover:bg-[#B87D08] transition-colors flex items-center gap-1.5"
            >
              <span className="text-[10px]">&#8681;</span>
              导出 PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-[1440px] mx-auto px-6 py-5 flex gap-6" style={{ minHeight: "calc(100vh - 56px)" }}>
        {/* Left: Editor */}
        <div className="w-[45%] shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex gap-0.5 mb-4 bg-[#F0EEEA] rounded-lg p-1 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 min-w-0 h-8 text-[11px] font-medium rounded-md transition-all duration-200 whitespace-nowrap px-1
                  ${activeTab === tab.id
                    ? "bg-white text-[#2A6F6F] shadow-sm"
                    : "text-[#6B7280] hover:text-[#1A1A1A]"
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form content */}
          <div className="flex-1 overflow-y-auto pr-1 pb-8">
            {activeTab === "basicInfo" && (
              <BasicInfoForm data={data.basicInfo} onChange={handleBasicInfoChange} />
            )}
            {activeTab === "education" && (
              <EducationForm
                data={data.education}
                onChange={handleEducationChange}
                onAdd={handleEducationAdd}
                onRemove={handleEducationRemove}
              />
            )}
            {activeTab === "workExperience" && (
              <WorkExperienceForm
                data={data.workExperience}
                onChange={handleWorkExperienceChange}
                onAdd={handleWorkExperienceAdd}
                onRemove={handleWorkExperienceRemove}
              />
            )}
            {activeTab === "projects" && (
              <ProjectForm
                data={data.projects}
                onChange={handleProjectChange}
                onAdd={handleProjectAdd}
                onRemove={handleProjectRemove}
              />
            )}
            {activeTab === "skills" && (
              <SkillsForm data={data.skills} onChange={handleSkillsChange} />
            )}

            {/* AI optimize button at bottom of each form section */}
            {currentTabSection && (
              <div className="mt-6 pt-4 border-t border-[#E8E6E1] flex items-center gap-2">
                <button
                  onClick={() => handleOptimize(currentTabSection)}
                  disabled={!!optimizing}
                  className="h-8 px-4 text-[12px] font-medium rounded-md bg-[#2A6F6F]/10 text-[#2A6F6F] hover:bg-[#2A6F6F]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
                >
                  <span className="text-[10px]">&#10024;</span>
                  {optimizing === currentTabSection ? "AI 优化中..." : "AI 优化此模块"}
                </button>
                <span className="text-[11px] text-[#9CA3AF]">自动提取亮点、优化措辞</span>
              </div>
            )}

            {activeTab === "layout" && (
              <div className="space-y-6">
                {/* Template selection */}
                <div>
                  <h3 className="text-[13px] font-semibold text-[#1A1A1A] mb-3">选择模板</h3>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(Object.entries(TEMPLATE_LABELS) as [TemplateType, string][]).map(([type, label]) => (
                      <button
                        key={type}
                        onClick={() => handleTemplateChange(type)}
                        className={`
                          rounded-lg border-2 p-2.5 text-center transition-all duration-200
                          ${data.template === type
                            ? "border-[#2A6F6F] bg-[#2A6F6F]/5"
                            : "border-[#E8E6E1] bg-white hover:border-[#2A6F6F]/40"
                          }
                        `}
                      >
                        {/* Mini template preview */}
                        <div className="mx-auto mb-1.5 rounded-sm overflow-hidden border border-[#E8E6E1]" style={{ width: 64, height: 85 }}>
                          <TemplateThumbnail type={type} selected={data.template === type} />
                        </div>
                        <span className={`text-[10px] font-medium ${data.template === type ? "text-[#2A6F6F]" : "text-[#6B7280]"}`}>
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Module order + visibility */}
                <div>
                  <h3 className="text-[13px] font-semibold text-[#1A1A1A] mb-3">模块设置</h3>
                  <ModuleSorter
                    order={data.moduleOrder}
                    visibility={data.moduleVisibility}
                    onOrderChange={handleModuleOrderChange}
                    onVisibilityChange={handleModuleVisibilityChange}
                  />
                  <button
                    onClick={() => {
                      handleModuleOrderChange([...DEFAULT_MODULE_ORDER]);
                      handleModuleVisibilityChange({ ...DEFAULT_MODULE_VISIBILITY });
                    }}
                    className="mt-2 text-[11px] text-[#9CA3AF] hover:text-[#2A6F6F] transition-colors"
                  >
                    恢复默认设置
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-[55%] flex flex-col" ref={previewRef}>
          <div className="sticky top-[72px]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13px] font-semibold text-[#1A1A1A]">实时预览</h2>
              <span className="text-[11px] text-[#9CA3AF]">
                {TEMPLATE_LABELS[data.template]}模板
              </span>
            </div>
            <div className="overflow-auto rounded-lg" style={{ maxHeight: "calc(100vh - 120px)" }}>
              <div id="resume-scale-wrapper" style={{ transform: "scale(0.72)", transformOrigin: "top left", width: "138.9%" }}>
                <ResumePreview data={data} paperRef={resumePaperRef} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== Template Thumbnail ==================== */

function TemplateThumbnail({ type, selected }: { type: TemplateType; selected: boolean }) {
  const accentColor = selected ? "#2A6F6F" : "#9CA3AF";

  if (type === "classic") {
    return (
      <div className="w-full h-full bg-white">
        <div style={{ background: accentColor, height: 18, width: "100%" }} />
        <div className="px-1.5 pt-1 space-y-0.5">
          <div style={{ height: 2, width: "40%", background: accentColor, opacity: 0.3 }} />
          <div style={{ height: 1, width: "80%", background: "#E8E6E1" }} />
          <div style={{ height: 1, width: "70%", background: "#E8E6E1" }} />
          <div style={{ height: 2, width: "35%", background: accentColor, opacity: 0.3, marginTop: 3 }} />
          <div style={{ height: 1, width: "75%", background: "#E8E6E1" }} />
        </div>
      </div>
    );
  }

  if (type === "modern") {
    return (
      <div className="w-full h-full flex">
        <div style={{ width: "35%", background: "#1E1E1E" }} className="pt-1.5 px-1">
          <div style={{ height: 2, width: "70%", background: "#FFFFFF", marginBottom: 3 }} />
          <div style={{ height: 1, width: "50%", background: "#666", marginBottom: 1 }} />
          <div style={{ height: 1, width: "60%", background: "#444", marginBottom: 1 }} />
          <div style={{ height: 1, width: "40%", background: "#444" }} />
        </div>
        <div className="flex-1 px-1.5 pt-1.5 space-y-0.5">
          <div style={{ height: 1.5, width: "50%", background: "#555" }} />
          <div style={{ height: 1, width: "80%", background: "#ddd" }} />
          <div style={{ height: 1, width: "60%", background: "#ddd" }} />
          <div style={{ height: 1.5, width: "45%", background: "#555", marginTop: 3 }} />
          <div style={{ height: 1, width: "70%", background: "#ddd" }} />
        </div>
      </div>
    );
  }

  if (type === "minimal") {
    return (
      <div className="w-full h-full bg-white px-1.5 pt-1.5">
        <div className="text-center mb-0.5">
          <div style={{ height: 2, width: "30%", background: "#1A1A1A", margin: "0 auto 2px" }} />
          <div style={{ height: 1, width: "20%", background: "#9CA3AF", margin: "0 auto" }} />
        </div>
        <div style={{ height: 0.5, background: "#E8E6E1", margin: "3px 0" }} />
        <div className="space-y-0.5">
          <div style={{ height: 1.5, width: "40%", background: "#1A1A1A", opacity: 0.3 }} />
          <div style={{ height: 1, width: "75%", background: "#E8E6E1" }} />
          <div style={{ height: 1, width: "65%", background: "#E8E6E1" }} />
        </div>
      </div>
    );
  }

  if (type === "professional") {
    return (
      <div className="w-full h-full bg-white">
        <div style={{ background: "#1A365D", height: 16, width: "100%" }} />
        <div style={{ height: 2, background: "#D4940A" }} />
        <div className="px-1.5 pt-1.5 space-y-0.5">
          <div style={{ height: 2, width: "40%", background: "#1A365D", opacity: 0.3 }} />
          <div style={{ height: 1, width: "80%", background: "#E8E6E1" }} />
          <div style={{ height: 1, width: "70%", background: "#E8E6E1" }} />
          <div style={{ height: 2, width: "35%", background: "#1A365D", opacity: 0.3, marginTop: 3 }} />
          <div style={{ height: 1, width: "75%", background: "#E8E6E1" }} />
        </div>
      </div>
    );
  }

  if (type === "elegant") {
    return (
      <div className="w-full h-full bg-white px-1.5 pt-1.5">
        <div className="text-center mb-0.5">
          <div style={{ height: 2, width: "30%", background: "#3D2B1F", margin: "0 auto 1px" }} />
          <div style={{ height: 1, width: "20%", background: "#8B6F47", margin: "0 auto" }} />
        </div>
        <div className="flex items-center gap-1 my-1.5">
          <div style={{ flex: 1, height: 0.5, background: "#D4C5A9" }} />
          <div style={{ width: 3, height: 3, transform: "rotate(45deg)", background: "#8B6F47" }} />
          <div style={{ flex: 1, height: 0.5, background: "#D4C5A9" }} />
        </div>
        <div className="space-y-0.5">
          <div style={{ height: 1.5, width: "40%", background: "#8B6F47", opacity: 0.3, margin: "0 auto" }} />
          <div style={{ height: 1, width: "75%", background: "#E8E6E1", margin: "0 auto" }} />
        </div>
      </div>
    );
  }

  return null;
}
