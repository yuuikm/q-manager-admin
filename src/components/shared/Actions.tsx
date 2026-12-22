import React from "react";

export interface ActionsProps {
  onEdit: () => void;
  onToggleStatus?: () => void;
  onDelete: () => void;
  onView?: () => void;
  onDuplicate?: () => void;
  isActive?: boolean;
  isPublished?: boolean;
  editLabel?: string;
  toggleLabel?: string;
  deleteLabel?: string;
  viewLabel?: string;
  duplicateLabel?: string;
  showToggle?: boolean;
  showToggleStatus?: boolean;
  showDuplicate?: boolean;
  showView?: boolean;
}

interface IconButtonProps {
  icon: string;
  title: string;
  onClick: () => void;
  tone: "neutral" | "brand" | "success" | "warning" | "danger";
}

const toneClasses: Record<IconButtonProps["tone"], string> = {
  neutral: "text-gray-500 hover:text-gray-900 hover:bg-gray-100",
  brand: "text-gray-500 hover:text-brand-700 hover:bg-brand-50",
  success: "text-gray-500 hover:text-emerald-700 hover:bg-emerald-50",
  warning: "text-gray-500 hover:text-amber-700 hover:bg-amber-50",
  danger: "text-gray-500 hover:text-red-600 hover:bg-red-50",
};

export const IconButton: React.FC<IconButtonProps> = ({ icon, title, onClick, tone }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    aria-label={title}
    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${toneClasses[tone]}`}
  >
    <span className="material-symbols-outlined text-[18px]">{icon}</span>
  </button>
);

const Actions: React.FC<ActionsProps> = ({
  onEdit,
  onToggleStatus,
  onDelete,
  onView,
  onDuplicate,
  isActive,
  isPublished,
  editLabel = "Редактировать",
  toggleLabel,
  deleteLabel = "Удалить",
  viewLabel = "Просмотреть",
  duplicateLabel = "Дублировать",
  showToggle = true,
  showToggleStatus = true,
  showDuplicate = false,
  showView = false,
}) => {
  const status = isActive ?? isPublished ?? true;

  return (
    <div className="flex items-center gap-0.5">
      {showView && onView && (
        <IconButton icon="visibility" title={viewLabel} onClick={onView} tone="neutral" />
      )}
      <IconButton icon="edit" title={editLabel} onClick={onEdit} tone="brand" />
      {showToggle && showToggleStatus && onToggleStatus && (
        <IconButton
          icon={status ? "toggle_on" : "toggle_off"}
          title={toggleLabel ?? (status ? "Скрыть" : "Опубликовать")}
          onClick={onToggleStatus}
          tone={status ? "warning" : "success"}
        />
      )}
      {showDuplicate && onDuplicate && (
        <IconButton icon="content_copy" title={duplicateLabel} onClick={onDuplicate} tone="neutral" />
      )}
      <IconButton icon="delete" title={deleteLabel} onClick={onDelete} tone="danger" />
    </div>
  );
};

export default Actions;
