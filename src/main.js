import '@fontsource-variable/dm-sans/wght.css'
import './style.css'
import { render } from 'pele'
import { isolateHistory } from '@codemirror/commands'
import { examples } from './examples.js'
import { createEditor, markError } from './editor.js'
import { fillIcons, icon } from './icons.js'
import { previewCanvas, applyDiagramTheme } from './canvas.js'
import { pixelSize, makeExport, downloadBlob } from './export.js'

const $ = id => document.getElementById(id)
const storageKey = 'pele-studio.workspace.v1'
let stored
try { stored = JSON.parse(localStorage.getItem(storageKey)) } catch {}
const prefs = {
  source: typeof stored?.source === 'string' ? stored.source : examples.Flowchart,
  theme: stored?.theme === 'dark' ? 'dark' : 'light',
  format: ['PNG','JPEG','SVG'].includes(stored?.format) ? stored.format : 'PNG',
  dpi: [72,96,150,300,600].includes(stored?.dpi) ? stored.dpi : 96
}
fillIcons()
const canvas = previewCanvas()
let result, valid = false, renderingTimer, errorPosition, noticeTimer, busy = false
let warnedAboutStorage = false
let background
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs))
    warnedAboutStorage = false
  } catch {
    if (!warnedAboutStorage) notice('Browser storage is unavailable. Copy your source before closing.')
    warnedAboutStorage = true
  }
}
function notice(message) {
  clearTimeout(noticeTimer)
  $('notice').textContent = message
  $('notice').hidden = false
  noticeTimer = setTimeout(() => { $('notice').hidden = true }, 3400)
}
function refreshExport() {
  const vector = prefs.format === 'SVG'
  $('format').value = prefs.format
  $('dpi').value = vector ? 'vector' : String(prefs.dpi)
  $('dpi').disabled = vector
  $('download').disabled = !valid || busy
  $('download').lastElementChild.textContent = busy ? 'Exporting…' : 'Download ' + prefs.format
  if (!result || !valid) {
    $('dimensions').textContent = 'Waiting for a valid diagram'
    return
  }
  const { width, height } = pixelSize(result, vector ? 96 : prefs.dpi)
  $('dimensions').textContent = vector ? '' : width + ' × ' + height + ' px'
}
function theme() {
  document.documentElement.dataset.theme = prefs.theme
  $('light').setAttribute('aria-pressed', prefs.theme === 'light')
  $('dark').setAttribute('aria-pressed', prefs.theme === 'dark')
  document.querySelector('meta[name=theme-color]').content = prefs.theme === 'dark' ? '#191c20' : '#f7f8fa'
  const svg = $('diagram').firstElementChild
  if (svg) background = applyDiagramTheme(svg, prefs.theme)
}
function draw() {
  $('error').hidden = true
  $('stale-notice').hidden = true
  $('stage').classList.remove('stale')
  valid = false
  if (!prefs.source.trim()) {
    result = null
    canvas.set(null)
    $('empty').lastElementChild.textContent = 'Add Mermaid source to see a preview.'
    markError(editor, null)
  } else {
    try {
      const next = render(prefs.source, { responsive:false, autoDirection:false, images:false, links:false, fontFamily:'Arial', fontSize:16, padding:18 })
      result = next
      canvas.set(next)
      theme()
      valid = true
      markError(editor, null)
    } catch (error) {
      errorPosition = markError(editor, error)
      const location = error.line ? 'Line ' + error.line + (error.column ? ', column ' + error.column : '') : 'Diagram error'
      $('error-location').textContent = location
      $('error-message').textContent = error.message.split(/\n-+\^\s*\n/).at(-1)
      $('error').hidden = false
      $('empty').lastElementChild.textContent = 'Fix the source error to preview your diagram.'
      $('stage').classList.add('stale')
      $('stale-notice').hidden = !result
    }
  }
  $('empty').hidden = !!result
  refreshExport()
}
const editor = createEditor($('editor'), prefs.source, value => {
  prefs.source = value
  save()
  valid = false
  refreshExport()
  clearTimeout(renderingTimer)
  renderingTimer = setTimeout(draw, 140)
})
$('error-location').onclick = () => {
  editor.focus()
  if (errorPosition !== undefined) editor.dispatch({selection:{anchor:errorPosition},scrollIntoView:true})
}
for (const mode of ['light','dark']) $(mode).onclick = () => { prefs.theme = mode; theme(); save() }
$('format').onchange = () => { prefs.format = $('format').value; refreshExport(); save() }
$('dpi').onchange = () => { prefs.dpi = Number($('dpi').value); refreshExport(); save() }
$('download').onclick = async () => {
  if (!valid || busy) return
  const format = prefs.format
  const name = (prefs.source.match(/^\s*%%\s+([^\n]+)/m)?.[1] || result.type).trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60).toLowerCase() || 'diagram'
  busy = true
  refreshExport()
  try {
    const blob = await makeExport($('diagram').firstElementChild, result, format, prefs.dpi, background)
    downloadBlob(blob, name + (format === 'JPEG' ? '.jpg' : '.' + format.toLowerCase()))
    notice(format + ' exported')
  } catch (error) { notice(error.message || 'Could not export this diagram.') }
  finally { busy = false; refreshExport() }
}
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(editor.state.doc.toString())
    notice('Source copied')
  } catch {
    editor.dispatch({selection:{anchor:0,head:editor.state.doc.length}})
    editor.focus()
    notice('Source selected. Use your keyboard to copy.')
  }
}
function closeExamples() {
  $('example-menu').hidden = true
  $('examples').setAttribute('aria-expanded','false')
}
$('examples').onclick = () => {
  if (!$('example-menu').hidden) return closeExamples()
  $('example-menu').hidden = false
  $('examples').setAttribute('aria-expanded','true')
  $('example-menu').firstElementChild.focus()
}
for (const [name, source] of Object.entries(examples)) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = name
  button.onclick = () => {
    closeExamples()
    editor.dispatch({changes:{from:0,to:editor.state.doc.length,insert:source},selection:{anchor:0},annotations:isolateHistory.of('full'),scrollIntoView:true})
    editor.focus()
    notice('Example loaded. Undo to restore your source.')
  }
  $('example-menu').append(button)
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.example-wrap')) closeExamples() })
document.addEventListener('focusin', e => { if (!e.target.closest('.example-wrap')) closeExamples() })
$('example-menu').addEventListener('keydown', e => {
  if (!['ArrowDown','ArrowUp'].includes(e.key)) return
  e.preventDefault()
  const items = [...$('example-menu').children]
  const at = items.indexOf(document.activeElement)
  items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus()
})
function updateExpanded() {
  const expanded = !!document.fullscreenElement || document.body.classList.contains('expanded')
  const btn = $('expand')
  btn.setAttribute('aria-pressed', expanded)
  btn.title = expanded ? 'Exit expanded preview' : 'Expand preview'
  btn.setAttribute('aria-label',btn.title)
  btn.innerHTML = icon(expanded ? 'collapse' : 'expand')
}
$('expand').onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen()
  else if (document.body.classList.contains('expanded')) document.body.classList.remove('expanded')
  else {
    try { await document.querySelector('.preview-panel').requestFullscreen() }
    catch { document.body.classList.add('expanded') }
  }
  updateExpanded()
}
document.addEventListener('fullscreenchange', updateExpanded)
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (!$('example-menu').hidden) { closeExamples(); $('examples').focus() }
  if (document.body.classList.contains('expanded')) { document.body.classList.remove('expanded'); updateExpanded(); $('expand').focus() }
})
theme()
draw()
save()
