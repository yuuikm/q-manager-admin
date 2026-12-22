import React from "react";
import Button from "./Button";

export interface HeaderActionsProps {
  onUpload: () => void;
  onCategories?: () => void;
  uploadLabel: string;
  categoriesLabel?: string;
}

const HeaderActions: React.FC<HeaderActionsProps> = ({
  onUpload,
  onCategories,
  uploadLabel,
  categoriesLabel,
}) => (
  <>
    {onCategories && categoriesLabel && (
      <Button onClick={onCategories} variant="secondary" icon="category">
        {categoriesLabel}
      </Button>
    )}
    <Button onClick={onUpload} variant="primary" icon="add">
      {uploadLabel}
    </Button>
  </>
);

export default HeaderActions;
