import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view'
import { history, defaultKeymap, historyKeymap, indentMore, indentLess } from '@codemirror/commands'
import { HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { setDiagnostics } from '@codemirror/lint'
import { tags } from '@lezer/highlight'

const mermaid = StreamLanguage.define({
  token(stream) {
    if (stream.eatSpace()) return null
    if (stream.match('%%')) { stream.skipToEnd(); return 'comment' }
    if (stream.match(/^(flowchart(?:-elk)?|graph|sequenceDiagram|stateDiagram(?:-v2)?|classDiagram|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|quadrantChart|requirementDiagram|block-beta|subgraph|end|participant|actor|note|loop|alt|else|opt|par|classDef|class|style|linkStyle|direction|section|title|state|autonumber)\b/i)) return 'keyword'
    if (stream.match(/^(TD|TB|BT|LR|RL)\b/)) return 'atom'
    if (stream.match(/^"[^"]*"|^'[^']*'|^\|[^|]*\|/)) return 'string'
    if (stream.match(/^(?:[-=.]+[>ox]?|<[-=.]+|>>?|:::|::|\|\||\bo\{)/)) return 'operator'
    if (stream.match(/^[\[\]{}()]/)) return 'bracket'
    if (stream.match(/^[\w-]+/)) return null
    stream.next()
    return null
  }
})
const colors = HighlightStyle.define([
  { tag:tags.keyword, color:'var(--kw)', fontWeight:'600' },
  { tag:tags.comment, color:'var(--comment)', fontStyle:'italic' },
  { tag:tags.atom, color:'var(--atom)' },
  { tag:[tags.operator, tags.bracket], color:'var(--op)' },
  { tag:tags.string, color:'var(--string)' }
])

export function createEditor(parent, source, onChange) {
  return new EditorView({
    parent,
    state: EditorState.create({
      doc: source,
      extensions: [
        lineNumbers(), highlightActiveLineGutter(), highlightActiveLine(), history(), drawSelection(),
        mermaid, syntaxHighlighting(colors),
        keymap.of([...defaultKeymap, ...historyKeymap, { key:'Mod-]', run:indentMore }, { key:'Mod-[', run:indentLess }]),
        EditorView.contentAttributes.of({ 'aria-label':'Mermaid source', spellcheck:'false', autocapitalize:'off', autocorrect:'off' }),
        EditorView.updateListener.of(update => {
          if (update.docChanged) onChange(update.state.doc.toString())
        })
      ]
    })
  })
}

export function markError(view, error) {
  const { doc } = view.state
  let diagnostic
  if (error?.line || error?.code === 'unsupported-diagram') {
    const firstContent = doc.toString().search(/^(?!\s*%%)[^\S\n]*\S/m)
    const number = error.line || doc.lineAt(Math.max(0, firstContent)).number
    const line = doc.line(Math.min(doc.lines, Math.max(1, number)))
    const column = Math.max(0, (error.column || 1) - 1)
    const from = line.from + Math.min(column, Math.max(0, line.length - 1))
    diagnostic = { from, to:line.to, severity:'error', message:error.message }
  }
  view.dispatch(setDiagnostics(view.state, diagnostic ? [diagnostic] : []))
  return diagnostic?.from
}
