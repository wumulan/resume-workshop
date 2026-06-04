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
  ResumeVersion,
  loadVersions,
  saveVersion,
} from "@/types/resume";
import { BasicInfoForm } from "@/components/resume/BasicInfoForm";
import { EducationForm } from "@/components/resume/EducationForm";
import { WorkExperienceForm } from "@/components/resume/WorkExperienceForm";
import { ProjectForm } from "@/components/resume/ProjectForm";
import { SkillsForm } from "@/components/resume/SkillsForm";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { ModuleSorter } from "@/components/resume/ModuleSorter";
import { VersionManager } from "@/components/resume/VersionManager";

type TabId = "basicInfo" | "education" | "workExperience" | "projects" | "skills" | "layout" | "versions";

const TABS: { id: TabId; label: string; section?: ResumeSection }[] = [
  { id: "basicInfo", label: "基本信息", section: "basicInfo" },
  { id: "education", label: "教育经历", section: "education" },
  { id: "workExperience", label: "工作经历", section: "workExperience" },
  { id: "projects", label: "项目经历", section: "projects" },
  { id: "skills", label: "技能特长", section: "skills" },
  { id: "layout", label: "排版设置" },
  { id: "versions", label: "版本管理" },
];

export default function Home() {
  const [data, setData] = useState<ResumeData>(createMockResumeData);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("basicInfo");
  const [optimizing, setOptimizing] = useState<ResumeSection | null>(null);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [previewVersionData, setPreviewVersionData] = useState<ResumeData | null>(null);
  const [previewVersionId, setPreviewVersionId] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const resumePaperRef = useRef<HTMLDivElement | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved) setData(saved);
    setVersions(loadVersions());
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
      // Auto-save a version after AI optimization completes
      setTimeout(() => {
        setData((currentData) => {
          const version: ResumeVersion = {
            id: generateId(),
            timestamp: Date.now(),
            label: `${section === "basicInfo" ? "基本信息" : section === "education" ? "教育经历" : section === "workExperience" ? "工作经历" : section === "projects" ? "项目经历" : "技能特长"} AI优化`,
            data: currentData,
            source: "ai",
          };
          saveVersion(version);
          setVersions(loadVersions());
          // Clear preview after AI optimization
          setPreviewVersionData(null);
          setPreviewVersionId(null);
          return currentData;
        });
      }, 100);
    }
  }, [data, optimizing]);

  // ==================== Version Management ====================

  const handleSaveVersion = useCallback((note?: string) => {
    const version: ResumeVersion = {
      id: generateId(),
      timestamp: Date.now(),
      label: note?.trim() || `${data.basicInfo.name || "未命名简历"} · ${TEMPLATE_LABELS[data.template]}`,
      data: { ...data },
      source: "manual",
    };
    saveVersion(version);
    setVersions(loadVersions());
  }, [data]);

  const handleRollback = useCallback(
    (versionData: ResumeData) => {
      // Save current data as a version before rollback
      const currentVersion: ResumeVersion = {
        id: generateId(),
        timestamp: Date.now(),
        label: `回滚前备份 · ${data.basicInfo.name || "未命名"}`,
        data: { ...data },
        source: "auto",
      };
      saveVersion(currentVersion);

      // Apply the rollback and clear preview
      setData(versionData);
      saveToLocalStorage(versionData);
      setPreviewVersionData(null);
      setPreviewVersionId(null);
      setVersions(loadVersions());
    },
    [data]
  );

  const handleVersionsChange = useCallback(() => {
    setVersions(loadVersions());
  }, []);

  const handlePreviewVersion = useCallback((versionData: ResumeData | null, versionId: string | null) => {
    setPreviewVersionData(versionData);
    setPreviewVersionId(versionId);
  }, []);

  const handleExitPreview = useCallback(() => {
    setPreviewVersionData(null);
    setPreviewVersionId(null);
  }, []);

  // ==================== PDF 导出 ====================

  const handleExportPDF = useCallback(async () => {
    const paper = resumePaperRef.current;
    if (!paper) {
      alert("简历预览区域未找到，请刷新页面后重试");
      return;
    }

    await document.fonts.ready;

    try {
      const printRoot = document.createElement("div");
      printRoot.id = "resume-print-root";
      printRoot.appendChild(paper.cloneNode(true));
      document.body.classList.add("is-printing-resume");
      document.body.appendChild(printRoot);

      const cleanup = () => {
        printRoot.remove();
        document.body.classList.remove("is-printing-resume");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);

      // 使用浏览器原生打印导出，避免 html2canvas 对中文字符间距、flex 布局、头像 DataURL 的兼容问题。
      window.scrollTo(0, 0);
      window.print();
      // 移动端浏览器可能不支持 afterprint 事件，使用更长的兜底清理时间
      window.setTimeout(cleanup, 2000);
    } catch (err) {
      console.error("PDF导出失败:", err);
      // 在移动端（特别是iOS WKWebView），window.print() 可能不可用
      // 提供 fallback：提示用户使用浏览器的分享功能或保存为PDF
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        alert("请使用浏览器的「分享」→「打印」或「创建PDF」功能导出简历。部分浏览器可能需要先将页面切换到桌面版。");
      } else {
        alert("PDF导出失败，请重试");
      }
    }
  }, []);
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
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <h1 className="text-[16px] font-bold text-[#1A1A1A] tracking-wide">
            简历工坊
          </h1>
          <div className="flex items-center gap-2 md:gap-3">
            {/* Template quick switch - hidden on mobile */}
            <div className="hidden md:flex items-center gap-1.5">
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
            <div className="hidden md:block w-px h-5 bg-[#E8E6E1]" />
            <button
              onClick={() => handleOptimize("basicInfo")}
              disabled={!!optimizing}
              className="h-8 px-3 md:px-4 text-[11px] md:text-[12px] font-medium rounded-md bg-[#2A6F6F] text-white hover:bg-[#235858] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
            >
              <span className="text-[10px]">&#10024;</span>
              <span className="hidden md:inline">{optimizing ? "AI 优化中..." : "AI 一键优化"}</span>
              <span className="md:hidden">AI</span>
            </button>
            <button
              onClick={() => handleSaveVersion()}
              className="h-8 px-3 md:px-4 text-[11px] md:text-[12px] font-medium rounded-md bg-white border border-[#2A6F6F] text-[#2A6F6F] hover:bg-[#2A6F6F]/5 transition-colors flex items-center gap-1"
            >
              <span className="text-[10px]">&#128190;</span>
              <span className="hidden md:inline">保存版本</span>
            </button>
            <button
              onClick={handleExportPDF}
              className="h-8 px-3 md:px-4 text-[11px] md:text-[12px] font-medium rounded-md bg-[#D4940A] text-white hover:bg-[#B87D08] transition-colors flex items-center gap-1"
            >
              <span className="text-[10px]">&#8681;</span>
              <span className="hidden md:inline">导出 PDF</span>
              <span className="md:hidden">PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-4 md:py-5 flex flex-col md:flex-row gap-4 md:gap-6" style={{ minHeight: "calc(100vh - 56px)" }}>
        {/* Left: Editor */}
        <div className="w-full md:w-[45%] shrink-0 flex flex-col">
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

            {activeTab === "versions" && (
              <VersionManager
                versions={versions}
                currentData={data}
                previewVersionId={previewVersionId}
                onSaveVersion={handleSaveVersion}
                onPreview={handlePreviewVersion}
                onRollback={handleRollback}
                onVersionsChange={handleVersionsChange}
              />
            )}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-full md:w-[55%] flex flex-col" ref={previewRef}>
          <div className="md:sticky md:top-[72px]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13px] font-semibold text-[#1A1A1A]">
                {previewVersionId ? "「版本预览」" : "实时预览"}
              </h2>
              <div className="flex items-center gap-2">
                {previewVersionId && (
                  <button
                    onClick={handleExitPreview}
                    className="text-[11px] text-[#2A6F6F] hover:text-[#1d5555] underline transition-colors"
                  >
                    退出预览
                  </button>
                )}
                <span className="text-[11px] text-[#9CA3AF]">
                  {TEMPLATE_LABELS[(previewVersionData || data).template]}模板
                </span>
              </div>
            </div>
            {previewVersionId && (
              <div className="mb-2 px-3 py-1.5 rounded-md bg-[#D4940A]/10 border border-[#D4940A]/20">
                <p className="text-[11px] text-[#D4940A]">
                  正在预览历史版本，左侧表单区未同步。点击"恢复此版本"可将该版本内容应用到编辑器。
                </p>
              </div>
            )}
            <div id="resume-print-area" className="overflow-auto rounded-lg" style={{ maxHeight: "calc(100vh - 120px)" }}>
              {/* Desktop: scale(0.72) to fit preview area; Mobile: no scale, scroll horizontally if needed */}
              <div
                id="resume-scale-wrapper"
                className="hidden md:block"
                style={{ transform: "scale(0.72)", transformOrigin: "top left", width: "138.9%" }}
              >
                <ResumePreview data={previewVersionData || data} paperRef={resumePaperRef} />
              </div>
              <div className="block md:hidden overflow-x-auto">
                <div style={{ width: 794, minWidth: 794 }}>
                  <ResumePreview data={previewVersionData || data} paperRef={resumePaperRef} />
                </div>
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
