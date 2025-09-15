import { FC } from "react";
import { ComponentInfo } from "../types";
import { Combobox } from "./ui/combobox";
import styles from "../ui/styles.module.css";

type ComponentSelectorProps = {
  components: ComponentInfo[];
  selectedComponentId: string;
  onComponentSelect: (componentId: string) => void;
};

export const ComponentSelector: FC<ComponentSelectorProps> = ({
  components,
  selectedComponentId,
  onComponentSelect,
}) => {
  const comboboxOptions = components
    .map((component) => ({
      value: component.id,
      label: component.name,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className={styles.section}>
      <h3 className="text-sm font-medium mb-2">マスターコンポーネント選択</h3>
      <Combobox
        options={comboboxOptions}
        value={selectedComponentId}
        placeholder="コンポーネントを選択してください"
        emptyText="コンポーネントが見つかりませんでした。"
        onSelect={onComponentSelect}
        className="w-full"
      />
    </div>
  );
};
