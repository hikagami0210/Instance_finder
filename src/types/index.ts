// Figmaプラグインの型定義（UI側で使用するため簡略化）

export type GetVariantsMessage = {
  type: "getVariants";
  componentId: string;
};

export type FindInstancesMessage = {
  type: "findInstances";
  componentId: string;
  variantProperties: { [key: string]: string };
};

export type NavigateToInstanceMessage = {
  type: "navigateToInstance";
  instance: InstanceNode;
};

export type Message =
  | GetVariantsMessage
  | FindInstancesMessage
  | NavigateToInstanceMessage;

export type ComponentInfo = {
  id: string;
  name: string;
};

export type VariantProperty = {
  type: string;
  options: string[];
};

export type VariantProperties = {
  [key: string]: VariantProperty;
};

export type UIMessage = {
  type: "components" | "variants" | "searchResults";
  components?: ComponentInfo[];
  variants?: VariantProperties;
  instances?: InstanceNode[];
};
