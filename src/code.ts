// メッセージの型定義
type GetVariantsMessage = {
  type: "getVariants";
  componentId: string;
};

type FindInstancesMessage = {
  type: "findInstances";
  componentId: string;
  variantProperties: { [key: string]: string };
};

type NavigateToInstanceMessage = {
  type: "navigateToInstance";
  instance: InstanceNode;
};

type Message =
  | GetVariantsMessage
  | FindInstancesMessage
  | NavigateToInstanceMessage;

figma.showUI(__html__, { width: 300, height: 400 });

// UIからのメッセージを処理
figma.ui.onmessage = async (msg: Message) => {
  try {
    if (msg.type === "getVariants") {
      // バリアントプロパティを取得してUIに送信
      const variants = await getVariantProperties(msg.componentId);
      figma.ui.postMessage({ type: "variants", variants });
    } else if (msg.type === "navigateToInstance") {
      const instance = msg.instance;
      await navigateToInstance(instance);
    } else if (msg.type === "findInstances") {
      // インスタンスを検索
      const instances = await findInstancesEfficiently(
        msg.componentId,
        msg.variantProperties
      );

      // 結果を送信
      figma.ui.postMessage({
        type: "searchResults",
        instances: instances,
      });

      if (instances.length > 0) {
        figma.notify(`${instances.length}個のインスタンスが見つかりました。`);
        // 最初のインスタンスに移動
        navigateToInstance(instances[0]);
      } else {
        console.log("一致するインスタンスが見つかりませんでした。");
        figma.notify("一致するインスタンスが見つかりませんでした。");
      }
    }
  } catch (error) {
    console.error("error:", error);
    figma.notify("エラーが発生しました。");
    figma.ui.postMessage({
      type: "searchResults",
      instances: [],
    });
  }
};

// マスターコンポーネントを取得する関数
async function getMasterComponents(): Promise<{ id: string; name: string }[]> {
  const components: { id: string; name: string }[] = [];

  // すべてのページを読み込む
  await figma.loadAllPagesAsync();

  // ファイル内のすべてのページからマスターコンポーネントを取得
  for (const page of figma.root.children) {
    const foundComponents = page.findAllWithCriteria({
      types: ["COMPONENT_SET"],
    });

    console.log(
      `foundComponents: ${foundComponents.filter(
        (component) => component.name === "ErrorState"
      )}`
    );

    foundComponents.forEach((component: ComponentNode | ComponentSetNode) => {
      components.push({
        id: component.id,
        name: component.name,
      });
    });
  }

  return components;
}

// バリアントプロパティを取得する関数
async function getVariantProperties(componentId: string): Promise<{
  [key: string]: { type: string; options: string[] };
}> {
  try {
    console.log("Getting variant properties for:", componentId);

    const component = (await figma.getNodeByIdAsync(
      componentId
    )) as ComponentSetNode;

    console.log("Found component:", component);
    console.log("Component type:", component.type);

    if (!component) {
      console.error("Component not found:", componentId);
      return {};
    }

    const variants: { [key: string]: { type: string; options: string[] } } = {};

    // ComponentSetNodeの場合
    if (component.type === "COMPONENT_SET") {
      // コンポーネントセットから直接プロパティ定義を取得
      const propertyDefinitions = component.componentPropertyDefinitions;
      console.log("Component set properties:", propertyDefinitions);

      if (propertyDefinitions) {
        Object.entries(propertyDefinitions).forEach(
          ([property, definition]) => {
            console.log(
              `Processing property: ${property}, type: ${definition.type}`
            );

            if (!variants[property]) {
              variants[property] = { type: definition.type, options: [] };
            }

            // variantPropertyの値を配列として取得
            if (definition.variantOptions) {
              variants[property] = {
                type: definition.type,
                options: definition.variantOptions,
              };
              console.log(
                `Added variant options for ${property}:`,
                definition.variantOptions
              );
            }
          }
        );
      }
    }

    console.log("Final variants:", variants);
    return variants;
  } catch (error) {
    console.error("Error getting variant properties:", error);
    return {};
  }
}

// 初期化時にコンポーネントリストを送信
(async () => {
  try {
    const components = await getMasterComponents();
    console.log("Sending components to UI:", components);
    figma.ui.postMessage({
      type: "components",
      components: components,
    });
  } catch (error) {
    console.error("Error getting components:", error);
  }
})();

async function findInstancesEfficiently(
  componentSetId: string,
  variantProperties: { [key: string]: string | boolean }
): Promise<InstanceNode[]> {
  try {
    console.log("Finding instances for:", componentSetId, variantProperties);

    // ComponentSetNodeを取得
    const componentSet = await figma.getNodeByIdAsync(componentSetId);

    if (!componentSet || componentSet.type !== "COMPONENT_SET") {
      console.error("Component set not found:", componentSetId);
      return [];
    }

    // 各子コンポーネントのインスタンスを取得
    const childrenInstancesPromises = componentSet.children
      .filter((child): child is ComponentNode => child.type === "COMPONENT")
      .map(async (component) => {
        try {
          const instances = await component.getInstancesAsync();
          return {
            component,
            instances,
          };
        } catch (instanceError) {
          return { component, instances: [] };
        }
      });

    const allInstances = (await Promise.all(childrenInstancesPromises))
      .map(({ instances }) => instances)
      .flat();

    /**
     * 取得したインスタンスから、現在のページに存在するインスタンスを返す
     */
    const filteredCurrentPageInstances = (instances: InstanceNode[]) =>
      instances.filter((instance) => {
        let node: BaseNode = instance;
        while (node.parent) {
          node = node.parent;
          if (node.type === "PAGE") {
            node.id === figma.currentPage.id;
          }
        }
        return false;
      });

    // 指定されたバリアントプロパティが存在しない場合、全インスタンスを返す
    if (Object.keys(variantProperties).length === 0) {
      const filteredInstances = filteredCurrentPageInstances(allInstances);
      return filteredInstances;
    }

    // 現在のページのインスタンスのみを抽出し、バリアントでフィルタリング
    const filteredInstances = allInstances.filter((instance) => {
      try {
        // componentPropertiesが存在するかチェック
        if (!instance.componentProperties) return false;

        // バリアントプロパティでフィルタリング
        const matches = Object.entries(variantProperties).every(
          ([property, value]) => {
            const instanceProperty = instance.componentProperties[property];

            if (!instanceProperty) return false;

            // バリアントプロパティの値を比較
            const instanceValue = `${instanceProperty.value}`;
            const expectedValue = `${value}`;
            const matches = instanceValue === expectedValue;

            return matches;
          }
        );

        return matches;
      } catch (filterError) {
        return false;
      }
    });

    return filteredCurrentPageInstances(filteredInstances);
  } catch (error) {
    console.error("Error in findInstancesEfficiently:", error);
    return [];
  }
}

// 指定のコンポーネントインスタンスに移動する関数
async function navigateToInstance(instance: InstanceNode) {
  const node = await figma.getNodeByIdAsync(instance.id);
  if (
    node &&
    // 以下型の絞り込み用
    "id" in node &&
    node.type !== "DOCUMENT" &&
    node.type !== "PAGE"
  ) {
    const sceneNode = node;
    figma.viewport.scrollAndZoomIntoView([sceneNode]);
    figma.currentPage.selection = [sceneNode];
  }

  console.error("Instance not found:", instance.id);
  figma.notify("インスタンスが見つかりません。");
}
