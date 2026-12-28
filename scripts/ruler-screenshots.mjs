export async function captureRulerExamples({ page, button, frame, box }) {
  const grid = page.getByRole('combobox', { name: 'Timeline snap grid' })
  await grid.selectOption({ label: 'Beat' })
  await grid.locator('option:checked', { hasText: /^Beat$/ }).waitFor({ state: 'attached' })

  // M toggles rather than adds. Start with no markers in the disposable copy.
  await button('Edit').click()
  const clear = button('Clear All Markers')
  await clear.waitFor()
  if (await clear.isEnabled()) await clear.click()
  else await page.mouse.click(box.x + 120, box.y + 14)
  await clear.waitFor({ state: 'hidden' })

  const x = box.x + box.width / 2
  const position = page.getByTitle('Bar.Beat.Sub', { exact: true })
  const atPosition = text => position.and(page.getByText(text, { exact: true }))
  async function seek(offset) {
    const previous = await position.innerText()
    await page.mouse.click(x + offset, box.y + 14)
    // The engine reports the seek asynchronously. Don't set a marker at the old beat.
    await atPosition(previous).waitFor({ state: 'hidden' })
  }
  await seek(820)
  await seek(120)
  const left = await position.innerText()
  await page.keyboard.press('m')
  await seek(440)
  const right = await position.innerText()
  await page.keyboard.press('m')
  await seek(280)
  const middle = await position.innerText()
  if (new Set([left, middle, right]).size !== 3) {
    throw new Error('Marker scene requires three distinct ruler positions')
  }

  // Check each marker from between them, not from a rounded marker position.
  for (const [direction, target] of [['Left', left], ['Right', right]]) {
    await page.keyboard.press(`Control+Arrow${direction}`)
    await atPosition(target).waitFor()
    await seek(280)
    await atPosition(middle).waitFor()
  }
  await page.mouse.move(0, box.y)
  await frame('timeline-markers', { x, y: box.y, width: 560, height: 125 })

  // Keep the marker triangles and playhead off the elapsed-time labels.
  await button('Edit').click()
  await clear.click()
  await seek(820)
  async function setRulerLabels(name) {
    await button('Edit').click()
    await page.getByRole('button', { name: /^Preferences/ }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('tab', { name: 'Timeline', exact: true }).click()
    await dialog.getByRole('radio', { name }).check()
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await dialog.waitFor({ state: 'hidden' })
  }
  await setRulerLabels('Elapsed time')
  await frame('timeline-time-ruler', { x, y: box.y, width: 760, height: 125 })
  await setRulerLabels('Bar numbers')
}
