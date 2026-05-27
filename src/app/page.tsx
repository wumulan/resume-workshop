"use client";

import { useState, useCallback, useRef } from "react";
import { ResumeData, ResumeSection, createDefaultResumeData } from "@/types/resume";
import { BasicInfoForm } from "@/components/resume/BasicInfoForm";
import { EducationForm } from "@/components/resume/EducationForm";
import { WorkExperienceForm } from "@/components/resume/WorkExperienceForm";
import { ProjectForm } from "@/components/resume/ProjectForm";
import { SkillsForm } from "@/components/resume/SkillsForm";
import { ResumePreview } from "@/components/resume/ResumePreview";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Sparkles, Download, FileText } from "lucide-react";

export default function HomePage() {
  const [resumeData, setResumeData] = useState<ResumeData>(createDefaultResumeData());
  const [activeTab, setActiveTab] = useState<ResumeSection>("basicInfo");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [optimizingSection, setOptimizingSection] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const updateBasicInfo = useCallback((field: string, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      basicInfo: { ...prev.basicInfo, [field]: value },
    }));
  }, []);

  const updateEducation = useCallback((index: number, field: string, value: string) => {
    setResumeData((prev) => {
      const updated = [...prev.education];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, education: updated };
    });
  }, []);

  const addEducation = useCallback(() => {
    setResumeData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: Math.random().toString(36).substring(2, 9),
          school: "",
          degree: "",
          major: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
  }, []);

  const removeEducation = useCallback((index: number) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  }, []);

  const updateWorkExperience = useCallback((index: number, field: string, value: string) => {
    setResumeData((prev) => {
      const updated = [...prev.workExperience];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, workExperience: updated };
    });
  }, []);

  const addWorkExperience = useCallback(() => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: [
        ...prev.workExperience,
        {
          id: Math.random().toString(36).substring(2, 9),
          company: "",
          position: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
  }, []);

  const removeWorkExperience = useCallback((index: number) => {
    setResumeData((prev) => ({
      ...prev,
      workExperience: prev.workExperience.filter((_, i) => i !== index),
    }));
  }, []);

  const updateProject = useCallback((index: number, field: string, value: string | string[]) => {
    setResumeData((prev) => {
      const updated = [...prev.projects];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, projects: updated };
    });
  }, []);

  const addProject = useCallback(() => {
    setResumeData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: Math.random().toString(36).substring(2, 9),
          name: "",
          role: "",
          startDate: "",
          endDate: "",
          description: "",
          highlights: [],
        },
      ],
    }));
  }, []);

  const removeProject = useCallback((index: number) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  }, []);

  const updateSkills = useCallback((skills: string[]) => {
    setResumeData((prev) => ({ ...prev, skills }));
  }, []);

  const handleOptimize = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    setOptimizingSection(activeTab);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: activeTab,
          data: resumeData,
        }),
      });

      if (!response.ok) {
        throw new Error("优化请求失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应流");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.type === "optimized") {
                setResumeData((prev) => ({ ...prev, ...parsed.data }));
              }
            } catch {
              // skip non-JSON lines
            }
          }
        }
      }
    } catch (error) {
      console.error("优化失败:", error);
    } finally {
      setIsOptimizing(false);
      setOptimizingSection(null);
    }
  };

  const handleExportPDF = async () => {
    if (isExporting || !previewRef.current) return;
    setIsExporting(true);

    try {
      const html2canvas = (await import("html2canvas-pro")).default;
      const jsPDF = (await import("jspdf")).default;

      const element = previewRef.current.querySelector(".resume-paper") as HTMLElement;
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;

      pdf.addImage(imgData, "PNG", imgX, 0, imgWidth * ratio, imgHeight * ratio);
      const fileName = resumeData.basicInfo.name
        ? `${resumeData.basicInfo.name}_简历.pdf`
        : "简历.pdf";
      pdf.save(fileName);
    } catch (error) {
      console.error("PDF 导出失败:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-[#FAFAF8]">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#E8E6E1] bg-white px-6 py-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#2A6F6F]" />
          <h1 className="text-lg font-semibold text-[#1A1A1A]">简历工坊</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleOptimize}
            disabled={isOptimizing}
            className="gap-1.5 border-[#2A6F6F] text-[#2A6F6F] hover:bg-[#2A6F6F] hover:text-white"
          >
            <Sparkles className="h-4 w-4" />
            {isOptimizing ? "AI 优化中..." : "AI 优化"}
          </Button>
          <Button
            size="sm"
            onClick={handleExportPDF}
            disabled={isExporting}
            className="gap-1.5 bg-[#2A6F6F] hover:bg-[#1F5555]"
          >
            <Download className="h-4 w-4" />
            {isExporting ? "导出中..." : "导出 PDF"}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Form */}
        <div className="w-[45%] border-r border-[#E8E6E1] bg-white overflow-y-auto">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as ResumeSection)}
            className="flex flex-col h-full"
          >
            <TabsList className="flex w-full justify-start rounded-none border-b border-[#E8E6E1] bg-transparent p-0 h-auto">
              {[
                { value: "basicInfo", label: "基本信息" },
                { value: "education", label: "教育经历" },
                { value: "workExperience", label: "工作经历" },
                { value: "projects", label: "项目经历" },
                { value: "skills", label: "技能特长" },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="relative rounded-none border-b-2 border-transparent px-4 py-3 text-sm text-[#6B7280] data-[state=active]:border-[#2A6F6F] data-[state=active]:text-[#2A6F6F] data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  {tab.label}
                  {optimizingSection === tab.value && isOptimizing && (
                    <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#D4940A] animate-pulse" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="flex-1 overflow-y-auto p-6">
              <TabsContent value="basicInfo" className="mt-0">
                <BasicInfoForm data={resumeData.basicInfo} onChange={updateBasicInfo} />
              </TabsContent>
              <TabsContent value="education" className="mt-0">
                <EducationForm
                  data={resumeData.education}
                  onChange={updateEducation}
                  onAdd={addEducation}
                  onRemove={removeEducation}
                />
              </TabsContent>
              <TabsContent value="workExperience" className="mt-0">
                <WorkExperienceForm
                  data={resumeData.workExperience}
                  onChange={updateWorkExperience}
                  onAdd={addWorkExperience}
                  onRemove={removeWorkExperience}
                />
              </TabsContent>
              <TabsContent value="projects" className="mt-0">
                <ProjectForm
                  data={resumeData.projects}
                  onChange={updateProject}
                  onAdd={addProject}
                  onRemove={removeProject}
                />
              </TabsContent>
              <TabsContent value="skills" className="mt-0">
                <SkillsForm data={resumeData.skills} onChange={updateSkills} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Right: Preview */}
        <div className="flex-1 overflow-auto bg-[#F0EFEB] p-8" ref={previewRef}>
          <div className="mx-auto max-w-[210mm]">
            <ResumePreview data={resumeData} />
          </div>
        </div>
      </div>
    </div>
  );
}
