import { FC } from "react";
import { VariantProperties } from "../types";
import styles from "./VariantControls.module.css";

type VariantControlsProps = {
  variants: VariantProperties;
  variantProperties: { [key: string]: string };
  onVariantChange: (property: string, value: string) => void;
};

export const VariantControls: FC<VariantControlsProps> = ({
  variants,
  variantProperties,
  onVariantChange,
}) => {
  const hasVariants = Object.keys(variants).length > 0;

  if (!hasVariants) return null;

  return (
    <div className={styles.section}>
      <h3>バリアント設定</h3>
      <div id="variantControls">
        {Object.entries(variants).map(([property, definition]) => {
          // TEXTタイプはスキップ
          if (definition.type === "TEXT") return null;

          const formattedProperty = property.split("#")[0];

          return (
            <div key={property} className={styles.variantGroup}>
              <div className={styles.variantLabel}>{formattedProperty}</div>

              {definition.type === "BOOLEAN" ? (
                <div style={{ display: "flex", gap: "16px" }}>
                  {["true", "false"].map((value) => (
                    <label
                      key={value}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <input
                        type="radio"
                        name={`radio_${property}`}
                        value={value}
                        checked={variantProperties[property] === value}
                        onChange={(e) =>
                          onVariantChange(property, e.target.value)
                        }
                      />
                      <span>{value === "true" ? "はい" : "いいえ"}</span>
                    </label>
                  ))}
                </div>
              ) : definition.type === "VARIANT" ? (
                <select
                  value={variantProperties[property] || ""}
                  onChange={(e) => onVariantChange(property, e.target.value)}
                  className={styles.select}
                >
                  <option value="">選択してください</option>
                  {definition.options.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
