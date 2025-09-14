import React from 'react';
import { ComponentInfo } from '../types';

interface ComponentSelectorProps {
  components: ComponentInfo[];
  selectedComponentId: string;
  onComponentSelect: (componentId: string) => void;
}

export const ComponentSelector: React.FC<ComponentSelectorProps> = ({
  components,
  selectedComponentId,
  onComponentSelect,
}) => {
  return (
    <div className="section">
      <h3>マスターコンポーネント選択</h3>
      <select
        value={selectedComponentId}
        onChange={(e) => onComponentSelect(e.target.value)}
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