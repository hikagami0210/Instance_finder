export interface GetVariantsMessage {
  type: "getVariants";
  componentId: string;
}

export interface FindInstancesMessage {
  type: "findInstances";
  componentId: string;
  variantProperties: { [key: string]: string };
}

export interface NavigateToInstanceMessage {
  type: "navigateToInstance";
  instance: InstanceNode;
}

export type Message =
  | GetVariantsMessage
  | FindInstancesMessage
  | NavigateToInstanceMessage;

export interface ComponentInfo {
  id: string;
  name: string;
}

export interface VariantProperty {
  type: string;
  options: string[];
}

export interface VariantProperties {
  [key: string]: VariantProperty;
}

export interface UIMessage {
  type: 'components' | 'variants' | 'searchResults';
  components?: ComponentInfo[];
  variants?: VariantProperties;
  instances?: InstanceNode[];
}