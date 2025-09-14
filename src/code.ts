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

// UIからのメッセージを処理
figma.ui.onmessage = async (msg: Message) => {
  try {
    console.log("Received message:", msg);

    if (msg.type === "getVariants") {
      // バリアントプロパティを取得してUIに送信
      const variants = await getVariantProperties(msg.componentId);
      figma.ui.postMessage({ type: "variants", variants });
    } else if (msg.type === "navigateToInstance") {
      const instance = msg.instance;

      // インスタンスが有効かチェック
      const node = await figma.getNodeByIdAsync(instance.id);
      if (
        node &&
        "id" in node &&
        node.type !== "DOCUMENT" &&
        node.type !== "PAGE"
      ) {
        const sceneNode = node;
        figma.viewport.scrollAndZoomIntoView([sceneNode]);
        figma.currentPage.selection = [sceneNode];
      } else {
        console.error("Instance not found:", instance.id);
        figma.notify("インスタンスが見つかりません。");
      }
    } else if (msg.type === "findInstances") {
      console.log("Starting instance search...");

      // インスタンスを検索
      const instances = await findInstancesEfficiently(
        msg.componentId,
        msg.variantProperties
      );

      // UIに結果を送信（検索成功・失敗関係なく）
      figma.ui.postMessage({
        type: "searchResults",
        instances: instances,
      });

      if (instances.length > 0) {
        figma.notify(`${instances.length}個のインスタンスが見つかりました。`);

        // 最初のインスタンスに移動
        const firstInstance = instances[0];
        try {
          // ビューポートを調整して選択
          figma.viewport.scrollAndZoomIntoView([firstInstance]);
          figma.currentPage.selection = [firstInstance];
        } catch (viewportError) {
          console.error("Viewport error:", viewportError);
          // ビューポートエラーが発生してもUI更新は続行
        }
      } else {
        console.log("一致するインスタンスが見つかりませんでした。");
        figma.notify("一致するインスタンスが見つかりませんでした。");
      }
    }
  } catch (error) {
    console.error("Message handling error:", error);
    figma.notify("エラーが発生しました。");

    // エラーが発生した場合もUIの検索状態をリセット
    figma.ui.postMessage({
      type: "searchResults",
      instances: [],
    });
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
  try {
    console.log("Finding instances for:", componentSetId, variantProperties);

    // ComponentSetNodeを取得
    const componentSet = await figma.getNodeByIdAsync(componentSetId);

    if (!componentSet || componentSet.type !== "COMPONENT_SET") {
      console.error("Component set not found:", componentSetId);
      return [];
    }

    const setChildren = componentSet.children;
    console.log(`Found ${setChildren.length} children in component set`);

    console.log("setChildren", setChildren);

    // 各子コンポーネントのインスタンスを取得
    const childrenInstancesPromises = setChildren
      .filter((child): child is ComponentNode => child.type === "COMPONENT")
      .map(async (component) => {
        try {
          console.log(`Getting instances for component: ${component.name}`);
          const instances = await component.getInstancesAsync();
          console.log(
            `Found ${instances.length} instances for ${component.name}`
          );
          return {
            component,
            instances,
          };
        } catch (instanceError) {
          console.error(
            `Error getting instances for ${component.name}:`,
            instanceError
          );
          return {
            component,
            instances: [],
          };
        }
      });

    const childrenInstances = await Promise.all(childrenInstancesPromises);
    console.log("childrenInstances processed...");

    // バリアントプロパティが空の場合、全インスタンスを返す
    if (Object.keys(variantProperties).length === 0) {
      const allInstances = childrenInstances
        .map(({ instances }) => instances)
        .flat();
      console.log(
        `Returning all ${allInstances.length} instances (no variant filtering)`
      );
      return allInstances;
    }

    // 現在のページのインスタンスのみを抽出し、バリアントでフィルタリング
    const filteredInstances = childrenInstances
      .map(({ instances }) => instances)
      .flat()
      .filter((instance) => {
        try {
          console.log(
            `Checking instance: ${instance.id}, name: ${instance.name}`
          );

          // componentPropertiesが存在するかチェック
          if (!instance.componentProperties) {
            console.log("Instance has no componentProperties");
            return false;
          }

          // バリアントプロパティでフィルタリング
          const matches = Object.entries(variantProperties).every(
            ([property, value]) => {
              const instanceProperty = instance.componentProperties[property];
              if (!instanceProperty) {
                console.log(`Property ${property} not found on instance`);
                return false;
              }

              const instanceValue = `${instanceProperty.value}`;
              const expectedValue = `${value}`;
              const matches = instanceValue === expectedValue;

              return matches;
            }
          );

          console.log(`Instance ${instance.id} matches: ${matches}`);
          return matches;
        } catch (filterError) {
          console.error(
            `Error filtering instance ${instance.id}:`,
            filterError
          );
          return false;
        }
      });

    console.log(`Filtered ${filteredInstances.length} instances！`);
    return filteredInstances;
  } catch (error) {
    console.error("Error in findInstancesEfficiently:", error);
    return [];
  }
}
