"use client";

import { useState, useRef, useCallback } from "react";
import { ResumeModule, ModuleVisibility } from "@/types/resume";

const MODULE_LABELS: Record<ResumeModule, string> = {
  summary: "个人简介",
  workExperience: "工作经历",
  projects: "项目经历",
  education: "教育经历",
  skills: "技能特长",
};

interface ModuleSorterProps {
  order: ResumeModule[];
  visibility: ModuleVisibility;
  onOrderChange: (order: ResumeModule[]) => void;
  onVisibilityChange: (visibility: ModuleVisibility) => void;
}

export function ModuleSorter({ order, visibility, onOrderChange, onVisibilityChange }: ModuleSorterProps) {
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
      onOrderChange(newOrder);
      setDragIndex(null);
      setOverIndex(null);
      dragRef.current = null;
    },
    [order, onOrderChange]
  );

  const handleDragEnd = useCallback(() => {
    setDragIndex(null);
    setOverIndex(null);
    dragRef.current = null;
  }, []);

  const toggleVisibility = useCallback(
    (module: ResumeModule) => {
      onVisibilityChange({
        ...visibility,
        [module]: !visibility[module],
      });
    },
    [visibility, onVisibilityChange]
  );

  return (
    <div className="space-y-1">
      <p className="text-xs text-[#6B7280] mb-2">拖拽调整顺序，点击开关控制显隐</p>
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
            ${!visibility[module]
              ? "opacity-50 bg-[#F5F5F3] border-[#E8E6E1]"
              : dragIndex === index
                ? "opacity-50 bg-[#2A6F6F]/5 border-[#2A6F6F]/30"
                : overIndex === index
                  ? "bg-[#2A6F6F]/8 border-[#2A6F6F]/40 translate-y-0.5"
                  : "bg-white border-[#E8E6E1] hover:border-[#2A6F6F]/30 hover:bg-[#FAFAF8]"
            }
          `}
        >
          <span className="text-[#9CA3AF] text-[10px] select-none">&#9776;</span>
          <span className={`font-medium ${!visibility[module] ? "text-[#9CA3AF] line-through" : "text-[#1A1A1A]"}`}>
            {MODULE_LABELS[module]}
          </span>
          <span className="ml-auto text-[9px] text-[#B0AEA8]">{index + 1}</span>
          {/* Visibility toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleVisibility(module);
            }}
            className={`
              relative w-8 h-[18px] rounded-full transition-colors duration-200 shrink-0
              ${visibility[module] ? "bg-[#2A6F6F]" : "bg-[#D1D5DB]"}
            `}
          >
            <span
              className={`
                absolute top-[2px] w-[14px] h-[14px] rounded-full bg-white shadow-sm transition-transform duration-200
                ${visibility[module] ? "translate-x-[14px]" : "translate-x-[2px]"}
              `}
            />
          </button>
        </div>
      ))}
    </div>
  );
}
