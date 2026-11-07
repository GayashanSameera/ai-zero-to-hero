// Dump every Exam Guide phase/topic to JSON for the video generator.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const contentDir = path.join(root, 'src/content')
const out = process.argv[2] || path.join(root, 'videos/topics.json')
const files = fs.readdirSync(contentDir).filter(f => /^phase.*\.js$/.test(f))
  .sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)))
const guides = []
for (const file of files) {
  const p = (await import(pathToFileURL(path.join(contentDir, file)).href)).default
  guides.push({
    id: p.id, number: p.number, title: p.title, summary: p.summary,
    topics: p.topics.map(t => ({
      id: t.id, title: t.title, plain: t.plain, analogy: t.analogy, body: t.body,
      example: t.example, internGuide: t.internGuide, keyPoints: t.keyPoints, terms: t.terms,
    })),
  })
}
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(guides, null, 1))
console.log(`Exported ${guides.reduce((n, g) => n + g.topics.length, 0)} topics in ${guides.length} guides to ${out}`)
