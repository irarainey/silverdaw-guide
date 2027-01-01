const descriptions = {
  Vocals: 'The singing',
  Drums: 'The drum beat',
  Bass: 'The bass line',
  Other: 'The rest of the mix',
}
export const stems = Object.keys(descriptions)

export function stemCallouts(page, tiles, glide) {
  const overlay = page.locator('#stem-callouts')
  let stemPoints
  async function show() {
    stemPoints = await tiles.evaluateAll((items, descriptions) => {
      const boxes = Object.entries(descriptions).map(([name, detail]) => {
        const matches = items.filter(item => item.dataset.libraryItemName.startsWith(`${name} `))
        if (matches.length !== 1) throw Error(`Cannot identify the ${name} Library item`)
        return { name, detail, rect: matches[0].getBoundingClientRect() }
      })
      const layer = document.createElement('div')
      layer.id = 'stem-callouts'
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;font-family:Segoe UI,sans-serif'
      const left = Math.min(...boxes.map(b => b.rect.left))
      const right = Math.max(...boxes.map(b => b.rect.right))
      const top = Math.min(...boxes.map(b => b.rect.top))
      const heading = document.createElement('div')
      heading.textContent = 'Four new stems in the Library, each on its own track'
      heading.style.cssText = `position:absolute;left:${left}px;top:${top - 196}px;width:${right - left}px;
        background:#101d2a;color:white;font-size:27px;font-weight:600;line-height:50px;text-align:center;border-radius:9px`
      layer.append(heading)
      const points = boxes.map(({ name, detail, rect: r }) => {
        const frame = document.createElement('div')
        frame.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;
          outline:3px solid #5eead4;border-radius:6px;transition:opacity 150ms`
        const card = document.createElement('div')
        card.style.cssText = `position:absolute;top:-138px;width:100%;padding:9px 0;background:#101d2a;
          border-bottom:3px solid #5eead4;border-radius:7px;color:white;text-align:center;font-size:20px;line-height:28px`
        const title = document.createElement('strong')
        title.textContent = name
        title.style.cssText = 'display:block;color:#5eead4;font-size:24px;line-height:31px'
        card.append(title, detail)
        const line = document.createElement('div')
        line.style.cssText = 'position:absolute;bottom:100%;left:50%;height:58px;width:3px;background:#5eead4'
        frame.append(line, card)
        layer.append(frame)
        return [r.left + r.width / 2, r.top + r.height / 2]
      })
      document.body.append(layer)
      return points
    }, descriptions)
    const centre = [stemPoints.reduce((sum, p) => sum + p[0], 0) / stemPoints.length, stemPoints[0][1]]
    await glide(centre, 900)
    return centre
  }
  async function highlightStem(index) {
    await overlay.evaluate((layer, active) => {
      Array.from(layer.children).slice(1).forEach((el, i) => {
        el.style.opacity = i === active ? '1' : '0.72'
        el.style.outlineWidth = i === active ? '5px' : '2px'
      })
    }, index)
    await glide(stemPoints[index], 450)
  }
  return {
    show,
    actions: Object.fromEntries(stems.map((name, index) => [name.toLowerCase(), () => highlightStem(index)])),
    remove: () => overlay.evaluate(layer => layer.remove()),
  }
}
