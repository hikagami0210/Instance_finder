import { FC } from "react";
import { FigmaInstanceNode } from "../types";

interface InstanceNavigationProps {
  instances: FigmaInstanceNode[];
  currentIndex: number;
  onNavigate: (index: number) => void;
}

export const InstanceNavigation: FC<InstanceNavigationProps> = ({
  instances,
  currentIndex,
  onNavigate,
}) => {
  if (instances.length === 0) return null;

  const handlePrevious = () => {
    if (currentIndex > 0) {
      onNavigate(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < instances.length - 1) {
      onNavigate(currentIndex + 1);
    }
  };

  return (
    <div
      style={{
        display: "block",
        marginTop: "16px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
        }}
      >
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          style={{ width: "auto" }}
        >
          &lt;
        </button>
        <span>
          {currentIndex + 1} / {instances.length}
        </span>
        <button
          onClick={handleNext}
          disabled={currentIndex === instances.length - 1}
          style={{ width: "auto" }}
        >
          &gt;
        </button>
      </div>
    </div>
  );
};
