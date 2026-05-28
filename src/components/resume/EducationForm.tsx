"use client";

import { Education } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, GraduationCap, ArrowUp, ArrowDown } from "lucide-react";

interface EducationFormProps {
  data: Education[];
  onChange: (index: number, field: string, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onReorder: (index: number, direction: "up" | "down") => void;
}

export function EducationForm({ data, onChange, onAdd, onRemove, onReorder }: EducationFormProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-[#1A1A1A]">教育经历</h2>
          <p className="mt-1 text-sm text-[#6B7280]">添加您的学历背景</p>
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
          <GraduationCap className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm">暂无教育经历，点击上方按钮添加</p>
        </div>
      )}

      {data.map((edu, index) => (
        <Card key={edu.id} className="p-4 border-[#E8E6E1] bg-[#FAFAF8] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#2A6F6F]">教育经历 #{index + 1}</span>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onReorder(index, "up")}
                disabled={index === 0}
                className="h-7 w-7 p-0 text-[#6B7280] hover:text-[#2A6F6F] disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onReorder(index, "down")}
                disabled={index === data.length - 1}
                className="h-7 w-7 p-0 text-[#6B7280] hover:text-[#2A6F6F] disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </Button>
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
              <Label className="text-xs text-[#1A1A1A]">学校</Label>
              <Input
                value={edu.school}
                onChange={(e) => onChange(index, "school", e.target.value)}
                placeholder="学校名称"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">学位</Label>
              <Input
                value={edu.degree}
                onChange={(e) => onChange(index, "degree", e.target.value)}
                placeholder="本科/硕士/博士"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">专业</Label>
              <Input
                value={edu.major}
                onChange={(e) => onChange(index, "major", e.target.value)}
                placeholder="专业名称"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">开始时间</Label>
              <Input
                value={edu.startDate}
                onChange={(e) => onChange(index, "startDate", e.target.value)}
                placeholder="2019.09"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">结束时间</Label>
              <Input
                value={edu.endDate}
                onChange={(e) => onChange(index, "endDate", e.target.value)}
                placeholder="2023.06"
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] h-9 text-sm"
              />
            </div>

            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs text-[#1A1A1A]">描述</Label>
              <Textarea
                value={edu.description}
                onChange={(e) => onChange(index, "description", e.target.value)}
                placeholder="GPA、荣誉、主修课程等..."
                rows={2}
                className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] resize-none text-sm"
              />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
