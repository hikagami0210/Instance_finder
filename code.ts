// メッセージの型定義
interface GetVariantsMessage {
  type: "getVariants";
  componentId: string;
}

interface FindInstancesMessage {
  type: "findInstances";
  componentId: string;
  variantProperties: { [key: string]: string };
}

type Message = GetVariantsMessage | FindInstancesMessage;

figma.showUI(__html__, { width: 300, height: 400 });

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
  [key: string]: string[];
}> {
  const component = (await figma.getNodeByIdAsync(
    componentId
  )) as ComponentSetNode;

  console.log("Found component:", component);
  console.log("Component type:", component.type);

  if (!component) {
    console.error("Component not found");
    return {};
  }

  const variants: { [key: string]: string[] } = {};

  // ComponentSetNodeの場合
  if (component.type === "COMPONENT_SET") {
    // コンポーネントセットから直接プロパティ定義を取得
    const propertyDefinitions = component.componentPropertyDefinitions;
    console.log("Component set properties:", propertyDefinitions);

    if (propertyDefinitions) {
      Object.entries(propertyDefinitions).forEach(([property, definition]) => {
        if (!variants[property]) {
          variants[property] = [];
        }
        // variantPropertyの値を配列として取得
        if (definition.variantOptions) {
          variants[property] = definition.variantOptions;
        }
      });
    }
  }
  return variants;
}

// インスタンスを検索する関数
async function findInstances(
  componentId: string,
  variantProperties: { [key: string]: string }
): Promise<InstanceNode[]> {
  const instances: InstanceNode[] = [];

  // すべてのページを読み込む
  await figma.loadAllPagesAsync();

  // すべてのページから指定されたコンポーネントのインスタンスを検索
  for (const page of figma.root.children) {
    const foundInstances = page.findAllWithCriteria({ types: ["INSTANCE"] });
    foundInstances.forEach(async (instance: InstanceNode) => {
      if ((await instance.getMainComponentAsync())?.id === componentId) {
        // バリアントプロパティが一致するかチェック
        let matches = true;
        Object.entries(variantProperties).forEach(([property, value]) => {
          if (
            value &&
            instance.variantProperties &&
            instance.variantProperties[property] !== value
          ) {
            matches = false;
          }
        });

        if (matches) {
          instances.push(instance);
        }
      }
    });
  }

  return instances;
}

// UIからのメッセージを処理
figma.ui.onmessage = async (msg: Message) => {
  if (msg.type === "getVariants") {
    // バリアントプロパティを取得してUIに送信
    const variants = await getVariantProperties(msg.componentId);
    figma.ui.postMessage({ type: "variants", variants });
  } else if (msg.type === "findInstances") {
    // インスタンスを検索
    const instances = await findInstances(
      msg.componentId,
      msg.variantProperties
    );

    if (instances.length > 0) {
      // 最初のインスタンスに移動して選択
      const firstInstance = instances[0];
      const parentPage = firstInstance.parent;
      if (parentPage && parentPage.type === "PAGE") {
        await figma.setCurrentPageAsync(parentPage);
        figma.viewport.scrollAndZoomIntoView([firstInstance]);
        figma.currentPage.selection = [firstInstance];

        // 他のインスタンスがある場合はメッセージを表示
        if (instances.length > 1) {
          figma.notify(`${instances.length}個のインスタンスが見つかりました。`);
        }
      }
    } else {
      figma.notify("一致するインスタンスが見つかりませんでした。");
    }
  }
};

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
