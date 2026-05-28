"use client";

import { useState, useCallback, useRef } from "react";
import {
  ResumeData,
  ResumeSection,
  ResumeModule,
  TemplateType,
  createDefaultResumeData,
  generateId,
  DEFAULT_MODULE_ORDER,
  TEMPLATE_LABELS,
  BasicInfo,
  Education,
  WorkExperience,
  Project,
} from "@/types/resume";
import { BasicInfoForm } from "@/components/resume/BasicInfoForm";
import { EducationForm } from "@/components/resume/EducationForm";
import { WorkExperienceForm } from "@/components/resume/WorkExperienceForm";
import { ProjectForm } from "@/components/resume/ProjectForm";
import { SkillsForm } from "@/components/resume/SkillsForm";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { ModuleSorter } from "@/components/resume/ModuleSorter";

type TabId = "basicInfo" | "education" | "workExperience" | "projects" | "skills" | "layout";

const TABS: { id: TabId; label: string }[] = [
  { id: "basicInfo", label: "基本信息" },
  { id: "education", label: "教育经历" },
  { id: "workExperience", label: "工作经历" },
  { id: "projects", label: "项目经历" },
  { id: "skills", label: "技能特长" },
  { id: "layout", label: "排版设置" },
];

export default function Home() {
  const [data, setData] = useState<ResumeData>(createDefaultResumeData());
  const [activeTab, setActiveTab] = useState<TabId>("basicInfo");
  const [optimizing, setOptimizing] = useState<ResumeSection | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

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
              setData((prev) => ({ ...prev, ...parsed.data }));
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

  const handleExportPDF = useCallback(async () => {
    if (!previewRef.current) return;
    const element = previewRef.current.querySelector(".resume-paper");
    if (!element) return;

    const html2canvas = (await import("html2canvas-pro")).default;
    const { jsPDF } = await import("jspdf");

    const canvas = await html2canvas(element as HTMLElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#FFFFFF",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    const fileName = data.basicInfo.name ? `${data.basicInfo.name}-简历.pdf` : "简历.pdf";
    pdf.save(fileName);
  }, [data.basicInfo.name]);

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

  const handleTemplateChange = useCallback((template: TemplateType) => {
    setData((prev) => ({ ...prev, template }));
  }, []);

  // ==================== Render ====================

  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#E8E6E1]">
        <div className="max-w-[1440px] mx-auto px-6 h-14 flex items-center justify-between">
          <h1 className="text-[16px] font-bold text-[#1A1A1A] tracking-wide">
            简历工坊
          </h1>
          <div className="flex items-center gap-2">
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
          <div className="flex gap-0.5 mb-4 bg-[#F0EEEA] rounded-lg p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 h-8 text-[12px] font-medium rounded-md transition-all duration-200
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
            {activeTab === "layout" && (
              <div className="space-y-6">
                {/* Template selection */}
                <div>
                  <h3 className="text-[13px] font-semibold text-[#1A1A1A] mb-3">选择模板</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.entries(TEMPLATE_LABELS) as [TemplateType, string][]).map(([type, label]) => (
                      <button
                        key={type}
                        onClick={() => handleTemplateChange(type)}
                        className={`
                          rounded-lg border-2 p-3 text-center transition-all duration-200
                          ${data.template === type
                            ? "border-[#2A6F6F] bg-[#2A6F6F]/5"
                            : "border-[#E8E6E1] bg-white hover:border-[#2A6F6F]/40"
                          }
                        `}
                      >
                        {/* Mini template preview */}
                        <div className="mx-auto mb-2 rounded-sm overflow-hidden border border-[#E8E6E1]" style={{ width: 72, height: 96 }}>
                          <TemplateThumbnail type={type} selected={data.template === type} />
                        </div>
                        <span className={`text-[11px] font-medium ${data.template === type ? "text-[#2A6F6F]" : "text-[#6B7280]"}`}>
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Module order */}
                <div>
                  <h3 className="text-[13px] font-semibold text-[#1A1A1A] mb-3">模块排序</h3>
                  <ModuleSorter order={data.moduleOrder} onChange={handleModuleOrderChange} />
                  <button
                    onClick={() => handleModuleOrderChange([...DEFAULT_MODULE_ORDER])}
                    className="mt-2 text-[11px] text-[#9CA3AF] hover:text-[#2A6F6F] transition-colors"
                  >
                    恢复默认顺序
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
              <div className="transform origin-top-left" style={{ scale: "0.72", transformOrigin: "top left" }}>
                <ResumePreview data={data} />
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

  return (
    <div className="w-full h-full" style={{ background: type === "modern" ? "#1E1E1E" : "#FFFFFF" }}>
      {type === "classic" && (
        <div className="w-full">
          <div style={{ background: accentColor, height: 20, width: "100%" }} />
          <div className="px-1.5 pt-1.5 space-y-1">
            <div style={{ height: 2, width: "40%", background: accentColor, opacity: 0.3 }} />
            <div style={{ height: 1.5, width: "80%", background: "#E8E6E1" }} />
            <div style={{ height: 1.5, width: "70%", background: "#E8E6E1" }} />
            <div style={{ height: 2, width: "35%", background: accentColor, opacity: 0.3, marginTop: 4 }} />
            <div style={{ height: 1.5, width: "75%", background: "#E8E6E1" }} />
            <div style={{ height: 1.5, width: "60%", background: "#E8E6E1" }} />
          </div>
        </div>
      )}
      {type === "modern" && (
        <div className="w-full flex">
          <div style={{ width: "35%", background: "#1E1E1E" }} className="pt-2 px-1">
            <div style={{ height: 2, width: "70%", background: "#FFFFFF", marginBottom: 4 }} />
            <div style={{ height: 1, width: "50%", background: "#666", marginBottom: 2 }} />
            <div style={{ height: 1, width: "60%", background: "#444", marginBottom: 2 }} />
            <div style={{ height: 1, width: "40%", background: "#444" }} />
          </div>
          <div className="flex-1 px-1.5 pt-2 space-y-1">
            <div style={{ height: 1.5, width: "50%", background: "#555" }} />
            <div style={{ height: 1, width: "80%", background: "#333" }} />
            <div style={{ height: 1, width: "60%", background: "#333" }} />
            <div style={{ height: 1.5, width: "45%", background: "#555", marginTop: 4 }} />
            <div style={{ height: 1, width: "70%", background: "#333" }} />
          </div>
        </div>
      )}
      {type === "minimal" && (
        <div className="w-full px-1.5 pt-2">
          <div className="text-center mb-1">
            <div style={{ height: 2, width: "30%", background: "#1A1A1A", margin: "0 auto 3px" }} />
            <div style={{ height: 1, width: "20%", background: "#9CA3AF", margin: "0 auto" }} />
          </div>
          <div style={{ height: 0.5, background: "#E8E6E1", margin: "4px 0" }} />
          <div className="space-y-1">
            <div style={{ height: 1.5, width: "40%", background: "#1A1A1A", opacity: 0.3 }} />
            <div style={{ height: 1, width: "75%", background: "#E8E6E1" }} />
            <div style={{ height: 1, width: "65%", background: "#E8E6E1" }} />
            <div style={{ height: 1.5, width: "35%", background: "#1A1A1A", opacity: 0.3, marginTop: 3 }} />
            <div style={{ height: 1, width: "70%", background: "#E8E6E1" }} />
          </div>
        </div>
      )}
    </div>
  );
}
