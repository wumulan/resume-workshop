"use client";

import { ResumeData, ResumeModule } from "@/types/resume";

interface ResumePreviewProps {
  data: ResumeData;
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { basicInfo, education, workExperience, projects, skills, moduleOrder, template } = data;

  const hasContent =
    basicInfo.name ||
    education.length > 0 ||
    workExperience.length > 0 ||
    projects.length > 0 ||
    skills.length > 0 ||
    basicInfo.summary;

  if (!hasContent) {
    return (
      <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full flex items-center justify-center">
        <div className="text-center text-[#B0AEA8]">
          <div className="text-5xl mb-4 font-serif opacity-40">&ldquo;</div>
          <p className="text-sm">在左侧填写信息，简历将在此实时预览</p>
          <p className="text-xs mt-2 opacity-60">支持模板切换与模块排序</p>
        </div>
      </div>
    );
  }

  const sectionMap: Record<ResumeModule, React.ReactNode> = {
    summary: basicInfo.summary ? renderSummary(basicInfo.summary, template) : null,
    workExperience: workExperience.length > 0 ? renderWorkExperience(workExperience, template) : null,
    projects: projects.length > 0 ? renderProjects(projects, template) : null,
    education: education.length > 0 ? renderEducation(education, template) : null,
    skills: skills.length > 0 ? renderSkills(skills, template) : null,
  };

  const orderedSections = moduleOrder
    .filter((m) => sectionMap[m] !== null)
    .map((m) => sectionMap[m]);

  if (template === "modern") return <ModernTemplate basicInfo={basicInfo} sections={orderedSections} />;
  if (template === "minimal") return <MinimalTemplate basicInfo={basicInfo} sections={orderedSections} />;
  return <ClassicTemplate basicInfo={basicInfo} sections={orderedSections} />;
}

/* ==================== 共享模块渲染 ==================== */

function SectionTitle({ children, template }: { children: React.ReactNode; template: string }) {
  if (template === "modern") {
    return (
      <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8E6E1] mb-2.5 pb-1.5 border-b border-[#3A3A3A]">
        {children}
      </h2>
    );
  }
  if (template === "minimal") {
    return (
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1A1A1A] mb-2.5">
        {children}
      </h2>
    );
  }
  return (
    <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#2A6F6F] mb-2.5 flex items-center gap-2">
      <span className="inline-block w-5 h-[2px] bg-[#2A6F6F]" />
      {children}
    </h2>
  );
}

function renderSummary(summary: string, template: string) {
  return (
    <section className="mb-5" key="summary">
      <SectionTitle template={template}>个人简介</SectionTitle>
      <p className={`text-[11px] leading-[1.8] whitespace-pre-line ${template === "modern" ? "text-[#C8C8C8]" : "text-[#374151]"}`}>
        {summary}
      </p>
    </section>
  );
}

function renderWorkExperience(workExperience: ResumeData["workExperience"], template: string) {
  return (
    <section className="mb-5" key="workExperience">
      <SectionTitle template={template}>工作经历</SectionTitle>
      <div className="space-y-3.5">
        {workExperience.map((work, index) => (
          <div key={index}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-[12px] font-semibold ${template === "modern" ? "text-white" : "text-[#1A1A1A]"}`}>
                  {work.company || "公司名称"}
                </span>
                {work.position && (
                  <span className={`text-[11px] ml-1.5 ${template === "modern" ? "text-[#8AB8B8]" : "text-[#2A6F6F]"}`}>
                    {work.position}
                  </span>
                )}
              </div>
              <span className={`text-[10px] shrink-0 mt-0.5 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {work.startDate}{work.startDate && " – "}{work.endDate}
              </span>
            </div>
            {work.description && (
              <div className={`mt-1.5 text-[11px] leading-[1.8] whitespace-pre-line ${template === "modern" ? "text-[#B0B0B0]" : "text-[#374151]"}`}>
                {work.description.split("\n").map((line, i) => (
                  <div key={i} className="flex gap-2">
                    <span className={`shrink-0 mt-[5px] text-[8px] ${template === "modern" ? "text-[#2A6F6F]" : "text-[#2A6F6F]"}`}>&#9679;</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderProjects(projects: ResumeData["projects"], template: string) {
  return (
    <section className="mb-5" key="projects">
      <SectionTitle template={template}>项目经历</SectionTitle>
      <div className="space-y-3.5">
        {projects.map((project, index) => (
          <div key={index}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-[12px] font-semibold ${template === "modern" ? "text-white" : "text-[#1A1A1A]"}`}>
                  {project.name || "项目名称"}
                </span>
                {project.role && (
                  <span className={`text-[11px] ml-1.5 ${template === "modern" ? "text-[#8AB8B8]" : "text-[#2A6F6F]"}`}>
                    {project.role}
                  </span>
                )}
              </div>
              <span className={`text-[10px] shrink-0 mt-0.5 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {project.startDate}{project.startDate && " – "}{project.endDate}
              </span>
            </div>
            {project.description && (
              <p className={`mt-1 text-[11px] leading-[1.8] ${template === "modern" ? "text-[#B0B0B0]" : "text-[#374151]"}`}>
                {project.description}
              </p>
            )}
            {project.highlights.length > 0 && (
              <div className="mt-1.5 space-y-0.5">
                {project.highlights.map((highlight, i) => (
                  <div key={i} className="flex gap-2 text-[11px] leading-[1.8]">
                    <span className="text-[#D4940A] shrink-0 mt-[5px] text-[7px]">&#9670;</span>
                    <span className={template === "modern" ? "text-[#B0B0B0]" : "text-[#374151]"}>{highlight}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderEducation(education: ResumeData["education"], template: string) {
  return (
    <section className="mb-5" key="education">
      <SectionTitle template={template}>教育经历</SectionTitle>
      <div className="space-y-2.5">
        {education.map((edu, index) => (
          <div key={index}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-[12px] font-semibold ${template === "modern" ? "text-white" : "text-[#1A1A1A]"}`}>
                  {edu.school || "学校名称"}
                </span>
                {edu.degree && (
                  <span className={`text-[11px] ml-1.5 ${template === "modern" ? "text-[#8AB8B8]" : "text-[#6B7280]"}`}>
                    {edu.degree}{edu.major && ` · ${edu.major}`}
                  </span>
                )}
              </div>
              <span className={`text-[10px] shrink-0 mt-0.5 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {edu.startDate}{edu.startDate && " – "}{edu.endDate}
              </span>
            </div>
            {edu.description && (
              <p className={`mt-0.5 text-[11px] leading-[1.8] ${template === "modern" ? "text-[#B0B0B0]" : "text-[#374151]"}`}>
                {edu.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderSkills(skills: string[], template: string) {
  if (template === "modern") {
    return (
      <section className="mb-5" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill, index) => (
            <span key={index} className="inline-block rounded-sm bg-[#2A6F6F]/80 px-2 py-0.5 text-[10px] text-white">
              {skill}
            </span>
          ))}
        </div>
      </section>
    );
  }
  if (template === "minimal") {
    return (
      <section className="mb-5" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <p className="text-[11px] leading-[1.8] text-[#374151]">
          {skills.join("  /  ")}
        </p>
      </section>
    );
  }
  return (
    <section className="mb-5" key="skills">
      <SectionTitle template={template}>技能特长</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill, index) => (
          <span key={index} className="inline-block rounded-sm bg-[#2A6F6F]/8 px-2 py-0.5 text-[10px] text-[#2A6F6F] border border-[#2A6F6F]/15">
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ==================== 经典模板 ==================== */

function ClassicTemplate({ basicInfo, sections }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[] }) {
  return (
    <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#1A1A1A] overflow-hidden">
      {/* Header */}
      <div className="bg-[#2A6F6F] px-8 pt-8 pb-6">
        <h1 className="text-[22px] font-bold tracking-wide text-white font-serif">
          {basicInfo.name || "您的姓名"}
        </h1>
        {basicInfo.title && (
          <p className="mt-1 text-[12px] text-[#B8D8D8] font-medium tracking-wider">
            {basicInfo.title}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[#8AB8B8]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
      </div>
      {/* Body */}
      <div className="px-8 pt-6 pb-8">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 现代模板（深色侧栏） ==================== */

function ModernTemplate({ basicInfo, sections }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[] }) {
  return (
    <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#E0E0E0] overflow-hidden flex">
      {/* Sidebar */}
      <div className="w-[35%] bg-[#1E1E1E] px-5 pt-8 pb-8 flex flex-col">
        <h1 className="text-[20px] font-bold tracking-wide text-white font-serif leading-tight">
          {basicInfo.name || "您的姓名"}
        </h1>
        {basicInfo.title && (
          <p className="mt-1.5 text-[11px] text-[#8AB8B8] font-medium">
            {basicInfo.title}
          </p>
        )}
        <div className="mt-5 space-y-2 text-[10px] text-[#999]">
          {basicInfo.phone && (
            <div className="flex items-start gap-2">
              <span className="text-[#2A6F6F] mt-px text-[8px]">&#9742;</span>
              <span>{basicInfo.phone}</span>
            </div>
          )}
          {basicInfo.email && (
            <div className="flex items-start gap-2">
              <span className="text-[#2A6F6F] mt-px text-[8px]">&#9993;</span>
              <span>{basicInfo.email}</span>
            </div>
          )}
          {basicInfo.location && (
            <div className="flex items-start gap-2">
              <span className="text-[#2A6F6F] mt-px text-[8px]">&#9906;</span>
              <span>{basicInfo.location}</span>
            </div>
          )}
          {basicInfo.website && (
            <div className="flex items-start gap-2">
              <span className="text-[#2A6F6F] mt-px text-[8px]">&#9741;</span>
              <span className="break-all">{basicInfo.website}</span>
            </div>
          )}
        </div>
        {/* Sidebar decoration line */}
        <div className="mt-auto pt-4">
          <div className="h-px bg-[#2A6F6F]/40" />
        </div>
      </div>
      {/* Main content */}
      <div className="flex-1 px-6 pt-8 pb-8 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 简约模板 ==================== */

function MinimalTemplate({ basicInfo, sections }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[] }) {
  return (
    <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full px-8 pt-8 pb-8 text-[#1A1A1A] overflow-hidden">
      {/* Header - clean centered */}
      <div className="text-center mb-5 pb-5 border-b border-[#E8E6E1]">
        <h1 className="text-[22px] font-light tracking-[0.15em] text-[#1A1A1A]">
          {basicInfo.name || "您的姓名"}
        </h1>
        {basicInfo.title && (
          <p className="mt-1 text-[11px] text-[#6B7280] tracking-[0.1em]">
            {basicInfo.title}
          </p>
        )}
        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[10px] text-[#9CA3AF]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
      </div>
      {/* Body */}
      {sections}
    </div>
  );
}
