const SVG_NS = 'http://www.w3.org/2000/svg'

export function pixelSize(result, dpi) {
  const scale = dpi / 96
  return { width: Math.max(1, Math.round(result.width * scale)), height: Math.max(1, Math.round(result.height * scale)) }
}

// Resolve Pele's inherited colors while the SVG is still attached to the page.
// Standalone SVG viewers and image editors need concrete presentation attributes.
function standaloneSvg(svg, width, height, background) {
  const clone = svg.cloneNode(true)
  const originals = [svg, ...svg.querySelectorAll('*')]
  const copies = [clone, ...clone.querySelectorAll('*')]
  for (let i = 0; i < originals.length; i++) {
    const node = originals[i]
    const copy = copies[i]
    const style = getComputedStyle(node)
    for (const attr of node.attributes) {
      if (attr.name !== 'style' && attr.value.includes('var(')) {
        const value = style.getPropertyValue(attr.name)
        if (value) copy.setAttribute(attr.name, value)
      }
    }
    for (const name of Array.from(node.style)) {
      if (name.startsWith('--')) copy.style.removeProperty(name)
      else if (node.style.getPropertyValue(name).includes('var(')) {
        const value = style.getPropertyValue(name)
        copy.style.setProperty(name, value)
        if (name === 'rx' || name === 'ry') copy.setAttribute(name, value)
      }
    }
  }
  clone.setAttribute('width', width)
  clone.setAttribute('height', height)
  const rect = document.createElementNS(SVG_NS, 'rect')
  const box = svg.viewBox.baseVal
  rect.setAttribute('x', box.x)
  rect.setAttribute('y', box.y)
  rect.setAttribute('width', box.width)
  rect.setAttribute('height', box.height)
  rect.setAttribute('fill', background)
  clone.insertBefore(rect, clone.firstChild)
  return new Blob([new XMLSerializer().serializeToString(clone)], {type:'image/svg+xml;charset=utf-8'})
}

// Canvas encoders use a default density. Store the selected print density too.
function pngDensity(bytes, dpi) {
  const chunk = new Uint8Array(21)
  const view = new DataView(chunk.buffer)
  view.setUint32(0, 9)
  chunk.set([112, 72, 89, 115], 4) // pHYs
  const pixelsPerMeter = Math.round(dpi / 0.0254)
  view.setUint32(8, pixelsPerMeter)
  view.setUint32(12, pixelsPerMeter)
  chunk[16] = 1
  let crc = 0xffffffff
  for (const byte of chunk.subarray(4, 17)) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  view.setUint32(17, (crc ^ 0xffffffff) >>> 0)
  const original = new DataView(bytes.buffer)
  const parts = [bytes.subarray(0, 8)]
  for (let offset = 8; offset < bytes.length;) {
    const end = offset + 12 + original.getUint32(offset)
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8))
    if (type !== 'pHYs') parts.push(bytes.subarray(offset, end))
    if (type === 'IHDR') parts.push(chunk)
    offset = end
  }
  return new Blob(parts, {type:'image/png'})
}

function jpegDensity(bytes, dpi) {
  // APP0/JFIF stores X/Y density as big-endian unsigned integers.
  const jfif = new Uint8Array([255,224,0,16,74,70,73,70,0,1,1,1,dpi>>8,dpi&255,dpi>>8,dpi&255,0,0])
  const view = new DataView(bytes.buffer)
  for (let offset = 2; offset + 18 <= bytes.length && bytes[offset] === 255;) {
    const marker = bytes[offset + 1]
    if (marker === 0xda || marker === 0xd9) break
    if (marker === 0xe0 && String.fromCharCode(...bytes.subarray(offset + 4, offset + 9)) === 'JFIF\0') {
      bytes[offset + 11] = 1
      view.setUint16(offset + 12, dpi)
      view.setUint16(offset + 14, dpi)
      return new Blob([bytes], {type:'image/jpeg'})
    }
    offset += 2 + view.getUint16(offset + 2)
  }
  return new Blob([bytes.subarray(0, 2), jfif, bytes.subarray(2)], {type:'image/jpeg'})
}

export async function makeExport(svg, result, format, dpi, background) {
  if (format === 'SVG') return standaloneSvg(svg, result.width, result.height, background)
  const {width, height} = pixelSize(result, dpi)
  if (width > 16384 || height > 16384 || width * height > 48000000) {
    throw new Error('This image is too large for raster export. Choose a lower DPI or SVG.')
  }
  const image = new Image()
  const url = URL.createObjectURL(standaloneSvg(svg, width, height, background))
  try {
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('The image canvas is unavailable. Try exporting as SVG.')
    ctx.drawImage(image, 0, 0, width, height)
    const mime = format === 'PNG' ? 'image/png' : 'image/jpeg'
    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, 0.96))
    if (!blob) throw new Error('Image export failed. Try a lower DPI or SVG.')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    return format === 'PNG' ? pngDensity(bytes, dpi) : jpegDensity(bytes, dpi)
  } finally { URL.revokeObjectURL(url) }
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
