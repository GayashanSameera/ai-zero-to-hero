import React, { useMemo, useState, useEffect } from 'react'
import { phases, findPhase, allTopics, topicKey, tracks, findTrack, phasesOf, partsOf, prereqsOf } from './content/index.js'
import { labs } from './labs/index.js'
import { useHashRoute, useStoredState, useUser } from './hooks.js'
import { supabase, sendLoginLink, signOut } from './sync.js'
import { CodeBlock, Quiz } from './components/Common.jsx'
import Markdown, { SiBox } from './components/Markdown.jsx'
import Exam, { TopicExamQuestions } from './components/Exam.jsx'

export default function App() {
  const route = useHashRoute()
  const [learned, setLearned] = useStoredState('learned', {})
  const [scores, setScores] = useStoredState('quizScores', {})
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || '')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => setMenuOpen(false), [route.join('/')])

  const toggleTheme = () => {
    const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch (e) { /* ignore */ }
    setTheme(next)
  }

  const [section, phaseId, topicId] = route
  let page
  if (section === 'p' && findPhase(phaseId)) {
    const phase = findPhase(phaseId)
    const topic = topicId && phase.topics.find(t => t.id === topicId)
    page = topic
      ? <TopicPage phase={phase} topic={topic} learned={learned} setLearned={setLearned} />
      : <PhasePage phase={phase} learned={learned} scores={scores} setScores={setScores} />
  } else if (section === 'track' && findTrack(phaseId)) {
    page = <TrackPage track={findTrack(phaseId)} learned={learned} scores={scores} />
  } else if (section === 'glossary') {
    page = <Glossary />
  } else if (section === 'exam') {
    page = <Exam route={route} />
  } else {
    page = <Home learned={learned} scores={scores} />
  }

  return (
    <div className="shell">
      <div className="topbar">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menu">☰ Menu</button>
        <strong>AI Zero to Hero</strong>
        <button type="button" className="ghost" onClick={toggleTheme} aria-label="Theme">◐</button>
      </div>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
      <Sidebar open={menuOpen} route={route} learned={learned} toggleTheme={toggleTheme} />
      <main className="main">
        <div className="content">{page}</div>
      </main>
    </div>
  )
}

function phaseProgress(phase, learned) {
  const done = phase.topics.filter(t => learned[topicKey(phase.id, t.id)]).length
  return { done, total: phase.topics.length }
}

function trackProgress(trackId, learned) {
  const topics = phasesOf(trackId).flatMap(p => p.topics.map(t => topicKey(p.id, t.id)))
  const done = topics.filter(k => learned[k]).length
  return { done, total: topics.length, pct: topics.length ? Math.round((done / topics.length) * 100) : 0 }
}

// The track the reader is in: the track page itself, or the track of the lesson being read.
function currentTrack(route) {
  const [section, id] = route
  if (section === 'track') return findTrack(id)
  if (section === 'p') return findTrack(findPhase(id)?.section)
  return null
}

function Sidebar({ open, route, learned, toggleTheme }) {
  const [section, phaseId, topicId] = route
  const current = currentTrack(route)
  const link = p => {
    const { done, total } = phaseProgress(p, learned)
    const active = section === 'p' && phaseId === p.id
    return (
      <div key={p.id}>
        <a href={`#/p/${p.id}`} className={'phase-link' + (active && !topicId ? ' active' : '')}>
          <span className={'phase-num' + (total && done === total ? ' done' : '')}>{done === total && total ? '✓' : p.short}</span>
          <span className="grow">{p.title}<small>{done}/{total} topics</small></span>
        </a>
        {active && (
          <div className="topic-list">
            {p.topics.map(t => (
              <a key={t.id} href={`#/p/${p.id}/${t.id}`} className={topicId === t.id ? 'active' : ''}>
                {learned[topicKey(p.id, t.id)] ? <span className="tick">✓</span> : null}
                <span>{t.title}</span>
                {t.lab && labs[t.lab] ? <span className="lab-dot" title="Interactive lab" /> : null}
              </a>
            ))}
          </div>
        )}
      </div>
    )
  }
  return (
    <nav className={'sidebar' + (open ? ' open' : '')} aria-label="Roadmap">
      <div className="brand">
        <a href="#/">AI <span>Zero → Hero</span></a>
        <button type="button" className="ghost" onClick={toggleTheme} title="Light / Dark">◐</button>
      </div>
      <div className="nav-links">
        <a href="#/" className={!section ? 'active' : ''}>🏠 Home</a>
        <a href="#/glossary" className={section === 'glossary' ? 'active' : ''}>🔎 Search terms (Glossary)</a>
        <a href="#/exam" className={section === 'exam' ? 'active' : ''}>📝 Exam Practice (NCA-GENL + CCAR-F)</a>
      </div>
      <Account />
      <div className="nav-label">Tracks</div>
      <div className="nav-links">
        {tracks.map(t => (
          <a key={t.id} href={`#/track/${t.id}`} className={current?.id === t.id ? 'active' : ''}>
            {t.icon} {t.title}<small className="muted"> · {trackProgress(t.id, learned).pct}%</small>
          </a>
        ))}
      </div>
      {current && (
        <>
          <div className="nav-label">{current.title}</div>
          <div className="nav-links">{phasesOf(current.id).map(link)}</div>
        </>
      )}
    </nav>
  )
}

function Account() {
  const user = useUser()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(null)
  if (!supabase) return null

  if (user) {
    return (
      <div className="account">
        <span className="muted">☁️ Progress sync: <strong>{user.email}</strong></span>
        <button type="button" onClick={signOut}>Sign out</button>
      </div>
    )
  }

  const submit = async e => {
    e.preventDefault()
    setStatus('sending')
    try {
      await sendLoginLink(email.trim())
      setStatus('sent')
    } catch (err) {
      setStatus(err.message)
    }
  }
  return (
    <form className="account" onSubmit={submit}>
      <span className="muted">Sign in with your email to see your progress on any device.</span>
      <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
      <button type="submit" className="primary" disabled={status === 'sending'}>Email login link</button>
      {status === 'sent' && <span className="muted">Check your inbox and click the link.</span>}
      {status && status !== 'sent' && status !== 'sending' && <span className="error">{status}</span>}
    </form>
  )
}

function PhaseCard({ p, learned, scores }) {
  const { done, total } = phaseProgress(p, learned)
  const labsHere = p.topics.filter(t => t.lab && labs[t.lab]).length
  return (
    <a href={`#/p/${p.id}`} className="phase-card">
      <div className="top">
        <span className="eyebrow">{p.label}</span>
        {scores[p.id] !== undefined && <span className="chip done">Quiz {scores[p.id]}/{p.quiz?.length}</span>}
      </div>
      <h3>{p.title}</h3>
      <p>{p.summary}</p>
      <div className="meta">
        <span>{total} topics</span>
        {labsHere > 0 && <span>{labsHere} labs</span>}
        {p.duration && <span>{p.duration}</span>}
      </div>
      <div className="progress-bar"><div style={{ width: (total ? (done / total) * 100 : 0) + '%' }} /></div>
    </a>
  )
}

function TrackCard({ track, learned }) {
  const { done, total, pct } = trackProgress(track.id, learned)
  return (
    <a href={`#/track/${track.id}`} className="phase-card">
      <div className="top"><span className="eyebrow">{track.icon} {track.short}</span>{pct > 0 && <span className="chip done">{pct}%</span>}</div>
      <h3>{track.title}</h3>
      <p>{track.blurb}</p>
      <div className="meta"><span>{phasesOf(track.id).length} {track.id === 'general' ? 'lessons' : 'guides'}</span><span>{done}/{total} topics</span></div>
      <div className="progress-bar"><div style={{ width: pct + '%' }} /></div>
    </a>
  )
}

function Home({ learned }) {
  const totalTopics = allTopics.length
  const doneTopics = allTopics.filter(t => learned[topicKey(t.phase.id, t.id)]).length
  const labCount = allTopics.filter(t => t.lab && labs[t.lab]).length
  const pct = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0
  return (
    <div className="stack-lg">
      <section className="hero">
        <div className="eyebrow">Data Science · ML · Deep Learning · LLMs · GenAI · Certifications</div>
        <h1>AI Zero to Hero</h1>
        <p>No need to be scared of maths. Every concept here is explained in plain English, step by step, with everyday examples and worked numbers. Under each idea there is an orange <strong>සිංහලෙන්</strong> box that explains it again in simple Sinhala.</p>
        <p className="muted">Pick a track. Start with General AI if you are new; the certification tracks tell you which General lessons to finish first.</p>
        <div className="stats">
          {tracks.map(t => <div className="stat" key={t.id}><b>{phasesOf(t.id).length}</b><small>{t.short}</small></div>)}
          <div className="stat"><b>{totalTopics}</b><small>Topics</small></div>
          <div className="stat"><b>{labCount}</b><small>Interactive labs</small></div>
          <div className="stat"><b>{pct}%</b><small>Your progress</small></div>
        </div>
        <div className="progress-bar" aria-label={`Progress ${pct}%`}><div style={{ width: pct + '%' }} /></div>
      </section>

      <section className="stack">
        <h2>Choose your track</h2>
        <div className="phase-grid">{tracks.map(t => <TrackCard key={t.id} track={t} learned={learned} />)}</div>
      </section>

      <section className="stack">
        <h2>The secret to learning this well</h2>
        <div className="box keys">
          <ul>
            <li><strong>Read → do the lab → do the quiz.</strong> Reading alone doesn't stick.</li>
            <li>An AI can write code for you. But <strong>run it, change one number</strong>, and see what happens.</li>
            <li>After every part, put a small project on GitHub.</li>
            <li>With 1 to 2 hours a day you can cover the General track in about 7 to 9 months, and a certification track in 1 to 3 months after its prerequisites.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}

function TrackPage({ track, learned, scores }) {
  const { done, total, pct } = trackProgress(track.id, learned)
  const prereqs = prereqsOf(track.id)
  const first = phasesOf(track.id)[0]
  useEffect(() => { window.scrollTo(0, 0) }, [track.id])
  return (
    <div className="stack-lg">
      <section className="hero">
        <div className="crumbs"><a href="#/">Home</a><span>/</span><span>{track.title}</span></div>
        <div className="eyebrow">{track.icon} {track.short} track</div>
        <h1>{track.title}</h1>
        <p>{track.blurb}</p>
        <p className="muted"><strong>Exam:</strong> {track.exam}</p>
        <div className="row">
          <div className="progress-bar" style={{ flex: 1, minWidth: 160 }}><div style={{ width: pct + '%' }} /></div>
          <span className="muted num" style={{ fontSize: '0.85rem' }}>{done}/{total} topics learned</span>
        </div>
        <div className="row">
          {first && <a className="btn primary" href={`#/p/${first.id}`}>Start with {first.label} →</a>}
          {track.practice && <a className="btn" href={track.practice.href}>📝 {track.practice.label}</a>}
          {track.practice?.mock && <a className="btn" href={track.practice.mock}>⏱ Mock exam</a>}
        </div>
      </section>

      {prereqs.length > 0 && (
        <section className="stack">
          <h2>Before you start</h2>
          <p className="muted">This track builds on these General AI lessons. Finish them first, or come back to them when a topic feels hard.</p>
          <div className="phase-grid">{prereqs.map(p => <PhaseCard key={p.id} p={p} learned={learned} scores={scores} />)}</div>
        </section>
      )}

      {partsOf(track.id).filter(part => part.items.length).map(part => (
        <section className="stack" key={part.title}>
          <h2>{part.title}{part.time && <span className="muted" style={{ fontSize: '0.9rem', fontWeight: 400 }}> · {part.time}</span>}</h2>
          {part.intro && <p className="muted">{part.intro}</p>}
          <div className="phase-grid">{part.items.map(p => <PhaseCard key={p.id} p={p} learned={learned} scores={scores} />)}</div>
        </section>
      ))}
    </div>
  )
}

function PhasePage({ phase, learned, scores, setScores }) {
  const { done, total } = phaseProgress(phase, learned)
  const isCourse = phase.track === 'course'
  return (
    <div className="stack-lg">
      <section className="stack">
        <div className="crumbs"><a href="#/">Home</a><span>/</span><a href={`#/track/${phase.section}`}>{findTrack(phase.section)?.title}</a><span>/</span><span>{phase.label}</span></div>
        <div className="eyebrow">{phase.label}{phase.duration ? ` · ${phase.duration}` : ''}</div>
        <h1>{phase.title}</h1>
        {phase.titleSi && <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{phase.titleSi}</p>}
        {isCourse && phase.summary && <p><strong>After this lesson you can:</strong> {phase.summary}</p>}
        {!isCourse && <p>{phase.summary}</p>}
        {isCourse && phase.prereq && <Markdown className="muted" src={`**Before you start:** ${phase.prereq}`} />}
        {isCourse && phase.intro && <Markdown src={phase.intro} />}
        {phase.learningPath?.length > 0 && (
          <div className="learning-path">
            <h2>How these topics fit together</h2>
            <p className="muted">Study these stages in order. Each stage gives you the background needed for the next one.</p>
            {phase.learningPath.map(step => (
              <div className="box" key={step.title}>
                <h3>{step.title}</h3>
                <p><strong>Learn:</strong> {step.topics}</p>
                <p className="muted"><strong>Why now:</strong> {step.why}</p>
              </div>
            ))}
          </div>
        )}
        <div className="row">
          <div className="progress-bar" style={{ flex: 1, minWidth: 160 }}><div style={{ width: (total ? (done / total) * 100 : 0) + '%' }} /></div>
          <span className="muted num" style={{ fontSize: '0.85rem' }}>{done}/{total} learned</span>
        </div>
        {phase.topics[0] && <div><a className="btn primary" href={`#/p/${phase.id}/${phase.topics[0].id}`}>Start →</a></div>}
      </section>

      <section className="stack">
        <h2>Topics</h2>
        <div className="topic-cards">
          {phase.topics.map((t, i) => {
            const isDone = learned[topicKey(phase.id, t.id)]
            return (
              <a key={t.id} href={`#/p/${phase.id}/${t.id}`} className="topic-card">
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="t">{t.title}<small>{t.terms?.map(x => x.en).join(' · ')}</small></span>
                {isDone ? <span className="chip done">✓ Done</span> : t.lab && labs[t.lab] ? <span className="chip">Lab</span> : <span />}
              </a>
            )
          })}
        </div>
      </section>

      {phase.quiz?.length > 0 && (
        <section className="stack">
          <div className="eyebrow">Check yourself</div>
          <h2>{phase.label} Quiz</h2>
          {scores[phase.id] !== undefined && <p className="muted">Previous score: {scores[phase.id]} / {phase.quiz.length}</p>}
          <Quiz items={phase.quiz} onFinish={n => setScores(s => ({ ...s, [phase.id]: n }))} />
        </section>
      )}

      {phase.checkYourself && (
        <section className="stack">
          <h2>Check yourself: open questions</h2>
          <p className="muted">Try to answer each one before opening the answer.</p>
          <Markdown src={phase.checkYourself} />
        </section>
      )}

      {phase.newWords && (
        <section className="stack">
          <h2>New words in this lesson</h2>
          <Markdown src={phase.newWords} />
        </section>
      )}

      {phase.englishQuiz?.length > 0 && (
        <section className="stack">
          <div className="eyebrow">English exam practice</div>
          <h2>{phase.englishQuizTitle || 'English Practice Questions'}</h2>
          {phase.englishQuizNote && <p className="muted">{phase.englishQuizNote}</p>}
          {scores[`${phase.id}-english`] !== undefined && (
            <p className="muted">Previous score: {scores[`${phase.id}-english`]} / {phase.englishQuiz.length}</p>
          )}
          <Quiz items={phase.englishQuiz} onFinish={n => setScores(s => ({ ...s, [`${phase.id}-english`]: n }))} />
        </section>
      )}
    </div>
  )
}

function TopicPage({ phase, topic, learned, setLearned }) {
  const idx = phase.topics.indexOf(topic)
  const prev = phase.topics[idx - 1]
  const next = phase.topics[idx + 1]
  const trackPhases = phasesOf(phase.section)
  const nextPhase = !next && trackPhases[trackPhases.findIndex(p => p.id === phase.id) + 1]
  const key = topicKey(phase.id, topic.id)
  const isDone = !!learned[key]
  const isExamGuide = phase.track === 'cert'
  const Lab = topic.lab && labs[topic.lab]
  useEffect(() => { window.scrollTo(0, 0) }, [key])
  return (
    <article className="stack-lg">
      <section className="stack">
        <div className="crumbs">
          <a href="#/">Home</a><span>/</span>
          <a href={`#/track/${phase.section}`}>{findTrack(phase.section)?.short}</a><span>/</span>
          <a href={`#/p/${phase.id}`}>{phase.label}: {phase.title}</a>
        </div>
        <div className="eyebrow">Topic {idx + 1} / {phase.topics.length}</div>
        <h1>{topic.title}</h1>
        {topic.md && <Markdown src={topic.md} />}
        {isExamGuide && <p className="muted">Start with the short explanation. Open the exam detail when the main idea is clear.</p>}
        {isExamGuide && topic.plain && (
          <div className="box topic-purpose">
            <h2>What this topic is really about</h2>
            <p>{topic.plain}</p>
            {topic.commonMistake && <p className="topic-warning"><strong>Common confusion:</strong> {topic.commonMistake}</p>}
          </div>
        )}
        {isExamGuide && topic.internGuide?.length > 0 && (
          <div className="box intern-guide">
            <h2>Learn it step by step</h2>
            <ol>{topic.internGuide.map((step, i) => <li key={i}>{step}</li>)}</ol>
          </div>
        )}
        {isExamGuide && <SiBox text={topic.si} />}
        {!isExamGuide && topic.body?.length > 0 && (
          <div className="prose">
            {topic.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
        )}
        {!isExamGuide && <SiBox text={topic.si} />}
      </section>

      {isExamGuide && (topic.analogy || topic.example || topic.keyPoints?.length > 0) && (
        <section className="stack">
          <div className="eyebrow">Quick lesson</div>
          {topic.analogy && (
            <div className="box analogy"><h3>💡 Main idea</h3><p>{topic.analogy}</p></div>
          )}
          {topic.example && (
            <div className="box example"><h3>🧪 Example</h3><p>{topic.example}</p></div>
          )}
          {topic.keyPoints?.length > 0 && (
            <div className="box keys">
              <h3>✅ Remember these points</h3>
              <ul>{topic.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul>
            </div>
          )}
        </section>
      )}

      {isExamGuide && topic.body?.length > 0 && (
        <details className="box lesson-details">
          <summary>Open the detailed exam explanation</summary>
          <div className="prose">
            {topic.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </details>
      )}

      {!isExamGuide && (topic.analogy || topic.example) && (
        <section className="stack">
          {topic.analogy && (
            <div className="box analogy"><h3>💡 Think of it simply</h3><p>{topic.analogy}</p></div>
          )}
          {topic.example && (
            <div className="box example"><h3>🧪 Worked example</h3><p>{topic.example}</p></div>
          )}
        </section>
      )}

      {Lab && (
        <section className="stack">
          <div className="eyebrow" style={{ color: 'var(--warn)' }}>Interactive lab</div>
          <h2>Try it yourself</h2>
          <Lab />
        </section>
      )}

      {topic.code?.src && (
        <section className="stack">
          <h2>In code</h2>
          <CodeBlock lang={topic.code.lang} src={topic.code.src} />
        </section>
      )}

      {!isExamGuide && topic.keyPoints?.length > 0 && (
        <div className="box keys">
          <h3>✅ Remember</h3>
          <ul>{topic.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul>
        </div>
      )}

      {topic.domainChecklist?.length > 0 && (
        <section className="stack">
          <h2>Official exam objectives and lessons</h2>
          <p className="muted">This checklist follows the domain objectives NVIDIA publishes. Pick the linked lesson to study each objective.</p>
          {topic.domainChecklist.map(domain => (
            <div className="box keys" key={domain.name}>
              <h3>{domain.name} ({domain.weight})</h3>
              <ul>
                {domain.objectives.map((objective, i) => (
                  <li key={i}>
                    {objective.text}
                    {objective.lessons?.length > 0 && (
                      <> — {objective.lessons.map((lesson, j) => (
                        <React.Fragment key={lesson.phase + lesson.topic}>
                          {j > 0 && ', '}
                          <a href={`#/p/${lesson.phase}/${lesson.topic}`}>{lesson.label}</a>
                        </React.Fragment>
                      ))}</>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {topic.terms?.length > 0 && (
        <section className="stack">
          <h2>Related terms</h2>
          <dl className="terms">
            {topic.terms.map(t => (
              <div key={t.en}><dt>{t.en}</dt><dd>{t.si}</dd></div>
            ))}
          </dl>
        </section>
      )}

      {topic.resources?.length > 0 && (
        <section className="stack">
          <h2>Official resources and further study</h2>
          <ul>
            {topic.resources.map(resource => (
              <li key={resource.url}>
                <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a>
                {resource.description && <span className="muted"> — {resource.description}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {topic.examRefs?.length > 0 && <TopicExamQuestions key={key} refs={topic.examRefs} />}

      <div className={'learned-bar' + (isDone ? ' on' : '')}>
        <label className="check">
          <input type="checkbox" checked={isDone}
            onChange={e => setLearned(l => ({ ...l, [key]: e.target.checked }))} />
          {isDone ? 'Great! Marked as learned ✓' : 'I understand this. Mark it as learned'}
        </label>
      </div>

      <nav className="pager">
        {prev && <a href={`#/p/${phase.id}/${prev.id}`}><small>← Previous</small>{prev.title}</a>}
        {next && <a className="next" href={`#/p/${phase.id}/${next.id}`}><small>Next →</small>{next.title}</a>}
        {!next && (
          <a className="next" href={`#/p/${phase.id}`}><small>Lesson finished →</small>Do the quiz</a>
        )}
      </nav>
      {nextPhase && <p className="muted">Next: <a href={`#/p/${nextPhase.id}`}>{nextPhase.label}: {nextPhase.title}</a></p>}
    </article>
  )
}

function Glossary() {
  const [q, setQ] = useState('')
  const entries = useMemo(() => {
    const list = []
    phases.forEach(p => {
      p.words?.forEach(w => list.push({ en: w.en, meaning: w.meaning, href: `#/p/${p.id}`, where: p.title }))
      p.topics.forEach(t => {
        const href = `#/p/${p.id}/${t.id}`
        if (p.track === 'cert') list.push({ en: t.title, meaning: t.keyPoints?.[0] || '', href, where: t.title })
        t.terms?.forEach(x => list.push({ en: x.en, meaning: x.si, href, where: t.title }))
      })
    })
    return list.sort((a, b) => a.en.localeCompare(b.en))
  }, [])
  const needle = q.trim().toLowerCase()
  const shown = needle ? entries.filter(e => e.en.toLowerCase().includes(needle) || e.meaning.toLowerCase().includes(needle)) : entries
  return (
    <div className="stack">
      <div className="eyebrow">Glossary</div>
      <h1>Search terms</h1>
      <p className="muted">{entries.length} concepts from the whole course and the exam guides. The full A to Z list is in <a href="#/p/glossary">Lesson 31: Glossary</a>.</p>
      <input type="search" id="glossary-search" placeholder="e.g. overfitting, token, attention..." value={q} onChange={e => setQ(e.target.value)} />
      <p className="muted num" style={{ fontSize: '0.85rem' }}>{shown.length} results</p>
      <dl className="gloss-list">
        {shown.slice(0, 300).map((e, i) => (
          <div className="gloss-item" key={e.en + i}>
            <dt>{e.en}</dt>
            <dd>{e.meaning} <a href={e.href}>→ {e.where}</a></dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
