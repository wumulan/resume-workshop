"use client";

import { useState, useRef, useCallback } from "react";
import { ResumeModule } from "@/types/resume";

const MODULE_LABELS: Record<ResumeModule, string> = {
  summary: "个人简介",
  workExperience: "工作经历",
  projects: "项目经历",
  education: "教育经历",
  skills: "技能特长",
};

interface ModuleSorterProps {
  order: ResumeModule[];
  onChange: (order: ResumeModule[]) => void;
}

export function ModuleSorter({ order, onChange }: ModuleSorterProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    setDragIndex(index);
    dragRef.current = index;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    setOverIndex(index);
  }, []);

  const handleDrop = useCallback(
    (dropIndex: number) => {
      if (dragRef.current === null || dragRef.current === dropIndex) {
        setDragIndex(null);
        setOverIndex(null);
        return;
      }
      const newOrder = [...order];
      const [moved] = newOrder.splice(dragRef.current, 1);
      newOrder.splice(dropIndex, 0, moved);
      onChange(newOrder);
      setDragIndex(null);
      setOverIndex(null);
      dragRef.current = null;
    },
    [order, onChange]
  );

  const handleDragEnd = useCallback(() => {
    setDragIndex(null);
    setOverIndex(null);
    dragRef.current = null;
  }, []);

  return (
    <div className="space-y-1">
      <p className="text-xs text-[#6B7280] mb-2">拖拽调整模块顺序</p>
      {order.map((module, index) => (
        <div
          key={module}
          draggable
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDrop={() => handleDrop(index)}
          onDragEnd={handleDragEnd}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-md text-xs cursor-grab active:cursor-grabbing
            transition-all duration-150 border
            ${dragIndex === index
              ? "opacity-50 bg-[#2A6F6F]/5 border-[#2A6F6F]/30"
              : overIndex === index
                ? "bg-[#2A6F6F]/8 border-[#2A6F6F]/40 translate-y-0.5"
                : "bg-white border-[#E8E6E1] hover:border-[#2A6F6F]/30 hover:bg-[#FAFAF8]"
            }
          `}
        >
          <span className="text-[#9CA3AF] text-[10px] select-none">&#9776;</span>
          <span className="text-[#1A1A1A] font-medium">{MODULE_LABELS[module]}</span>
          <span className="ml-auto text-[9px] text-[#B0AEA8]">{index + 1}</span>
        </div>
      ))}
    </div>
  );
}
