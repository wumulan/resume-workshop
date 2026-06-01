"use client";

import { ResumeData, ResumeModule, ModuleVisibility, TemplateType } from "@/types/resume";

interface ResumePreviewProps {
  data: ResumeData;
  paperRef?: React.Ref<HTMLDivElement>;
}

function PaperWrapper({ children, paperRef }: { children: React.ReactNode; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} className="resume-paper bg-white shadow-lg aspect-[210/297] w-full flex items-center justify-center">
      {children}
    </div>
  );
}

export function ResumePreview({ data, paperRef }: ResumePreviewProps) {
  const { basicInfo, education, workExperience, projects, skills, moduleOrder, moduleVisibility, template } = data;

  const hasContent =
    basicInfo.name ||
    education.length > 0 ||
    workExperience.length > 0 ||
    projects.length > 0 ||
    skills.length > 0 ||
    basicInfo.summary;

  if (!hasContent) {
    return (
      <PaperWrapper paperRef={paperRef}>
        <div className="text-center text-[#B0AEA8]">
          <div className="text-5xl mb-4 font-serif opacity-40">&ldquo;</div>
          <p className="text-sm">在左侧填写信息，简历将在此实时预览</p>
          <p className="text-xs mt-2 opacity-60">支持模板切换与模块排序</p>
        </div>
      </PaperWrapper>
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
    .filter((m) => moduleVisibility[m] && sectionMap[m] !== null)
    .map((m) => sectionMap[m]);

  if (template === "modern") return <ModernTemplate basicInfo={basicInfo} sections={orderedSections} paperRef={paperRef} />;
  if (template === "minimal") return <MinimalTemplate basicInfo={basicInfo} sections={orderedSections} paperRef={paperRef} />;
  if (template === "professional") return <ProfessionalTemplate basicInfo={basicInfo} sections={orderedSections} paperRef={paperRef} />;
  if (template === "elegant") return <ElegantTemplate basicInfo={basicInfo} sections={orderedSections} paperRef={paperRef} />;
  return <ClassicTemplate basicInfo={basicInfo} sections={orderedSections} paperRef={paperRef} />;
}

/* ==================== 共享模块渲染 ==================== */

function SectionTitle({ children, template }: { children: React.ReactNode; template: TemplateType }) {
  if (template === "modern") {
    return (
      <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8E6E1] mb-2 pb-1 border-b border-[#3A3A3A]">
        {children}
      </h2>
    );
  }
  if (template === "minimal") {
    return (
      <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#1A1A1A] mb-2">
        {children}
      </h2>
    );
  }
  if (template === "professional") {
    return (
      <h2 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1A365D] mb-2 flex items-center gap-1.5">
        <span className="inline-block w-4 h-[2px] bg-[#1A365D]" />
        {children}
      </h2>
    );
  }
  if (template === "elegant") {
    return (
      <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B6F47] mb-2 text-center">
        {children}
      </h2>
    );
  }
  return (
    <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#2A6F6F] mb-2 flex items-center gap-1.5">
      <span className="inline-block w-4 h-[2px] bg-[#2A6F6F]" />
      {children}
    </h2>
  );
}

function renderSummary(summary: string, template: TemplateType) {
  return (
    <section className="mb-3" key="summary">
      <SectionTitle template={template}>个人简介</SectionTitle>
      <p className={`text-[10px] leading-[1.7] whitespace-pre-line ${template === "modern" ? "text-[#C8C8C8]" : template === "professional" ? "text-[#374151]" : template === "elegant" ? "text-[#5A4A3A]" : "text-[#374151]"}`}>
        {summary}
      </p>
    </section>
  );
}

function renderWorkExperience(workExperience: ResumeData["workExperience"], template: TemplateType) {
  return (
    <section className="mb-3" key="workExperience">
      <SectionTitle template={template}>工作经历</SectionTitle>
      <div className="space-y-2">
        {workExperience.map((work, index) => (
          <div key={index}>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <span className={`text-[10px] font-semibold ${template === "modern" ? "text-white" : template === "professional" ? "text-[#1A365D]" : template === "elegant" ? "text-[#3D2B1F]" : "text-[#1A1A1A]"}`}>
                  {work.company || "公司名称"}
                </span>
                {work.position && (
                  <span className={`text-[9px] ml-1 ${template === "modern" ? "text-[#8AB8B8]" : template === "professional" ? "text-[#4A7AB5]" : template === "elegant" ? "text-[#8B6F47]" : "text-[#2A6F6F]"}`}>
                    {work.position}
                  </span>
                )}
              </div>
              <span className={`text-[8px] shrink-0 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {work.startDate}{work.startDate && " – "}{work.endDate}
              </span>
            </div>
            {work.description && (
              <div className={`mt-1 text-[9px] leading-[1.7] whitespace-pre-line ${template === "modern" ? "text-[#B0B0B0]" : template === "elegant" ? "text-[#5A4A3A]" : "text-[#374151]"}`}>
                {work.description.split("\n").map((line, i) => (
                  <div key={i} className="flex gap-1.5">
                    <span className="shrink-0 mt-[4px] text-[5px] text-[#2A6F6F]">&#9679;</span>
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

function renderProjects(projects: ResumeData["projects"], template: TemplateType) {
  return (
    <section className="mb-3" key="projects">
      <SectionTitle template={template}>项目经历</SectionTitle>
      <div className="space-y-2">
        {projects.map((project, index) => (
          <div key={index}>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <span className={`text-[10px] font-semibold ${template === "modern" ? "text-white" : template === "professional" ? "text-[#1A365D]" : template === "elegant" ? "text-[#3D2B1F]" : "text-[#1A1A1A]"}`}>
                  {project.name || "项目名称"}
                </span>
                {project.role && (
                  <span className={`text-[9px] ml-1 ${template === "modern" ? "text-[#8AB8B8]" : template === "professional" ? "text-[#4A7AB5]" : template === "elegant" ? "text-[#8B6F47]" : "text-[#2A6F6F]"}`}>
                    {project.role}
                  </span>
                )}
              </div>
              <span className={`text-[8px] shrink-0 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {project.startDate}{project.startDate && " – "}{project.endDate}
              </span>
            </div>
            {project.description && (
              <p className={`mt-0.5 text-[9px] leading-[1.7] ${template === "modern" ? "text-[#B0B0B0]" : template === "elegant" ? "text-[#5A4A3A]" : "text-[#374151]"}`}>
                {project.description}
              </p>
            )}
            {project.highlights.length > 0 && (
              <div className="mt-0.5 space-y-0.5">
                {project.highlights.map((highlight, i) => (
                  <div key={i} className="flex gap-1.5 text-[9px] leading-[1.7]">
                    <span className="text-[#D4940A] shrink-0 mt-[4px] text-[5px]">&#9670;</span>
                    <span className={template === "modern" ? "text-[#B0B0B0]" : template === "elegant" ? "text-[#5A4A3A]" : "text-[#374151]"}>{highlight}</span>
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

function renderEducation(education: ResumeData["education"], template: TemplateType) {
  return (
    <section className="mb-3" key="education">
      <SectionTitle template={template}>教育经历</SectionTitle>
      <div className="space-y-1.5">
        {education.map((edu, index) => (
          <div key={index}>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <span className={`text-[10px] font-semibold ${template === "modern" ? "text-white" : template === "professional" ? "text-[#1A365D]" : template === "elegant" ? "text-[#3D2B1F]" : "text-[#1A1A1A]"}`}>
                  {edu.school || "学校名称"}
                </span>
                {edu.degree && (
                  <span className={`text-[9px] ml-1 ${template === "modern" ? "text-[#8AB8B8]" : template === "professional" ? "text-[#4A7AB5]" : template === "elegant" ? "text-[#8B6F47]" : "text-[#6B7280]"}`}>
                    {edu.degree}{edu.major && ` · ${edu.major}`}
                  </span>
                )}
              </div>
              <span className={`text-[8px] shrink-0 ${template === "modern" ? "text-[#888]" : "text-[#9CA3AF]"}`}>
                {edu.startDate}{edu.startDate && " – "}{edu.endDate}
              </span>
            </div>
            {edu.description && (
              <p className={`mt-0.5 text-[9px] leading-[1.7] ${template === "modern" ? "text-[#B0B0B0]" : template === "elegant" ? "text-[#5A4A3A]" : "text-[#374151]"}`}>
                {edu.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function renderSkills(skills: string[], template: TemplateType) {
  if (template === "modern") {
    return (
      <section className="mb-3" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <div className="flex flex-wrap gap-1">
          {skills.map((skill, index) => (
            <span key={index} className="inline-block rounded-sm bg-[#2A6F6F]/80 px-1.5 py-0.5 text-[8px] text-white">
              {skill}
            </span>
          ))}
        </div>
      </section>
    );
  }
  if (template === "minimal") {
    return (
      <section className="mb-3" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <p className="text-[9px] leading-[1.7] text-[#374151]">
          {skills.join("  /  ")}
        </p>
      </section>
    );
  }
  if (template === "professional") {
    return (
      <section className="mb-3" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <div className="flex flex-wrap gap-1">
          {skills.map((skill, index) => (
            <span key={index} className="inline-block rounded-sm bg-[#1A365D]/8 px-1.5 py-0.5 text-[8px] text-[#1A365D] border border-[#1A365D]/15">
              {skill}
            </span>
          ))}
        </div>
      </section>
    );
  }
  if (template === "elegant") {
    return (
      <section className="mb-3" key="skills">
        <SectionTitle template={template}>技能特长</SectionTitle>
        <p className="text-[9px] leading-[1.7] text-[#5A4A3A] text-center">
          {skills.join("  ·  ")}
        </p>
      </section>
    );
  }
  return (
    <section className="mb-3" key="skills">
      <SectionTitle template={template}>技能特长</SectionTitle>
      <div className="flex flex-wrap gap-1">
        {skills.map((skill, index) => (
          <span key={index} className="inline-block rounded-sm bg-[#2A6F6F]/8 px-1.5 py-0.5 text-[8px] text-[#2A6F6F] border border-[#2A6F6F]/15">
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ==================== Avatar helper ==================== */

function Avatar({ src, size = 48, className = "" }: { src: string; size?: number; className?: string }) {
  if (!src) return null;
  return (
    <img
      data-avatar-export="true"
      src={src}
      alt="头像"
      className={`rounded-full object-cover shrink-0 ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}

/* ==================== 经典模板 ==================== */

function ClassicTemplate({ basicInfo, sections, paperRef }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[]; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#1A1A1A] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-[#2A6F6F] px-7 pt-7 pb-5 shrink-0">
        <div className="flex items-center gap-4">
          {basicInfo.avatar && <Avatar src={basicInfo.avatar} size={52} className="border-2 border-white/30" />}
          <div className="min-w-0">
            <h1 className="text-[20px] font-bold tracking-wide text-white font-serif truncate">
              {basicInfo.name || "您的姓名"}
            </h1>
            {basicInfo.title && (
              <p className="mt-0.5 text-[11px] text-[#B8D8D8] font-medium tracking-wider">
                {basicInfo.title}
              </p>
            )}
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[9px] text-[#8AB8B8]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
      </div>
      {/* Body - scrollable content within A4 ratio */}
      <div className="flex-1 px-7 pt-5 pb-6 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 现代模板（深色侧栏） ==================== */

function ModernTemplate({ basicInfo, sections, paperRef }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[]; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} id="resume-paper" className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#E0E0E0] overflow-hidden flex">
      {/* Sidebar */}
      <div className="w-[35%] bg-[#1E1E1E] px-4 pt-7 pb-6 flex flex-col overflow-hidden">
        {basicInfo.avatar && (
          <div className="mb-3 flex justify-center">
            <Avatar src={basicInfo.avatar} size={56} className="border-2 border-[#2A6F6F]/50" />
          </div>
        )}
        <h1 className="text-[18px] font-bold tracking-wide text-white font-serif leading-tight text-center">
          {basicInfo.name || "您的姓名"}
        </h1>
        {basicInfo.title && (
          <p className="mt-1 text-[10px] text-[#8AB8B8] font-medium text-center">
            {basicInfo.title}
          </p>
        )}
        <div className="mt-4 space-y-1.5 text-[9px] text-[#999]">
          {basicInfo.phone && (
            <div className="flex items-start gap-1.5">
              <span className="text-[#2A6F6F] mt-px text-[7px]">&#9742;</span>
              <span>{basicInfo.phone}</span>
            </div>
          )}
          {basicInfo.email && (
            <div className="flex items-start gap-1.5">
              <span className="text-[#2A6F6F] mt-px text-[7px]">&#9993;</span>
              <span className="break-all">{basicInfo.email}</span>
            </div>
          )}
          {basicInfo.location && (
            <div className="flex items-start gap-1.5">
              <span className="text-[#2A6F6F] mt-px text-[7px]">&#9906;</span>
              <span>{basicInfo.location}</span>
            </div>
          )}
          {basicInfo.website && (
            <div className="flex items-start gap-1.5">
              <span className="text-[#2A6F6F] mt-px text-[7px]">&#9741;</span>
              <span className="break-all">{basicInfo.website}</span>
            </div>
          )}
        </div>
        <div className="mt-auto pt-3">
          <div className="h-px bg-[#2A6F6F]/40" />
        </div>
      </div>
      {/* Main content */}
      <div className="flex-1 px-5 pt-7 pb-6 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 简约模板 ==================== */

function MinimalTemplate({ basicInfo, sections, paperRef }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[]; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} id="resume-paper" className="resume-paper bg-white shadow-lg aspect-[210/297] w-full px-7 pt-7 pb-6 text-[#1A1A1A] overflow-hidden flex flex-col">
      {/* Header - clean centered */}
      <div className="text-center mb-4 pb-4 border-b border-[#E8E6E1] shrink-0">
        <div className="flex items-center justify-center gap-3">
          {basicInfo.avatar && <Avatar src={basicInfo.avatar} size={44} />}
          <div>
            <h1 className="text-[20px] font-light tracking-[0.15em] text-[#1A1A1A]">
              {basicInfo.name || "您的姓名"}
            </h1>
            {basicInfo.title && (
              <p className="mt-0.5 text-[10px] text-[#6B7280] tracking-[0.1em]">
                {basicInfo.title}
              </p>
            )}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[9px] text-[#9CA3AF]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
      </div>
      {/* Body */}
      <div className="flex-1 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 商务模板 ==================== */

function ProfessionalTemplate({ basicInfo, sections, paperRef }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[]; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} id="resume-paper" className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#1A1A1A] overflow-hidden flex flex-col">
      {/* Header - navy blue top band */}
      <div className="bg-[#1A365D] px-7 pt-6 pb-4 shrink-0">
        <div className="flex items-center gap-4">
          {basicInfo.avatar && <Avatar src={basicInfo.avatar} size={48} className="border-2 border-white/30" />}
          <div className="min-w-0 flex-1">
            <h1 className="text-[20px] font-bold tracking-wide text-white truncate">
              {basicInfo.name || "您的姓名"}
            </h1>
            {basicInfo.title && (
              <p className="mt-0.5 text-[10px] text-[#93B5E1] font-medium tracking-wider">
                {basicInfo.title}
              </p>
            )}
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[9px] text-[#93B5E1]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
      </div>
      {/* Accent line */}
      <div className="h-[3px] bg-[#D4940A] shrink-0" />
      {/* Body */}
      <div className="flex-1 px-7 pt-5 pb-6 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}

/* ==================== 雅致模板 ==================== */

function ElegantTemplate({ basicInfo, sections, paperRef }: { basicInfo: ResumeData["basicInfo"]; sections: React.ReactNode[]; paperRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={paperRef} id="resume-paper" className="resume-paper bg-white shadow-lg aspect-[210/297] w-full text-[#1A1A1A] overflow-hidden flex flex-col">
      {/* Header - elegant centered with decorative borders */}
      <div className="px-7 pt-7 pb-4 shrink-0">
        <div className="flex items-center justify-center gap-3">
          {basicInfo.avatar && <Avatar src={basicInfo.avatar} size={48} className="border-2 border-[#D4C5A9]" />}
          <div className="text-center">
            <h1 className="text-[22px] font-serif tracking-[0.2em] text-[#3D2B1F]">
              {basicInfo.name || "您的姓名"}
            </h1>
            {basicInfo.title && (
              <p className="mt-0.5 text-[10px] text-[#8B6F47] tracking-[0.15em] font-medium">
                {basicInfo.title}
              </p>
            )}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[9px] text-[#8B7355]">
          {basicInfo.phone && <span>{basicInfo.phone}</span>}
          {basicInfo.email && <span>{basicInfo.email}</span>}
          {basicInfo.location && <span>{basicInfo.location}</span>}
          {basicInfo.website && <span>{basicInfo.website}</span>}
        </div>
        {/* Decorative divider */}
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-px bg-[#D4C5A9]" />
          <div className="w-1.5 h-1.5 rotate-45 bg-[#8B6F47]" />
          <div className="flex-1 h-px bg-[#D4C5A9]" />
        </div>
      </div>
      {/* Body */}
      <div className="flex-1 px-7 pb-6 overflow-hidden">
        {sections}
      </div>
    </div>
  );
}
