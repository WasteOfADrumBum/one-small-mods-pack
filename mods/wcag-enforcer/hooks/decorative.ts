// Which CSS-module classes style only decorative text: text inside an element
// marked aria-hidden="true" in every component that uses the class. Such text
// is a drawn logo or ornament, which WCAG 1.4.3 exempts ("Logotypes" and
// "Incidental: pure decoration"), so a contrast pair on it is not a failure.
// This reads component source as text; it does not run or render anything.

const MODULE_IMPORT = /import\s+(\w+)\s+from\s+['"]([^'"]+\.module\.(?:css|scss|sass|less))['"]/g
const HIDDEN = /aria-hidden\s*=\s*(?:"true"|'true'|\{\s*true\s*\}|\{\s*['"]true['"]\s*\})/

/** The end of the JSX opening tag that starts at `start` (`<`), skipping quotes and `{...}`. */
function tagEnd(text: string, start: number): number {
  let depth = 0
  let quote = ''
  for (let i = start + 1; i < text.length; i++) {
    const c = text[i]!
    if (quote !== '') {
      if (c === quote) quote = ''
    } else if (c === '"' || c === "'" || c === '`') quote = c
    else if (c === '{') depth++
    else if (c === '}') depth--
    else if (c === '>' && depth === 0) return i
  }
  return -1
}

/** The [start, end) spans of every element marked aria-hidden="true", children included. */
export function hiddenSpans(text: string): Array<[number, number]> {
  const spans: Array<[number, number]> = []
  for (const m of text.matchAll(/<([A-Za-z][\w.]*)\b/g)) {
    const start = m.index!
    const end = tagEnd(text, start)
    if (end < 0) continue
    const open = text.slice(start, end + 1)
    if (!HIDDEN.test(open)) continue
    if (open.endsWith('/>')) {
      spans.push([start, end + 1])
      continue
    }
    // Find the matching close tag, counting nested elements of the same name.
    const name = m[1]!.replace(/\./g, '\\.')
    const tags = new RegExp(`<${name}\\b|</${name}\\s*>`, 'g')
    tags.lastIndex = end + 1
    let depth = 1
    let close = -1
    for (let t = tags.exec(text); t !== null; t = tags.exec(text)) {
      if (t[0].startsWith('</')) {
        if (--depth === 0) {
          close = t.index + t[0].length
          break
        }
      } else {
        const e = tagEnd(text, t.index)
        if (e > 0 && !text.slice(t.index, e + 1).endsWith('/>')) depth++
      }
    }
    if (close > 0) spans.push([start, close])
  }
  return spans
}

const baseName = (p: string) => p.replace(/\\/g, '/').split('/').pop() ?? p

/**
 * For each CSS module file, the classes that components use only inside
 * aria-hidden elements. `components` maps a component path to its source;
 * a module is matched to its importers by file name.
 */
export function decorativeClasses(components: ReadonlyMap<string, string>): Map<string, Set<string>> {
  const hidden = new Map<string, Set<string>>()
  const shown = new Map<string, Set<string>>()
  const note = (map: Map<string, Set<string>>, mod: string, cls: string) => {
    const set = map.get(mod) ?? new Set<string>()
    set.add(cls)
    map.set(mod, set)
  }
  for (const text of components.values()) {
    const spans = hiddenSpans(text)
    for (const imp of text.matchAll(MODULE_IMPORT)) {
      const ident = imp[1]!
      const mod = baseName(imp[2]!)
      const use = new RegExp(`\\b${ident}(?:\\.([A-Za-z_][\\w]*)|\\[\\s*['"]([^'"]+)['"]\\s*\\])`, 'g')
      for (const u of text.matchAll(use)) {
        const cls = u[1] ?? u[2]!
        const at = u.index!
        note(spans.some(([s, e]) => at > s && at < e) ? hidden : shown, mod, cls)
      }
    }
  }
  const result = new Map<string, Set<string>>()
  for (const [mod, classes] of hidden) {
    const only = new Set([...classes].filter(c => !(shown.get(mod)?.has(c) ?? false)))
    if (only.size > 0) result.set(mod, only)
  }
  return result
}

/**
 * Whether every element a selector can match sits inside decorative text: each
 * comma-separated part names at least one class that is used only inside
 * aria-hidden elements (the element itself, or an ancestor in a descendant selector).
 */
export function selectorIsDecorative(selector: string, classes: ReadonlySet<string>): boolean {
  const parts = selector.split(',').map(p => p.trim()).filter(p => p !== '')
  if (parts.length === 0) return false
  return parts.every(part => {
    // Ignore classes inside :not(...) and other functional pseudo-classes.
    const plain = part.replace(/:[\w-]+\([^)]*\)/g, '')
    return [...plain.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].some(m => classes.has(m[1]!))
  })
}
