# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Instance Finder は Figma プラグインで、コンポーネントセットの特定のバリアントインスタンスを効率的に検索・ナビゲーションするためのツールです。ユーザーは UI でマスターコンポーネントを選択し、バリアントのプロパティを指定してインスタンスを検索できます。

## 開発コマンド

```bash
# 本番用ビルド（TypeScript + Vite）
npm run build

# 開発用ビルド（ソースマップ付き、minify無し）
npm run build:dev

# 開発時のホットリロード（推奨）
npm run dev

# UI部分のみ監視モード
npm run dev:ui

# コードの文法チェック
npm run lint

# コードの文法チェックと自動修正
npm run lint:fix
```

## 開発ワークフロー

**ホットリロード開発:**
1. `npm run dev` を実行（TypeScript + Vite の監視モード）
2. ファイル変更時に自動ビルドされ単一HTMLファイルが更新
3. Figmaプラグインで手動リロード（Cmd+R / Ctrl+R）

**注意:** Figmaプラグインは外部ファイル参照に制限があるため、開発時も本番時も単一HTMLファイル（vite-plugin-singlefile使用）でビルドします。

## アーキテクチャ

### プラグイン構成（React + Vite版）
- `src/code.ts`: Figma APIとの通信を行うメインロジック
- `src/ui/`: Reactベースのユーザーインターフェース
- `src/components/`: Reactコンポーネント群
- `src/hooks/`: カスタムhooks（useFigmaMessages等）
- `src/types/`: TypeScript型定義
- `vite.config.ts`: Viteによる高速ビルド設定
- `manifest.json`: プラグイン設定（dist/index.htmlを参照）

### メッセージベースアーキテクチャ
プラグインコードとUIはメッセージパッシングで通信：

**コードからUIへ:**
- `components`: 取得したマスターコンポーネントリスト
- `variants`: 選択されたコンポーネントのバリアントプロパティ
- `searchResults`: 検索結果のインスタンス配列

**UIからコードへ:**
- `getVariants`: コンポーネントのバリアント取得リクエスト
- `findInstances`: インスタンス検索実行
- `navigateToInstance`: 特定インスタンスへのナビゲーション

### 主要機能
1. **コンポーネント検索**: ComponentSetNodeを全ページから取得
2. **バリアントプロパティ解析**: BOOLEAN/VARIANTタイプのプロパティを取得
3. **効率的インスタンス検索**: `getInstancesAsync()`を使用した高速検索
4. **インスタンス間ナビゲーション**: 検索結果の順次ナビゲーション

### TypeScript設定
- ターゲット: ES6
- 厳密モード有効
- Figmaプラグインタイプ定義を使用