// The three learning tracks. Every phase belongs to exactly one track through its `section`:
// course lessons are 'general'; each src/content/phase*.js file declares 'nvidia' or 'claude'.
// To add a lesson to a track, create the file with that `section`. List its id in `parts`
// to place it; otherwise it is appended to the track's last part, ordered by number.

export const tracks = [
  {
    id: 'general',
    title: 'General AI',
    short: 'General',
    icon: '📘',
    blurb: 'From zero to LLM apps: Python, maths, data science, machine learning, deep learning, LLMs, RAG, agents and MLOps.',
    exam: 'No exam. This is the foundation every certification track builds on.',
    prereqs: [],
    parts: [
      { title: 'Part A: Foundations', time: '6 to 8 weeks', numbers: [0, 7] },
      { title: 'Part B: Data Science', time: '3 to 4 weeks', numbers: [8, 10] },
      { title: 'Part C: Machine Learning', time: '5 to 6 weeks', numbers: [11, 14] },
      { title: 'Part D: Deep Learning', time: '4 to 5 weeks', numbers: [15, 17] },
      { title: 'Part E: NLP & LLMs', time: '4 to 6 weeks', numbers: [18, 21] },
      { title: 'Part F: GenAI Apps', time: '4 to 5 weeks', numbers: [22, 25] },
      { title: 'Part G: Production, Safety & Career', time: '4 to 6 weeks', numbers: [26, 31] },
    ],
    practice: null,
  },
  {
    id: 'nvidia',
    title: 'NVIDIA Certifications',
    short: 'NVIDIA',
    icon: '🟩',
    blurb: 'NCA-GENL first: the exam guide, then one deep dive per exam domain. Then NCP-AAI, NCA-AIIO, NCA-GENM and NCA-ADS if you need them.',
    exam: 'NCA-GENL: about 50-60 questions in 60 minutes, online and remotely proctored, USD 125, valid for 2 years.',
    prereqs: [11, 15, 19, 20, 21, 23, 27],
    parts: [
      { title: 'Start here', intro: 'The certification map, the NCA-GENL exam guide and a study plan.', ids: ['cert-practical'] },
      {
        title: 'NCA-GENL: one guide per exam domain',
        intro: 'Every topic ends with the exam questions that test it.',
        ids: ['ml-deep-dive', 'architecture', 'inference', 'prompting-agents', 'rag-deep-dive', 'training', 'evaluation', 'nvidia', 'trustworthy'],
      },
      {
        title: 'Other NVIDIA certifications',
        intro: 'NCP-AAI (agents in production), NCA-AIIO (infrastructure), NCA-GENM (multimodal), NCA-ADS (accelerated data science).',
        ids: ['agentic-ai', 'ai-infrastructure', 'multimodal', 'accelerated-data-science'],
      },
    ],
    practice: { href: '#/exam', label: 'NCA-GENL Exam Practice: 1,350 questions with explanations', mock: '#/exam/mock' },
  },
  {
    id: 'claude',
    title: 'Claude Certified Architect',
    short: 'Claude',
    icon: '🟧',
    blurb: 'Claude Certified Architect – Foundations (CCAR-F): build with the Claude API, Agent SDK, Claude Code and MCP, from the platform today to every exam task.',
    exam: 'CCAR-F (exam guide v1.1, November 2026): 60 questions, 120 minutes, 4 of 6 scenarios, pass at 720 / 1,000, USD 125.',
    prereqs: [20, 22, 23, 24],
    parts: [
      { title: 'Start here', intro: 'What Claude looks like today, and where the exam guide and the current API differ.', ids: ['claude-platform-today'] },
      {
        title: 'The five exam domains',
        intro: 'Domains 1-2 (agents, tools, MCP: 45%) and Domains 3-5 (Claude Code, prompts, reliability: 55%).',
        ids: ['claude-agents-tools', 'claude-code-reliability'],
      },
    ],
    practice: { href: '#/exam/ccar-f-practice', label: 'CCAR-F Exam Practice: 40 questions with explanations', mock: '#/exam/ccar-mock' },
  },
]

export const findTrack = id => tracks.find(t => t.id === id)
