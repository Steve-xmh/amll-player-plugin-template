# 插件迁移指北

本文档列举了从旧版本插件迁移到新版本插件的步骤和注意事项。

## 2025-11-03 前的迁移步骤

- `rollup.config.mjs` 中的 `defineConfig` 中需要将 `output.format` 变更为 `amd`
- `rollup.config.mjs` 中的 `defineConfig` 中需要将 `output.exports` 变更为 `named`
- `rollup.config.mjs` 中的 `defineConfig` 中需要将 `output.globals` 字段删除
