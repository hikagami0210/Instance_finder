import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => {
  const isDev = mode === "development";

  return {
    plugins: [
      react(),
      viteSingleFile(), // 常に単一ファイル出力（Figmaプラグイン要件）
    ],
    css: {
      modules: {
        localsConvention: "camelCase",
        generateScopedName: "[name]__[local]___[hash:base64:5]",
      },
      postcss: {
        plugins: [require("@tailwindcss/postcss"), require("autoprefixer")],
      },
      devSourcemap: isDev,
    },
    optimizeDeps: {
      force: isDev,
    },
    cacheDir: isDev ? ".vite-dev" : ".vite",
    root: resolve("src/ui"),
    base: "./", // 相対パス指定
    build: {
      outDir: resolve("dist"),
      rollupOptions: {
        input: resolve("src/ui/index.html"),
        output: {
          entryFileNames: "ui.js",
          assetFileNames: "[name].[ext]",
        },
      },
      minify: isDev ? false : "esbuild",
      sourcemap: isDev,
      emptyOutDir: false,
      watch: isDev
        ? {
            include: [
              "src/ui/**/*",
              "src/components/**/*",
              "src/lib/**/*",
              "tailwind.config.js",
            ],
            exclude: ["node_modules/**", "dist/**"],
          }
        : null,
    },
    server: {
      port: 3000,
      host: "localhost",
    },

    resolve: {
      alias: {
        "@": resolve("src"),
      },
    },

    define: {
      global: "globalThis",
    },
  };
});
