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

interface NavigateToInstanceMessage {
  type: "navigateToInstance";
  instance: InstanceNode;
}

type Message =
  | GetVariantsMessage
  | FindInstancesMessage
  | NavigateToInstanceMessage;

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
  [key: string]: { type: string; options: string[] };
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

  const variants: { [key: string]: { type: string; options: string[] } } = {};

  // ComponentSetNodeの場合
  if (component.type === "COMPONENT_SET") {
    // コンポーネントセットから直接プロパティ定義を取得
    const propertyDefinitions = component.componentPropertyDefinitions;
    console.log("Component set properties:", propertyDefinitions);

    if (propertyDefinitions) {
      Object.entries(propertyDefinitions).forEach(([property, definition]) => {
        if (!variants[property]) {
          variants[property] = { type: definition.type, options: [] };
        }
        // variantPropertyの値を配列として取得
        if (definition.variantOptions) {
          variants[property] = {
            type: definition.type,
            options: definition.variantOptions,
          };
        }
      });
    }
  }
  return variants;
}

// UIからのメッセージを処理
figma.ui.onmessage = async (msg: Message) => {
  if (msg.type === "getVariants") {
    // バリアントプロパティを取得してUIに送信
    const variants = await getVariantProperties(msg.componentId);
    figma.ui.postMessage({ type: "variants", variants });
  } else if (msg.type === "navigateToInstance") {
    const instance = msg.instance;
    figma.viewport.scrollAndZoomIntoView([instance]);
    figma.currentPage.selection = [instance];
  } else if (msg.type === "findInstances") {
    // インスタンスを検索
    const instances = await findInstancesEfficiently(
      msg.componentId,
      msg.variantProperties
    );

    if (instances.length > 0) {
      figma.notify(`${instances.length}個のインスタンスが見つかりました。`);

      // UIに結果を送信
      figma.ui.postMessage({
        type: "searchResults",
        instances: instances,
      });

      // 最初のインスタンスに移動
      const firstInstance = instances[0];

      // ビューポートを調整して選択
      figma.viewport.scrollAndZoomIntoView([firstInstance]);
      figma.currentPage.selection = [firstInstance];
    } else {
      console.log("一致するインスタンスが見つかりませんでした。");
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

async function findInstancesEfficiently(
  componentSetId: string,
  variantProperties: { [key: string]: string | boolean }
): Promise<InstanceNode[]> {
  // ComponentSetNodeを取得
  const componentSet = await figma.getNodeByIdAsync(componentSetId);

  if (!componentSet || componentSet.type !== "COMPONENT_SET") {
    console.error("Component set not found");
    return [];
  }

  const setChildren = componentSet.children;

  // 各子コンポーネントのインスタンスを取得
  const childrenInstances = await Promise.all(
    setChildren
      .filter((child): child is ComponentNode => child.type === "COMPONENT")
      .map(async (component) => {
        const instances = await component.getInstancesAsync();
        return {
          component,
          instances,
        };
      })
  );

  console.log("childrenInstances", childrenInstances);

  // 現在のページのインスタンスのみを抽出し、バリアントでフィルタリング
  const filteredInstances = childrenInstances
    .map(({ instances }) => instances)
    .flat()
    .filter((instance) => {
      console.log("instance", instance);

      // バリアントプロパティでフィルタリング
      return Object.entries(variantProperties).every(
        ([property, value]) =>
          instance.componentProperties &&
          `${instance.componentProperties[property].value}` === `${value}`
      );
    });

  return filteredInstances;
}
