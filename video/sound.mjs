import { spawnSync } from 'node:child_process'
import ff from 'ffmpeg-ffprobe-static'

// A centred mono voice gains 3 LU when copied into both stereo channels.
export const voiceLevel = 'loudnorm=I=-22:TP=-2:LRA=11'

// Use one gain across the whole demonstration so muting a stem still has
// its real effect. Leave true-peak headroom for the AAC encode.
export function musicLevel(inputs, filter) {
  const result = spawnSync(ff.ffmpegPath, ['-hide_banner', ...inputs, '-vn',
    '-af', `${filter},ebur128=peak=true:framelog=verbose`, '-f', 'null', '-'], { encoding: 'utf8' })
  if (result.status !== 0) throw Error('Could not measure the app audio')
  const loudness = Number(result.stderr.match(/I:\s+(-?[\d.]+) LUFS/)?.[1])
  const peak = Number(result.stderr.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1])
  if (!Number.isFinite(loudness) || !Number.isFinite(peak)) throw Error('No measurable app audio')
  const gain = Math.min(-17 - loudness, -1.8 - peak)
  console.log(`App audio: ${loudness} LUFS, applying ${gain.toFixed(1)} dB`)
  return `volume=${gain.toFixed(2)}dB`
}
