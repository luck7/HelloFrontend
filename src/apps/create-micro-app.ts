/**
 * 微应用生命周期的最小公共骨架。
 *
 * 三个应用此前各自复制了同一套逻辑：查找 #app、清理上一次挂载、
 * 维护模块级 appRoot、在 unmount 时移除。任何一处改动都要同步三遍，
 * 也容易再次引入「重复 mount 泄漏 DOM」的问题。这里收敛为一份。
 */

export interface MicroApp {
  mount(): Promise<void>
  unmount(): Promise<void>
  bootstrap(): Promise<void>
}

interface CreateMicroAppOptions {
  /** 用于错误信息的应用名。 */
  name: string
  /**
   * 构建应用 DOM。只在通过容器校验后调用。
   * 抛错时不会有任何节点被插入页面。
   */
  render: () => HTMLElement
}

export function createMicroApp({ name, render }: CreateMicroAppOptions): MicroApp {
  let appRoot: HTMLElement | null = null

  function detach(): void {
    appRoot?.remove()
    appRoot = null
  }

  return {
    async bootstrap(): Promise<void> {},

    async mount(): Promise<void> {
      // 幂等：先移除上一次的挂载，避免 single-spa 重试 mount 时
      // 泄漏 DOM 节点或重复绑定监听器。
      detach()

      const container = document.querySelector<HTMLElement>('#app')
      if (!container) {
        throw new Error(`[${name}] 找不到应用容器 #app。`)
      }

      // 先构建并校验，再插入；render 抛错时页面保持原样。
      const root = render()
      container.append(root)
      appRoot = root
    },

    async unmount(): Promise<void> {
      detach()
    },
  }
}
