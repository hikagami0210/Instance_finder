# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Instance Finder は Figma プラグインで、コンポーネントセットの特定のバリアントインスタンスを効率的に検索・ナビゲーションするためのツールです。ユーザーは UI でマスターコンポーネントを選択し、バリアントのプロパティを指定してインスタンスを検索できます。

## 開発コマンド

```bash
# TypeScriptをJavaScriptにコンパイル
npm run build

# TypeScriptファイルを監視してリアルタイムコンパイル
npm run watch

# コードの文法チェック
npm run lint

# コードの文法チェックと自動修正
npm run lint:fix
```

## アーキテクチャ

### プラグイン構成
- `code.ts`: Figma APIとの通信を行うメインロジック
- `ui.html`: プラグインのユーザーインターフェース
- `manifest.json`: プラグイン設定（APIアクセス権、UIファイル等）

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