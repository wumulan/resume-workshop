"use client";

import { useRef } from "react";
import { BasicInfo } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail, MapPin, Globe, FileText, Camera, X } from "lucide-react";

interface BasicInfoFormProps {
  data: BasicInfo;
  onChange: (field: string, value: string) => void;
}

export function BasicInfoForm({ data, onChange }: BasicInfoFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) return; // 5MB limit

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === "string" && result.startsWith("data:")) {
        // Resize avatar via canvas to reduce localStorage size
        const img = document.createElement("img");
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            const maxSize = 150;
            canvas.width = maxSize;
            canvas.height = maxSize;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              onChange("avatar", result);
              return;
            }
            // Center crop to square
            const minDim = Math.min(img.naturalWidth, img.naturalHeight);
            const sx = (img.naturalWidth - minDim) / 2;
            const sy = (img.naturalHeight - minDim) / 2;
            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, maxSize, maxSize);
            const compressed = canvas.toDataURL("image/jpeg", 0.7);
            onChange("avatar", compressed);
          } catch {
            // Canvas tainted - use original data URL directly
            onChange("avatar", result);
          }
        };
        img.onerror = () => {
          // Image load failed - use original data URL directly
          onChange("avatar", result);
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
    // Reset input so the same file can be re-selected
    e.target.value = "";
  };

  const removeAvatar = () => {
    onChange("avatar", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-[#1A1A1A]">基本信息</h2>
        <p className="mt-1 text-sm text-[#6B7280]">填写您的基本联系信息和个人简介</p>
      </div>

      {/* Avatar upload */}
      <div className="flex items-center gap-4">
        <div className="relative group">
          <div
            className="w-16 h-16 rounded-full border-2 border-dashed border-[#E8E6E1] bg-[#FAFAF8] flex items-center justify-center overflow-hidden hover:border-[#2A6F6F]/50 transition-colors"
          >
            {data.avatar ? (
              <img src={data.avatar} alt="头像" className="w-full h-full object-cover" />
            ) : (
              <User className="w-6 h-6 text-[#B0AEA8]" />
            )}
          </div>
          {data.avatar && (
            <button
              onClick={(e) => { e.stopPropagation(); removeAvatar(); }}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center shadow-sm hover:bg-[#DC2626] transition-colors z-10"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4 text-white opacity-0 group-hover:opacity-80 transition-opacity" />
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-[#1A1A1A]">头像</p>
          <p className="text-xs text-[#9CA3AF]">点击上传，支持 JPG/PNG，5MB 以内</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarUpload}
          className="sr-only"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-2">
          <Label htmlFor="name" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <User className="h-3.5 w-3.5 text-[#2A6F6F]" />
            姓名
          </Label>
          <Input
            id="name"
            value={data.name}
            onChange={(e) => onChange("name", e.target.value)}
            placeholder="请输入姓名"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="col-span-2 space-y-2">
          <Label htmlFor="title" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <FileText className="h-3.5 w-3.5 text-[#2A6F6F]" />
            职位头衔
          </Label>
          <Input
            id="title"
            value={data.title}
            onChange={(e) => onChange("title", e.target.value)}
            placeholder="如：高级前端工程师"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <Phone className="h-3.5 w-3.5 text-[#2A6F6F]" />
            电话
          </Label>
          <Input
            id="phone"
            value={data.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            placeholder="138-0000-0000"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <Mail className="h-3.5 w-3.5 text-[#2A6F6F]" />
            邮箱
          </Label>
          <Input
            id="email"
            type="email"
            value={data.email}
            onChange={(e) => onChange("email", e.target.value)}
            placeholder="name@example.com"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <MapPin className="h-3.5 w-3.5 text-[#2A6F6F]" />
            所在地
          </Label>
          <Input
            id="location"
            value={data.location}
            onChange={(e) => onChange("location", e.target.value)}
            placeholder="北京市"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="website" className="flex items-center gap-1.5 text-sm text-[#1A1A1A]">
            <Globe className="h-3.5 w-3.5 text-[#2A6F6F]" />
            个人网站
          </Label>
          <Input
            id="website"
            value={data.website}
            onChange={(e) => onChange("website", e.target.value)}
            placeholder="https://yoursite.com"
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F]"
          />
        </div>

        <div className="col-span-2 space-y-2">
          <Label htmlFor="summary" className="text-sm text-[#1A1A1A]">个人简介</Label>
          <Textarea
            id="summary"
            value={data.summary}
            onChange={(e) => onChange("summary", e.target.value)}
            placeholder="简要描述您的职业背景、核心优势与职业目标..."
            rows={4}
            className="border-[#E8E6E1] focus:border-[#2A6F6F] focus:ring-[#2A6F6F] resize-none"
          />
        </div>
      </div>
    </div>
  );
}
