"use client";

import { Project } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, FolderOpen, ArrowUp, ArrowDown } from "lucide-react";

interface ProjectFormProps {
  data: Project[];
  onChange: (index: number, field: string, value: string | string[]) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onReorder?: (index: number, direction: "up" | "down") => void;
}

export function ProjectForm({ data, onChange, onAdd, onRemove, onReorder }: ProjectFormProps) {
  const handleHighlightsChange = (index: number, value: string) => {
    const highlights = value
      .split("\n")
      .map((h) => h.trim())
      .filter((h) => h.length > 0);
    onChange(index, "highlights", highlights);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-[#1A1A1A]">项目经历</h2>
          <p className="mt-1 text-sm text-[#6B7280]">展示您的核心项目与成果</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="gap-1 border-[#2A6F6F] text-[#2A6F6F] hover:bg-[#2A6F6F] hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          添加
        </Button>
      </div>

      {data.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-[#6B7280]">
          <FolderOpen className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm">暂无项目经历，点击上方按钮添加</p>
        </div>
      )}

      {data.map((project, index) => (
        <Card key={project.id} className="p-4 border-[#E8E6E1] bg-[#FAFAF8] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#2A6F6F]">项目经历 #{index + 1}</span>
            <div className="flex items-center gap-1">
              {onReorder && index > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onReorder(index, "up")}
                  className="h-7 w-7 p-0 text-[#6B7280] hover:text-[#2A6F6F]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
              )}
              {onReorder && index < data.length - 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onReorder(index, "down")}
                  className="h-7 w-7 p-0 text-[#6B7280] hover:text-[#2A6F6F]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(index)}
                className="h-7 w-7 p-0 text-[#6B7280] hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">项目名称</Label>
              <Input
                value={project.name}
                onChange={(e) => onChange(index, "name", e.target.value)}
                placeholder="项目名称"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">担任角色</Label>
              <Input
                value={project.role}
                onChange={(e) => onChange(index, "role", e.target.value)}
                placeholder="项目负责人/核心开发"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">时间</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={project.startDate}
                  onChange={(e) => onChange(index, "startDate", e.target.value)}
                  placeholder="开始"
                  className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
                />
                <Input
                  value={project.endDate}
                  onChange={(e) => onChange(index, "endDate", e.target.value)}
                  placeholder="结束"
                  className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
                />
              </div>
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">项目描述</Label>
              <Textarea
                value={project.description}
                onChange={(e) => onChange(index, "description", e.target.value)}
                placeholder="简述项目背景、技术栈和您的贡献..."
                rows={3}
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] resize-none text-sm"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">项目亮点（每行一条）</Label>
              <Textarea
                value={project.highlights.join("\n")}
                onChange={(e) => handleHighlightsChange(index, e.target.value)}
                placeholder="主导完成核心模块重构，性能提升40%&#10;设计并实现自动化测试方案，覆盖率达90%"
                rows={3}
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] resize-none text-sm"
              />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
