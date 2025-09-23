import { FC, useState } from "react";
import { useFigmaMessages } from "../hooks/useFigmaMessages";
import { ComponentSelector } from "./ComponentSelector";
import { VariantControls } from "./VariantControls";
import { InstanceNavigation } from "./InstanceNavigation";

import styles from "./App.module.css";
import "../styles/globals.module.css";

export const App: FC = () => {
  const {
    components,
    variants,
    searchResults,
    isSearching,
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
    if (isSearching) return;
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

  const isSearchEnabled = selectedComponentId !== "" && !isSearching;

  return (
    <div className={styles.app}>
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
        className={`${styles.button} ${
          isSearching ? styles.buttonLoading : ""
        }`}
      >
        {isSearching && <span className={styles.loadingSpinner}></span>}
        {isSearching ? "検索中..." : "インスタンスを検索"}
      </button>

      <InstanceNavigation
        instances={searchResults}
        currentIndex={currentInstanceIndex}
        onNavigate={handleNavigateToInstance}
      />
    </div>
  );
};
