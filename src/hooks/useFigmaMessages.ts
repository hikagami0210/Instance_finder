import { useState, useEffect, useCallback } from "react";
import { ComponentInfo, VariantProperties, UIMessage } from "../types";

export const useFigmaMessages = () => {
  const [components, setComponents] = useState<ComponentInfo[]>([]);
  const [variants, setVariants] = useState<VariantProperties>({});
  const [searchResults, setSearchResults] = useState<InstanceNode[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message: UIMessage = event.data.pluginMessage;

      if (!message) return;

      switch (message.type) {
        case "components":
          if (message.components) {
            setComponents(message.components);
          }
          break;
        case "variants":
          if (message.variants) {
            setVariants(message.variants);
          }
          break;
        case "searchResults":
          if (message.instances) {
            setSearchResults(message.instances);
            setIsSearching(false);
          }
          break;
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  const sendMessage = useCallback((message: object) => {
    parent.postMessage({ pluginMessage: message }, "*");
  }, []);

  const getVariants = useCallback(
    (componentId: string) => {
      sendMessage({ type: "getVariants", componentId });
    },
    [sendMessage]
  );

  const findInstances = useCallback(
    (componentId: string, variantProperties: { [key: string]: string }) => {
      setIsSearching(true);
      sendMessage({ type: "findInstances", componentId, variantProperties });
    },
    [sendMessage]
  );

  const navigateToInstance = useCallback(
    (instance: InstanceNode) => {
      sendMessage({ type: "navigateToInstance", instance });
    },
    [sendMessage]
  );

  return {
    components,
    variants,
    searchResults,
    isSearching,
    getVariants,
    findInstances,
    navigateToInstance,
  };
};
