import { FC, useState } from "react";
import { useFigmaMessages } from "../hooks/useFigmaMessages";
import { ComponentSelector } from "./ComponentSelector";
import { VariantControls } from "./VariantControls";
import { InstanceNavigation } from "./InstanceNavigation";

import "../ui/styles.css";

export const App: FC = () => {
  const {
    components,
    variants,
    searchResults,
    getVariants,
    findInstances,
    navigateToInstance,
  } = useFigmaMessages();

  const [selectedComponentId, setSelectedComponentId] = useState("");
  const [variantProperties, setVariantProperties] = useState<{
    [key: string]: string;
  }>({});
  const [currentInstanceIndex, setCurrentInstanceIndex] = useState(0);

  const handleComponentSelect = (componentId: string) => {
    setSelectedComponentId(componentId);
    setVariantProperties({});

    if (componentId) {
      getVariants(componentId);
    }
  };

  const handleVariantChange = (property: string, value: string) => {
    setVariantProperties((prev) => ({
      ...prev,
      [property]: value,
    }));
  };

  const handleFindInstances = () => {
    if (selectedComponentId) {
      setCurrentInstanceIndex(0);
      findInstances(selectedComponentId, variantProperties);
    }
  };

  const handleNavigateToInstance = (index: number) => {
    setCurrentInstanceIndex(index);
    if (searchResults[index]) {
      navigateToInstance(searchResults[index]);
    }
  };

  const isSearchEnabled = selectedComponentId !== "";

  return (
    <div style={{ fontFamily: "Inter, sans-serif", padding: "8px" }}>
      <ComponentSelector
        components={components}
        selectedComponentId={selectedComponentId}
        onComponentSelect={handleComponentSelect}
      />

      <VariantControls
        variants={variants}
        variantProperties={variantProperties}
        onVariantChange={handleVariantChange}
      />

      <button
        onClick={handleFindInstances}
        disabled={!isSearchEnabled}
        style={{
          background: isSearchEnabled ? "#18a0fb" : "#ccc",
          color: "white",
          border: "none",
          borderRadius: "6px",
          padding: "8px 16px",
          margin: "8px 0",
          cursor: isSearchEnabled ? "pointer" : "not-allowed",
          width: "100%",
        }}
      >
        インスタンスを検索
      </button>

      <InstanceNavigation
        instances={searchResults}
        currentIndex={currentInstanceIndex}
        onNavigate={handleNavigateToInstance}
      />
    </div>
  );
};
