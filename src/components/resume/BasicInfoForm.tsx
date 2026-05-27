"use client";

import { BasicInfo } from "@/types/resume";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { User, Phone, Mail, MapPin, Globe, FileText } from "lucide-react";

interface BasicInfoFormProps {
  data: BasicInfo;
  onChange: (field: string, value: string) => void;
}

export function BasicInfoForm({ data, onChange }: BasicInfoFormProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-[#1A1A1A]">基本信息</h2>
        <p className="mt-1 text-sm text-[#6B7280]">填写您的基本联系信息和个人简介</p>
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
