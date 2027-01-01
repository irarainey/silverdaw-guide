const stamp = ms => new Date(ms).toISOString().slice(11, 23).replace('.', ',')

export function subtitles(cues) {
  return cues.map(({ id, start, end, caption }) =>
    `${id}\n${stamp(start)} --> ${stamp(end)}\n${caption}\n`).join('\n')
}

// Reserve room backwards from each music boundary, then stay as close as
// possible to the original actions. Never move the music or rush a line.
export function placeSpeech(cues, duration) {
  const latest = []
  let boundary = duration
  for (let i = cues.length - 1; i >= 0; i--) {
    const cue = cues[i]
    if (cue.music) {
      boundary = cue.start - 150
    } else {
      latest[i] = Math.min(cue.start + 1000, boundary - cue.speech)
      boundary = latest[i] - 240
    }
  }
  let earliest = 0
  for (const [i, cue] of cues.entries()) {
    if (cue.music) {
      earliest = cue.end + 100
      continue
    }
    const start = Math.max(earliest, Math.min(cue.start, latest[i]))
    if (start > latest[i] || start < cue.start - 1000) {
      throw Error(`Cue ${cue.id} needs more time. Shorten the script or record a longer take.`)
    }
    cue.start = start
    cue.end = start + cue.speech
    earliest = cue.end + 240
  }
}
