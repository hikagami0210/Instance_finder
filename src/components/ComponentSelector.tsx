import { FC } from "react";
import { ComponentInfo } from "../types";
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
  return (
    <div className={styles.section}>
      <h3>マスターコンポーネント選択</h3>
      <select
        value={selectedComponentId}
        onChange={(e) => onComponentSelect(e.target.value)}
        className={styles.select}
      >
        <option value="">コンポーネントを選択してください</option>
        {components.map((component) => (
          <option key={component.id} value={component.id}>
            {component.name}
          </option>
        ))}
      </select>
    </div>
  );
};
