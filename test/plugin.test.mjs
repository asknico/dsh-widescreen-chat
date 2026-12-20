import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vm from 'node:vm'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => readFileSync(path.join(ROOT, relative), 'utf8')
const pkg = JSON.parse(read('package.json'))
const TAGLINE_EN =
  'A genuinely wider chat view for DeepSeek Harness — an out-of-the-box widescreen layout with no 920px ceiling, zero configuration, and one-switch fallback to the official width'
const TAGLINE_ZH =
  '真正更宽的 DeepSeek Harness 对话页——开箱即用的宽屏布局，没有 920px 上限、无需配置，关闭插件即可恢复官方宽度'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

function pngSize(relative) {
  const bytes = readFileSync(path.join(ROOT, relative))
  assert.ok(bytes.subarray(0, 8).equals(PNG_SIGNATURE), `${relative} must be a PNG`)
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Mirrors the simple package.json `files` entries this plugin uses. */
function isListedInFiles(relative) {
  return pkg.files.some((entry) => {
    if (entry === relative) return true
    if (entry.endsWith('/*.json')) {
      const dir = entry.slice(0, -'*.json'.length)
      return (
        relative.startsWith(dir) &&
        relative.endsWith('.json') &&
        !relative.slice(dir.length).includes('/')
      )
    }
    if (entry === 'docs') return relative.startsWith('docs/')
    return false
  })
}

test('package.json declares the DSH bundle, its client entry and publishing metadata', () => {
  assert.equal(pkg.name, 'dsh-widescreen-chat')
  assert.equal(pkg.version, '1.0.1')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.icon, './icon.svg')
  assert.equal(pkg.dsh.manifestVersion, 1)
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'))
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./package.json'], './package.json')
  assert.equal(pkg.engines.dsh, '>=0.3.0-rc.4 <0.4.0')
  assert.match(pkg.engines.node, /^>=20(\.0\.0)?$/)
  assert.equal(pkg.publishConfig.access, 'public')
  assert.match(pkg.repository.url, /^https:\/\/github\.com\/[^/]+\/dsh-widescreen-chat\.git$/)
  assert.equal(pkg.bugs.url, `${pkg.homepage.replace(/#readme$/, '')}/issues`)
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.devDependencies, undefined)
})

test('README titles, taglines and the GitHub About copy share one repository voice', () => {
  const readmeEn = read('README.md')
  const readmeZh = read('README_ZH.md')
  const about = `${TAGLINE_ZH} ｜ ${TAGLINE_EN}.`

  assert.ok(readmeEn.includes(`<h1>${pkg.name}</h1>`), 'README.md must use the package name as its title')
  assert.ok(readmeZh.includes(`<h1>${pkg.name}</h1>`), 'README_ZH.md must use the same title as README.md')
  assert.ok(readmeEn.includes(`<p><b>${TAGLINE_EN}</b></p>`), 'README.md tagline must match')
  assert.ok(readmeZh.includes(`<p><b>${TAGLINE_ZH}</b></p>`), 'README_ZH.md tagline must match')
  assert.equal(pkg.description, `${TAGLINE_EN}.`, 'package.json description must match the English tagline')
  assert.ok(read('docs/releasing.md').includes(`| ${about} |`), 'GitHub About copy must match both taglines')
  assert.ok(about.length <= 350, 'GitHub About copy must fit the field limit')
})

test('READMEs carry the DSH Plugin listing statement and the documented web install command', () => {
  const statementEn =
    'This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.'
  const statementZh = '本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示插件信息。'
  const install = 'dsh plugin --profile web add dsh-widescreen-chat'

  assert.ok(read('README.md').includes(statementEn), 'README.md must carry the English listing statement')
  assert.ok(read('README_ZH.md').includes(statementZh), 'README_ZH.md must carry the Chinese listing statement')
  for (const readme of ['README.md', 'README_ZH.md']) {
    assert.ok(read(readme).includes(install), `${readme} must show the copyable web install command`)
  }
})

test('every shipped runtime, metadata and documentation asset is covered by files', () => {
  const required = [
    'index.js',
    'client.js',
    'cordis.patch.yml',
    'locale/en.json',
    'locale/zh.json',
    'icon.svg',
    'LICENSE',
    'README.md',
    'README_ZH.md',
    'CHANGELOG.md',
    'CHANGELOG_EN.md',
    'docs/DETAIL.md',
    'docs/DETAIL.zh.md',
    'docs/development.md',
    'docs/releasing.md',
    'docs/screenshots/install_before_window.png',
    'docs/screenshots/install_after_window.png',
  ]
  for (const relative of required) {
    assert.ok(existsSync(path.join(ROOT, relative)), `${relative} must exist`)
    assert.ok(isListedInFiles(relative), `${relative} must be included by package.json files`)
  }
  for (const entry of pkg.files) {
    assert.ok(!entry.startsWith('/') && !/^[a-zA-Z]:/.test(entry), `${entry} must be relative`)
    assert.ok(!entry.includes('..'), `${entry} must stay inside the package`)
  }
  for (const excluded of ['test', '.github', 'GITHUB-UPLOAD.md', 'PUBLISH.md', 'node_modules']) {
    assert.ok(!pkg.files.includes(excluded), `${excluded} must not be packed`)
    assert.ok(!isListedInFiles(excluded), `${excluded} must not be covered by files`)
  }
})

test('bundle patch, client module and host entry share the package identity', async () => {
  const patch = read('cordis.patch.yml')
  const client = read('client.js')
  assert.ok(patch.includes(`id: ${pkg.name}`))
  assert.ok(patch.includes(`name: '${pkg.name}'`))
  assert.ok(client.includes(`const PLUGIN_ID = '${pkg.name}'`))
  assert.equal((client.match(/__ModuleLoader__\.load\(/g) ?? []).length, 1)

  const host = await import(pathToFileURL(path.join(ROOT, 'index.js')).href)
  assert.equal(typeof host.apply, 'function')
})

test('client injects one owned style tag and removes it through ctx.effect cleanup', () => {
  const styles = []
  let definition
  const window = {
    __ModuleLoader__: {
      load(value) {
        definition = value
      },
    },
  }
  const document = {
    head: {
      appendChild(node) {
        styles.push(node)
      },
    },
    createElement(tagName) {
      return {
        tagName: tagName.toUpperCase(),
        dataset: {},
        textContent: '',
        remove() {
          const index = styles.indexOf(this)
          if (index !== -1) styles.splice(index, 1)
        },
      }
    },
  }

  vm.runInNewContext(read('client.js'), { window, document })

  assert.ok(definition, 'client must register itself with __ModuleLoader__.load')
  assert.equal(definition.id, pkg.name)
  assert.equal(typeof definition.factory, 'function')
  const plugin = definition.factory()
  assert.equal(typeof plugin.apply, 'function')

  assert.equal(styles.length, 0, 'loading the module must not inject anything yet')
  const disposers = []
  plugin.apply({
    effect(callback) {
      const dispose = callback()
      disposers.push(dispose)
      return dispose
    },
  })

  assert.equal(disposers.length, 1)
  assert.equal(typeof disposers[0], 'function')
  assert.equal(styles.length, 1)
  const [style] = styles
  assert.equal(style.tagName, 'STYLE')
  assert.equal(style.dataset.dshPlugin, pkg.name)
  assert.match(
    style.textContent,
    /\[data-conversation-content\]\s*\{\s*--dsh-chat-content-width:\s*calc\(/,
  )
  assert.match(
    style.textContent,
    /var\(--dsh-conversation-column-width,\s*100%\s*\)\s*\*\s*1\s*\)\s*!important/,
  )
  assert.match(style.textContent, /\[data-width-handle\]\s*\{\s*display:\s*none\s*!important/)

  disposers[0]()
  assert.equal(styles.length, 0, 'unloading must remove the injected style tag')
})

for (const [localeName, altFragment] of [
  ['en', 'dsh-widescreen-chat in DSH Desktop'],
  ['zh', 'dsh-widescreen-chat 在 DSH 桌面端'],
]) {
  test(`locale/${localeName}.json describes the plugin and points at exactly one detail image`, () => {
    const { meta } = JSON.parse(read(`locale/${localeName}.json`))
    assert.equal(meta.title, pkg.name, 'meta.title must be the exact package name in every locale')
    for (const key of ['title', 'description', 'detail']) {
      assert.equal(typeof meta[key], 'string', `meta.${key} must be a string`)
      assert.ok(meta[key].trim().length > 0, `meta.${key} must not be empty`)
    }
    assert.match(meta.detail, /^docs\/DETAIL(?:\.[a-z]+)?\.md$/)

    const docPath = meta.detail
    assert.ok(existsSync(path.join(ROOT, docPath)), `${docPath} must exist`)
    const lines = read(docPath).trimEnd().split(/\r?\n/)
    assert.equal(lines.length, 1, `${docPath} must contain exactly one line: one image, no prose`)

    const match = /^!\[([^\]]+)\]\(([^()\s]+)\)$/.exec(lines[0])
    assert.ok(match, `${docPath} must be a single Markdown image with alt text`)
    assert.ok(match[1].includes(altFragment), `${docPath} alt text must describe the feature`)
    assert.ok(!/^[a-z][a-z0-9+.-]*:/i.test(match[2]), 'detail image must use a relative path')

    const imagePath = path.posix.normalize(path.posix.join(path.posix.dirname(docPath), match[2]))
    assert.ok(imagePath.startsWith('docs/'), 'detail image must live inside the package docs')
    assert.ok(existsSync(path.join(ROOT, imagePath)), `${imagePath} must exist`)
    assert.deepEqual(pngSize(imagePath), { width: 1920, height: 1048 })
    assert.ok(isListedInFiles(docPath), `${docPath} must be included in the npm package`)
    assert.ok(isListedInFiles(imagePath), `${imagePath} must be included in the npm package`)
  })
}

test('before/after screenshots stay in docs and share the documented window size', () => {
  for (const relative of [
    'docs/screenshots/install_before_window.png',
    'docs/screenshots/install_after_window.png',
  ]) {
    assert.deepEqual(pngSize(relative), { width: 1920, height: 1048 })
    assert.ok(isListedInFiles(relative))
  }
  for (const readme of ['README.md', 'README_ZH.md']) {
    const text = read(readme)
    assert.ok(text.includes('](docs/screenshots/install_before_window.png)'))
    assert.ok(text.includes('](docs/screenshots/install_after_window.png)'))
    assert.ok(text.includes('1920×1048'))
  }
  assert.match(read('README.md'), /href="\.\/README_ZH\.md"/)
  assert.match(read('README_ZH.md'), /href="\.\/README\.md"/)
})

test('relative links in README, guides and changelogs resolve to existing files', () => {
  const markdownFiles = [
    'README.md',
    'README_ZH.md',
    'CHANGELOG.md',
    'CHANGELOG_EN.md',
    'AGENTS.md',
    'CONTRIBUTING.md',
    'docs/DETAIL.md',
    'docs/DETAIL.zh.md',
    'docs/development.md',
    'docs/releasing.md',
  ]

  for (const file of markdownFiles) {
    const text = read(file)
    const links = []
    for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      links.push(match[1])
    }
    for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      links.push(match[1])
    }

    for (const link of links) {
      if (link.startsWith('#')) continue
      if (/^(?:https?:|mailto:)/i.test(link)) continue
      const clean = link.replace(/^<|>$/g, '').split('#')[0].split('?')[0]
      if (!clean) continue
      const target = path.resolve(ROOT, path.dirname(file), decodeURIComponent(clean))
      const inside = path.relative(ROOT, target)
      assert.ok(
        inside !== '' && !inside.startsWith('..') && !path.isAbsolute(inside),
        `${file}: link ${link} escapes the repository`,
      )
      assert.ok(existsSync(target), `${file}: broken relative link ${link}`)
      assert.ok(statSync(target).isFile() || statSync(target).isDirectory())
    }
  }
})
