// Phases = English course lessons (src/lessons/*.md, track 'general') plus the certification
// guides (every src/content/phase*.js file, track from its `section`). Each track orders its
// phases by src/content/tracks.js and numbers them (N1, N2 … / C1, C2 …).
import { lessons } from '../lessons/index.js'
import { tracks, findTrack } from './tracks.js'

const modules = import.meta.glob('./phase*.js', { eager: true })

const certFiles = Object.keys(modules)
  .map(path => modules[path].default)
  .filter(Boolean)
  .sort((a, b) => a.number - b.number)

// Parts of a track, each resolved to its ordered phases. Phases of the track that no part
// lists go to the end of the last part, by number.
function resolveParts(track, pool) {
  const placed = new Set()
  const parts = track.parts.map(part => {
    const items = part.numbers
      ? pool.filter(p => p.number >= part.numbers[0] && p.number <= part.numbers[1])
      : part.ids.map(id => pool.find(p => p.id === id)).filter(Boolean)
    items.forEach(p => placed.add(p.id))
    return { ...part, items }
  })
  const rest = pool.filter(p => !placed.has(p.id))
  if (rest.length && parts.length) parts[parts.length - 1].items.push(...rest)
  return parts
}

const course = lessons.map(l => ({ ...l, section: 'general', short: String(l.number).padStart(2, '0') }))

const byTrack = {}
for (const track of tracks) {
  const pool = track.id === 'general' ? course : certFiles.filter(p => p.section === track.id)
  const parts = resolveParts(track, pool)
  let n = 0
  const ordered = parts.flatMap(part => part.items).map(p => {
    if (track.id === 'general') return p
    n += 1
    return { ...p, track: 'cert', label: `${track.short} ${n}`, short: `${track.short[0]}${n}` }
  })
  byTrack[track.id] = { parts: parts.map(part => ({ ...part, items: part.items.map(p => ordered.find(o => o.id === p.id)) })), phases: ordered }
}

export const phases = tracks.flatMap(t => byTrack[t.id].phases)

export const findPhase = id => phases.find(p => p.id === id)

export const allTopics = phases.flatMap(p => p.topics.map(t => ({ ...t, phase: p })))

export const topicKey = (phaseId, topicId) => `${phaseId}/${topicId}`

export const phasesOf = trackId => byTrack[trackId]?.phases || []

export const partsOf = trackId => byTrack[trackId]?.parts || []

// The General lessons a track lists as "before you start".
export const prereqsOf = trackId => (findTrack(trackId)?.prereqs || [])
  .map(num => course.find(l => l.number === num))
  .filter(Boolean)

export { tracks, findTrack }
