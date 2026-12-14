import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // happy-dom 与 jsdom 都提供 DOM；happy-dom 的 Node 版本下限更低
    // （>=20），不会把 CI 矩阵里的 Node 20.19 挤出去。
    environment: 'happy-dom',
  },
})
