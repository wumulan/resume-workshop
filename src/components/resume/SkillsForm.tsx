"use client";

import { useState, KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Plus, Wrench } from "lucide-react";

interface SkillsFormProps {
  data: string[];
  onChange: (skills: string[]) => void;
}

export function SkillsForm({ data, onChange }: SkillsFormProps) {
  const [inputValue, setInputValue] = useState("");

  const addSkill = () => {
    const skill = inputValue.trim();
    if (skill && !data.includes(skill)) {
      onChange([...data, skill]);
      setInputValue("");
    }
  };

  const removeSkill = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const suggestSkills = [
    "JavaScript",
    "TypeScript",
    "React",
    "Vue",
    "Node.js",
    "Python",
    "Java",
    "Go",
    "SQL",
    "Docker",
    "Kubernetes",
    "AWS",
    "Git",
    "Figma",
    "产品经理",
    "项目管理",
  ];

  const unaddedSuggestions = suggestSkills.filter((s) => !data.includes(s));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-[#1A1A1A]">技能特长</h2>
        <p className="mt-1 text-sm text-[#6B7280]">添加您的核心技能，按回车或点击添加</p>
      </div>

      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入技能名称"
          className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
        />
        <Button
          onClick={addSkill}
          variant="outline"
          size="sm"
          className="gap-1 border-[#2A6F6F] text-[#2A6F6F] hover:bg-[#2A6F6F] hover:text-white shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          添加
        </Button>
      </div>

      {data.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.map((skill, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="gap-1 bg-[#2A6F6F]/10 text-[#2A6F6F] hover:bg-[#2A6F6F]/20 px-3 py-1.5"
            >
              {skill}
              <button
                onClick={() => removeSkill(index)}
                className="ml-1 hover:text-red-500 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {data.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-[#6B7280]">
          <Wrench className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm">暂无技能，输入后按回车添加</p>
        </div>
      )}

      {unaddedSuggestions.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-[#6B7280]">快捷添加</Label>
          <div className="flex flex-wrap gap-2">
            {unaddedSuggestions.map((skill) => (
              <button
                key={skill}
                onClick={() => onChange([...data, skill])}
                className="rounded-full border border-dashed border-[#E8E6E1] px-3 py-1 text-xs text-[#6B7280] hover:border-[#2A6F6F] hover:text-[#2A6F6F] transition-colors"
              >
                + {skill}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
