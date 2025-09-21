"use strict";
var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
figma.showUI(__html__, { width: 300, height: 400 });
// マスターコンポーネントを取得する関数
function getMasterComponents() {
  return __awaiter(this, void 0, void 0, function* () {
    const components = [];
    // すべてのページを読み込む
    yield figma.loadAllPagesAsync();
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
      foundComponents.forEach((component) => {
        components.push({
          id: component.id,
          name: component.name,
        });
      });
    }
    return components;
  });
}
// バリアントプロパティを取得する関数
function getVariantProperties(componentId) {
  return __awaiter(this, void 0, void 0, function* () {
    const component = yield figma.getNodeByIdAsync(componentId);
    console.log("Found component:", component);
    console.log("Component type:", component.type);
    if (!component) {
      console.error("Component not found");
      return {};
    }
    const variants = {};
    // ComponentSetNodeの場合
    if (component.type === "COMPONENT_SET") {
      // コンポーネントセットから直接プロパティ定義を取得
      const propertyDefinitions = component.componentPropertyDefinitions;
      console.log("Component set properties:", propertyDefinitions);
      if (propertyDefinitions) {
        Object.entries(propertyDefinitions).forEach(
          ([property, definition]) => {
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
          }
        );
      }
    }
    return variants;
  });
}
// UIからのメッセージを処理
figma.ui.onmessage = (msg) =>
  __awaiter(void 0, void 0, void 0, function* () {
    if (msg.type === "getVariants") {
      // バリアントプロパティを取得してUIに送信
      const variants = yield getVariantProperties(msg.componentId);
      figma.ui.postMessage({ type: "variants", variants });
    } else if (msg.type === "navigateToInstance") {
      const instance = msg.instance;
      figma.viewport.scrollAndZoomIntoView([instance]);
      figma.currentPage.selection = [instance];
    } else if (msg.type === "findInstances") {
      // インスタンスを検索
      const instances = yield findInstancesEfficiently(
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
  });
// 初期化時にコンポーネントリストを送信
(() =>
  __awaiter(void 0, void 0, void 0, function* () {
    try {
      const components = yield getMasterComponents();
      console.log("Sending components to UI:", components);
      figma.ui.postMessage({
        type: "components",
        components: components,
      });
    } catch (error) {
      console.error("Error getting components:", error);
    }
  }))();
function findInstancesEfficiently(componentSetId, variantProperties) {
  return __awaiter(this, void 0, void 0, function* () {
    // ComponentSetNodeを取得
    const componentSet = yield figma.getNodeByIdAsync(componentSetId);
    if (!componentSet || componentSet.type !== "COMPONENT_SET") {
      console.error("Component set not found");
      return [];
    }
    const setChildren = componentSet.children;
    // 各子コンポーネントのインスタンスを取得
    const childrenInstances = yield Promise.all(
      setChildren
        .filter((child) => child.type === "COMPONENT")
        .map((component) =>
          __awaiter(this, void 0, void 0, function* () {
            const instances = yield component.getInstancesAsync();
            return {
              component,
              instances,
            };
          })
        )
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
  });
}
