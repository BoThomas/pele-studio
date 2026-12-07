const light = {
  bg:'#fcfcfd', fg:'#293440', muted:'#5b6672', line:'#697580', surface:'#e8edf7',
  'surface-alt':'#f1f3f8', border:'#9aa9bd', accent:'#c44c30', critical:'#b44c4c', radius:'6px',
  start:['#fbe4d9','#c98669'], decision:['#fff0c8','#bc9a4f'], end:['#def0e4','#81a98b']
}
const dark = {
  bg:'#1e2227', fg:'#eef1f5', muted:'#c1cad4', line:'#a5b1bd', surface:'#363e50',
  'surface-alt':'#2c323b', border:'#7c8ca4', accent:'#ffac8c', critical:'#f79b99', radius:'6px',
  start:['#51382e','#c38e76'], decision:['#49412b','#bda05f'], end:['#304a3c','#82ae91']
}
export function applyDiagramTheme(svg, theme) {
  const palette = theme === 'dark' ? dark : light
  for (const [key, value] of Object.entries(palette)) {
    if (typeof value === 'string') svg.style.setProperty('--pele-' + key, value)
  }
  for (const [shape, colors] of [['stadium',palette.start], ['diam',palette.decision], ['rounded',palette.end]]) {
    for (const node of svg.querySelectorAll('.pele-shape-' + shape)) {
      node.style.setProperty('--_s', colors[0])
      node.style.setProperty('--_b', colors[1])
    }
  }
  return palette.bg
}

export function previewCanvas() {
  const el = document.getElementById('viewport')
  const diagram = document.getElementById('diagram')
  const zoom = document.getElementById('zoom')
  const minus = document.getElementById('minus')
  const plus = document.getElementById('plus')
  const fitButton = document.getElementById('fit')
  let result, scale = 1, x = 0, y = 0, drag
  let fitted = true
  const minScale = () => Math.min(.1, fitScale())
  const fitScale = () => result ? Math.min(1.25, Math.max(20, el.clientWidth - 44) / result.width, Math.max(20, el.clientHeight - 80) / result.height) : 1
  function move() {
    minus.disabled = !result || scale <= minScale() + 0.00001
    plus.disabled = !result || scale >= 6
    fitButton.disabled = !result
    zoom.textContent = result ? Math.round(scale * 100) + '%' : '—'
    if (result) diagram.style.transform = 'translate(' + (x - result.width * scale / 2) + 'px,' + (y - result.height * scale / 2 - 3) + 'px) scale(' + scale + ')'
  }
  function fit() {
    fitted = true
    scale = fitScale()
    x = y = 0
    move()
  }
  function zoomBy(factor) {
    if (!result) return
    const next = Math.min(6, Math.max(minScale(), scale * factor))
    x *= next / scale
    y *= next / scale
    scale = next
    fitted = false
    move()
  }
  plus.onclick = () => zoomBy(1.25)
  minus.onclick = () => zoomBy(1 / 1.25)
  fitButton.onclick = fit
  el.addEventListener('keydown', e => {
    if (!result) return
    if (e.key === '+' || e.key === '=') zoomBy(1.25)
    else if (e.key === '-') zoomBy(.8)
    else if (e.key === '0') fit()
    else if (e.key.startsWith('Arrow')) {
      fitted = false
      x += ({ArrowLeft:-32,ArrowRight:32}[e.key] || 0)
      y += ({ArrowUp:-32,ArrowDown:32}[e.key] || 0)
      move()
    } else return
    e.preventDefault()
  })
  el.addEventListener('wheel', e => {
    if (!result || (!e.ctrlKey && !e.metaKey)) return
    e.preventDefault()
    zoomBy(Math.exp(-Math.max(-50,Math.min(50,e.deltaY))*.01))
  }, {passive:false})
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !result) return
    drag = { startX:e.clientX, startY:e.clientY, x, y, id:e.pointerId }
    el.setPointerCapture(e.pointerId)
    el.classList.add('dragging')
  })
  el.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    fitted = false
    x = drag.x + e.clientX - drag.startX
    y = drag.y + e.clientY - drag.startY
    move()
  })
  el.addEventListener('lostpointercapture', () => { drag = null; el.classList.remove('dragging') })
  new ResizeObserver(() => fitted ? fit() : move()).observe(el)
  return {
    set(next) {
      result = next
      diagram.innerHTML = next?.svg ?? ''
      fit()
    }
  }
}
