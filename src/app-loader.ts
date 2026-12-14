import type { LifeCycles } from 'single-spa'
import { clearAppError, showAppError } from './error-banner'

export interface AppDefinition {
  name: string
  load: () => Promise<LifeCycles>
}

export interface LoaderOptions {
  /** 应用加载失败、且「重试」被点击后调用。 */
  onRetry: (app: AppDefinition) => void
  /** 用于判断是否该清除错误提示；默认检查 #app 是否有内容。 */
  hasMountedContent?: () => boolean
}

function defaultHasMountedContent(): boolean {
  const container = document.getElementById('app')
  return container !== null && container.hasChildNodes()
}

/**
 * 包装应用的动态导入，把失败变成可见反馈。
 *
 * single-spa 的 loader reject 只会把应用标成 SKIP_BECAUSE_BROKEN，
 * 页面静默留空，用户看不到任何原因。这里在失败时展示错误提示，
 * 并提供重试入口；成功时清除残留提示。
 */
export function createAppLoader({ onRetry, hasMountedContent = defaultHasMountedContent }: LoaderOptions) {
  return function loadApp(app: AppDefinition): Promise<LifeCycles> {
    return app.load().then(
      (module) => {
        if (hasMountedContent()) {
          clearAppError()
        }
        return module
      },
      (error: unknown) => {
        showAppError(app.name, error, () => onRetry(app))
        throw error
      },
    )
  }
}
