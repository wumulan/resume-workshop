"use client";

import { ResumeData } from "@/types/resume";
import { Mail, Phone, MapPin, Globe } from "lucide-react";

interface ResumePreviewProps {
  data: ResumeData;
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { basicInfo, education, workExperience, projects, skills } = data;
  const hasContent =
    basicInfo.name ||
    education.length > 0 ||
    workExperience.length > 0 ||
    projects.length > 0 ||
    skills.length > 0;

  if (!hasContent) {
    return (
      <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full flex items-center justify-center">
        <div className="text-center text-[#B0AEA8]">
          <div className="text-4xl mb-4 font-serif">&ldquo;</div>
          <p className="text-sm">在左侧填写信息，简历将在此实时预览</p>
        </div>
      </div>
    );
  }

  return (
    <div className="resume-paper bg-white shadow-lg aspect-[210/297] w-full p-10 text-[#1A1A1A] overflow-hidden">
      {/* Header - Name & Title */}
      <header className="mb-5">
        <h1 className="text-2xl font-bold tracking-wide text-[#1A1A1A] font-serif">
          {basicInfo.name || "您的姓名"}
        </h1>
        {basicInfo.title && (
          <p className="mt-1 text-sm text-[#2A6F6F] font-medium tracking-wider">
            {basicInfo.title}
          </p>
        )}

        {/* Contact Info */}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B7280]">
          {basicInfo.phone && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {basicInfo.phone}
            </span>
          )}
          {basicInfo.email && (
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {basicInfo.email}
            </span>
          )}
          {basicInfo.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {basicInfo.location}
            </span>
          )}
          {basicInfo.website && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              {basicInfo.website}
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="mt-3 h-px bg-[#2A6F6F]/30" />
      </header>

      {/* Summary */}
      {basicInfo.summary && (
        <section className="mb-4">
          <h2 className="section-title text-xs font-semibold uppercase tracking-widest text-[#2A6F6F] mb-2">
            个人简介
          </h2>
          <p className="text-xs leading-relaxed text-[#374151] whitespace-pre-line">
            {basicInfo.summary}
          </p>
        </section>
      )}

      {/* Work Experience */}
      {workExperience.length > 0 && (
        <section className="mb-4">
          <h2 className="section-title text-xs font-semibold uppercase tracking-widest text-[#2A6F6F] mb-2">
            工作经历
          </h2>
          <div className="space-y-3">
            {workExperience.map((work, index) => (
              <div key={index}>
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      {work.company || "公司名称"}
                    </span>
                    {work.position && (
                      <span className="text-xs text-[#6B7280]">{work.position}</span>
                    )}
                  </div>
                  <span className="text-xs text-[#9CA3AF] shrink-0">
                    {work.startDate}
                    {work.startDate && " - "}
                    {work.endDate}
                  </span>
                </div>
                {work.description && (
                  <div className="mt-1 text-xs leading-relaxed text-[#374151] whitespace-pre-line">
                    {work.description.split("\n").map((line, i) => (
                      <div key={i} className="flex gap-1.5">
                        <span className="text-[#2A6F6F] shrink-0 mt-px">&bull;</span>
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-4">
          <h2 className="section-title text-xs font-semibold uppercase tracking-widest text-[#2A6F6F] mb-2">
            项目经历
          </h2>
          <div className="space-y-3">
            {projects.map((project, index) => (
              <div key={index}>
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      {project.name || "项目名称"}
                    </span>
                    {project.role && (
                      <span className="text-xs text-[#6B7280]">{project.role}</span>
                    )}
                  </div>
                  <span className="text-xs text-[#9CA3AF] shrink-0">
                    {project.startDate}
                    {project.startDate && " - "}
                    {project.endDate}
                  </span>
                </div>
                {project.description && (
                  <p className="mt-1 text-xs leading-relaxed text-[#374151]">
                    {project.description}
                  </p>
                )}
                {project.highlights.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {project.highlights.map((highlight, i) => (
                      <div key={i} className="flex gap-1.5 text-xs leading-relaxed text-[#374151]">
                        <span className="text-[#D4940A] shrink-0 mt-px">&#9670;</span>
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-4">
          <h2 className="section-title text-xs font-semibold uppercase tracking-widest text-[#2A6F6F] mb-2">
            教育经历
          </h2>
          <div className="space-y-2">
            {education.map((edu, index) => (
              <div key={index}>
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      {edu.school || "学校名称"}
                    </span>
                    {edu.degree && (
                      <span className="text-xs text-[#6B7280]">
                        {edu.degree}
                        {edu.major && ` · ${edu.major}`}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#9CA3AF] shrink-0">
                    {edu.startDate}
                    {edu.startDate && " - "}
                    {edu.endDate}
                  </span>
                </div>
                {edu.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-[#374151]">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section>
          <h2 className="section-title text-xs font-semibold uppercase tracking-widest text-[#2A6F6F] mb-2">
            技能特长
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-block rounded-sm bg-[#2A6F6F]/8 px-2 py-0.5 text-xs text-[#2A6F6F] border border-[#2A6F6F]/15"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
