import { FC } from "react";
import styles from "../ui/styles.module.css";

type InstanceNavigationProps = {
  instances: InstanceNode[];
  currentIndex: number;
  onNavigate: (index: number) => void;
};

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
    <div className={styles.navigation}>
      <div className={styles.navigationControls}>
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className={`${styles.button} ${styles.navButton}`}
        >
          &lt;
        </button>
        <span className={styles.counter}>
          {currentIndex + 1} / {instances.length}
        </span>
        <button
          onClick={handleNext}
          disabled={currentIndex === instances.length - 1}
          className={`${styles.button} ${styles.navButton}`}
        >
          &gt;
        </button>
      </div>
    </div>
  );
};
