/**
 * 构建产物冒烟测试。
 *
 * `vite build` 退出码为 0 只说明打包没报错；如果产物里引用了不存在的 chunk、
 * base 路径写错、或样式文件漏构建，页面照样会是空白。这里用真实 HTTP 服务把
 * dist/ 提供出来，逐个校验 index.html 引用到的资源、以及入口 chunk 里引用的
 * 每个分包都能取到。
 *
 * 说明：这不是浏览器运行时测试。本仓库没有可用的无头浏览器，
 * happy-dom 也无法执行 ESM 产物（其 vm 执行器不支持 import.meta），
 * 因此运行时行为由 Vitest 单测覆盖，这里负责「构建产物是否自洽」。
 */
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist/', import.meta.url))

const mime = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
}

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
  const filePath = join(root, normalize(rel))

  // 防目录穿越：只允许 dist/ 内的文件。
  if (!filePath.startsWith(root)) {
    res.writeHead(403).end('forbidden')
    return
  }

  try {
    const body = await readFile(filePath)
    res.writeHead(200, { 'content-type': mime[extname(filePath)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404).end('not found')
  }
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const base = `http://127.0.0.1:${server.address().port}`

const failures = []

function check(condition, message) {
  if (!condition) {
    failures.push(message)
  }
}

async function fetchText(path) {
  const response = await fetch(new URL(path, base))
  const text = await response.text()
  return { ok: response.ok, status: response.status, text, contentType: response.headers.get('content-type') }
}

try {
  await stat(join(root, 'index.html'))

  // 1. index.html 必须存在容器和入口脚本。
  const index = await fetchText('/')
  check(index.ok, `GET / 返回 ${index.status}`)
  check(index.text.includes('id="app"'), 'index.html 缺少 #app 容器')

  // 1b. 无障碍与降级兜底不能在生产构建里丢失。
  check(index.text.includes('<noscript>'), 'index.html 缺少 <noscript> 兜底提示')
  check(index.text.includes('aria-label="主导航"'), '导航缺少 aria-label')
  check(index.text.includes('aria-busy'), '#app 缺少 aria-busy 初始状态')
  check(/<html lang="[^"]+"/.test(index.text), '<html> 缺少 lang 属性')
  check(index.text.includes('name="description"'), '缺少 meta description')
  const entryMatch = index.text.match(/<script[^>]+src="(\/assets\/[^"]+\.js)"/)
  check(entryMatch !== null, 'index.html 没有引用入口 chunk')

  // 2. index.html 引用的每个资源都必须可取。
  const referenced = [...index.text.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1])
  check(referenced.length > 0, 'index.html 未引用任何本地资源')

  for (const path of referenced) {
    const asset = await fetchText(path)
    check(asset.ok, `index.html 引用了不存在的资源 ${path}（${asset.status}）`)
    check(asset.text.length > 0, `资源 ${path} 内容为空`)
  }

  // 3. 入口 chunk 里的动态导入分包必须全部存在——这正是「路由切换白屏」的典型成因。
  if (entryMatch) {
    const entry = await fetchText(entryMatch[1])
    check(entry.ok, `入口 chunk ${entryMatch[1]} 返回 ${entry.status}`)
    check(
      entry.contentType?.includes('javascript'),
      `入口 chunk 的 content-type 不是 JS：${entry.contentType}`,
    )

    // 产物用相对路径引用分包（"assets/xxx.js" 与 "./xxx.js"），统一解析为 /assets/ 下的绝对路径。
    const chunkNames = [
      ...new Set(
        [...entry.text.matchAll(/["'`](?:\.\/|\/)?(?:(assets\/)?)([A-Za-z0-9_-]+\.js)["'`]/g)].map(
          (m) => `/assets/${m[2]}`,
        ),
      ),
    ]
    check(
      chunkNames.length >= 3,
      `入口 chunk 只引用了 ${chunkNames.length} 个分包，预期至少 3 个（首页/关于/404）`,
    )

    for (const chunk of chunkNames) {
      const result = await fetchText(chunk)
      check(result.ok, `入口 chunk 引用的分包 ${chunk} 返回 ${result.status}`)
    }
  }

  // 3b. public/ 下的静态文件必须被原样拷贝到 dist/。
  const faviconPath = index.text.match(/href="([^"]*favicon\.svg)"/)?.[1]
  check(faviconPath !== undefined, 'index.html 未引用站点图标')
  if (faviconPath) {
    const favicon = await fetchText(faviconPath)
    check(favicon.ok, `站点图标 ${faviconPath} 返回 ${favicon.status}（public/ 未被拷贝到 dist/？）`)
  }

  // 4. 样式必须真的产出，且包含错误提示条与导航高亮规则。
  const cssPath = index.text.match(/href="(\/assets\/[^"]+\.css)"/)?.[1]
  check(cssPath !== undefined, 'index.html 没有引用样式文件')
  if (cssPath) {
    const css = await fetchText(cssPath)
    check(css.ok, `样式文件 ${cssPath} 返回 ${css.status}`)
    check(css.text.includes('.app-error'), '样式里缺少 .app-error 规则')
    check(css.text.includes('.active'), '样式里缺少 .active 导航高亮规则')
  }
} finally {
  server.close()
}

if (failures.length > 0) {
  console.error('冒烟测试失败：')
  for (const failure of failures) {
    console.error(`  ✗ ${failure}`)
  }
  process.exit(1)
}

console.log('冒烟测试通过：构建产物自洽，所有被引用资源均可取。')
