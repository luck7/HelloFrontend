import type { LifeCycles } from 'single-spa'
import { clearAppError, showAppError } from './error-banner'

export interface AppDefinition {
  name: string
  load: () => Promise<LifeCycles>
}

export interface LoaderOptions {
  /** 应用加载失败、且「重试」被点击后调用。 */
  onRetry: (app: AppDefinition) => void
  /**
   * 加载失败时（展示提示之前）调用。
   * 用于解除 aria-busy 之类的状态：失败时 single-spa 可能不触发
   * routing-event，若不在此处重置，界面会永远停在「加载中」。
   */
  onFailure?: (app: AppDefinition, error: unknown) => void
  /** 用于判断是否该清除错误提示；默认检查 #app 是否有内容。 */
  hasMountedContent?: () => boolean
}

function defaultHasMountedContent(): boolean {
  const container = document.getElementById('app')
  return container?.hasChildNodes() ?? false
}

/**
 * 包装应用的动态导入，把失败变成可见反馈。
 *
 * single-spa 的 loader reject 只会把应用标成 SKIP_BECAUSE_BROKEN，
 * 页面静默留空，用户看不到任何原因。这里在失败时展示错误提示，
 * 并提供重试入口；成功时清除残留提示。
 */
export function createAppLoader({
  onRetry,
  onFailure,
  hasMountedContent = defaultHasMountedContent,
}: LoaderOptions) {
  return function loadApp(app: AppDefinition): Promise<LifeCycles> {
    return app.load().then(
      (module) => {
        if (hasMountedContent()) {
          clearAppError()
        }
        return module
      },
      (error: unknown) => {
        onFailure?.(app, error)
        showAppError(app.name, error, () => onRetry(app))
        throw error
      },
    )
  }
}
