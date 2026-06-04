"use client";

import { useState } from "react";
import { ResumeVersion, ResumeData, deleteVersion, getVersionLimit, setVersionLimit } from "@/types/resume";

interface VersionManagerProps {
  versions: ResumeVersion[];
  currentData: ResumeData;
  previewVersionId: string | null;
  onRollback: (data: ResumeData) => void;
  onPreview: (data: ResumeData | null, versionId: string | null) => void;
  onSaveVersion: (note: string) => void;
  onVersionsChange: () => void;
}

function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "刚刚";
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;

  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function getSourceLabel(source: ResumeVersion["source"]): string {
  switch (source) {
    case "manual":
      return "手动保存";
    case "ai":
      return "AI优化";
    case "auto":
      return "自动保存";
    default:
      return "保存";
  }
}

function getSourceColor(source: ResumeVersion["source"]): string {
  switch (source) {
    case "manual":
      return "bg-[#2A6F6F]/10 text-[#2A6F6F]";
    case "ai":
      return "bg-[#D4940A]/10 text-[#D4940A]";
    case "auto":
      return "bg-[#9CA3AF]/10 text-[#6B7280]";
    default:
      return "bg-[#E8E6E1] text-[#6B7280]";
  }
}

export function VersionManager({ versions, currentData, previewVersionId, onRollback, onPreview, onSaveVersion, onVersionsChange }: VersionManagerProps) {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [limit, setLimit] = useState(getVersionLimit());
  const [showLimitEditor, setShowLimitEditor] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleDelete = (id: string) => {
    deleteVersion(id);
    onVersionsChange();
    setConfirmDelete(null);
  };

  const handleLimitChange = (newLimit: number) => {
    setVersionLimit(newLimit);
    setLimit(newLimit);
    setShowLimitEditor(false);
  };

  const handleSaveClick = () => {
    setSaveNote("");
    setShowSaveDialog(true);
  };

  const handleConfirmSave = () => {
    onSaveVersion(saveNote.trim());
    setShowSaveDialog(false);
    setSaveNote("");
  };

  const hasChanges = versions.length > 0 && JSON.stringify(currentData) !== JSON.stringify(versions[0]?.data);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-[#1A1A1A]">版本管理</h3>
        <div className="flex items-center gap-2">
          {showLimitEditor ? (
            <div className="flex items-center gap-1">
              {[3, 5, 10, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => handleLimitChange(n)}
                  className={`h-5 px-1.5 text-[10px] rounded ${
                    limit === n ? "bg-[#2A6F6F] text-white" : "bg-[#F0EEEA] text-[#6B7280] hover:bg-[#E8E6E1]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <button
              onClick={() => setShowLimitEditor(true)}
              className="text-[10px] text-[#9CA3AF] hover:text-[#2A6F6F] transition-colors"
              title="设置保留版本数量"
            >
              保留{limit}个
            </button>
          )}
          <button
            onClick={handleSaveClick}
            disabled={!hasChanges}
            className={`h-6 px-2.5 text-[11px] font-medium rounded transition-colors ${
              hasChanges
                ? "bg-[#2A6F6F] text-white hover:bg-[#235858]"
                : "bg-[#E8E6E1] text-[#9CA3AF] cursor-not-allowed"
            }`}
          >
            {hasChanges ? "保存当前版本" : "已是最新"}
          </button>
        </div>
      </div>

      {/* Version list */}
      {versions.length === 0 ? (
        <div className="text-center py-6 text-[12px] text-[#9CA3AF]">
          暂无保存的版本，点击"保存当前版本"创建第一个版本
        </div>
      ) : (
        <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
          {versions.map((version, index) => {
            const isPreviewing = previewVersionId === version.id;
            const isCurrent = index === 0 && !hasChanges;
            return (
              <div
                key={version.id}
                onClick={() => onPreview(isPreviewing ? null : version.data, isPreviewing ? null : version.id)}
                className={`group flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all duration-150 ${
                  isPreviewing
                    ? "border-[#D4940A]/50 bg-[#D4940A]/5 ring-1 ring-[#D4940A]/20"
                    : isCurrent
                      ? "border-[#2A6F6F]/30 bg-[#2A6F6F]/5"
                      : "border-[#E8E6E1] bg-white hover:border-[#2A6F6F]/30 hover:bg-[#F9F9F7]"
                }`}
              >
                {/* Version info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[9px] px-1 py-0.5 rounded font-medium ${getSourceColor(version.source)}`}>
                      {getSourceLabel(version.source)}
                    </span>
                    <span className="text-[10px] text-[#9CA3AF]">{formatTime(version.timestamp)}</span>
                    {isCurrent && (
                      <span className="text-[9px] text-[#2A6F6F] font-medium">当前</span>
                    )}
                    {isPreviewing && (
                      <span className="text-[9px] text-[#D4940A] font-medium">预览中</span>
                    )}
                  </div>
                  <div className={`text-[11px] truncate ${isPreviewing ? "text-[#D4940A]" : "text-[#1A1A1A]"}`}>
                    {version.label || `${version.data.basicInfo.name || "未命名简历"} · ${version.data.template}`}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                  {confirmDelete === version.id ? (
                    <>
                      <button
                        onClick={() => handleDelete(version.id)}
                        className="h-6 px-2 text-[10px] rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      >
                        确认删除
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="h-6 px-2 text-[10px] rounded bg-[#F0EEEA] text-[#6B7280] hover:bg-[#E8E6E1] transition-colors"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onRollback(version.data)}
                        className="h-6 px-2 text-[10px] rounded bg-[#2A6F6F]/10 text-[#2A6F6F] hover:bg-[#2A6F6F]/20 transition-colors"
                      >
                        恢复
                      </button>
                      <button
                        onClick={() => setConfirmDelete(version.id)}
                        className="h-6 w-6 flex items-center justify-center text-[10px] rounded text-[#9CA3AF] hover:text-red-500 hover:bg-red-50 transition-colors"
                        title="删除"
                      >
                        &#10005;
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Save version dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowSaveDialog(false)}>
          <div className="bg-white rounded-xl shadow-xl p-5 w-[320px] max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
            <h4 className="text-[14px] font-semibold text-[#1A1A1A] mb-3">保存版本</h4>
            <p className="text-[11px] text-[#6B7280] mb-2">为这个版本添加备注，方便日后识别：</p>
            <input
              type="text"
              value={saveNote}
              onChange={(e) => setSaveNote(e.target.value)}
              placeholder="例如：投递字节跳动前的最终版"
              className="w-full h-9 px-3 text-[12px] border border-[#E8E6E1] rounded-lg focus:outline-none focus:border-[#2A6F6F] focus:ring-1 focus:ring-[#2A6F6F]/20 mb-4"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirmSave();
                if (e.key === "Escape") setShowSaveDialog(false);
              }}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="h-8 px-3 text-[12px] rounded-lg text-[#6B7280] hover:bg-[#F0EEEA] transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleConfirmSave}
                className="h-8 px-3 text-[12px] rounded-lg bg-[#2A6F6F] text-white hover:bg-[#235858] transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hint */}
      <p className="text-[10px] text-[#9CA3AF] leading-relaxed">
        点击版本可在右侧预览该版本内容。恢复会将对应版本的数据恢复到编辑区。
      </p>
    </div>
  );
}
