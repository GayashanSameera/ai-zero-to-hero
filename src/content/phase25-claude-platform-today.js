export default {
  id: 'claude-platform-today',
  number: 25,
  section: 'claude',
  title: 'The Claude Platform Today (December 2026): Models, Ways to Build, What Changed',
  titleSi: 'Start here: what Claude looks like now, and where the exam guide and the current API differ',
  summary:
    'Before the five exam domains, get the map. Meet the current Claude models and what they cost, the five ways to build with Claude (Messages API, Tool Runner, Agent SDK, Claude Code, Managed Agents) and where MCP fits. Then learn what changed in 2026: adaptive thinking and effort, forced tool_choice removed on the newest models, structured outputs, no prefill, and recent Claude Code releases. The last topic is an "exam answer vs. today" table so you can answer CCAR-F questions the way the exam guide expects and still build correctly at work.',
  duration: '3–4 days',
  topics: [
    {
      id: 'models-today',
      plain: 'Claude comes in families: Haiku (fast and cheap), Sonnet (everyday work), Opus (the default for hard work) and Fable (the most capable, at a higher price). You pay per million tokens in and out, so the same job can cost 20 times more or less depending on the model.',
      internGuide: [
        'Learn the four families and what each is for: Haiku 5.5 for high-volume simple work, Sonnet 5.5 for everyday coding and agents, Opus 5.5 as the default for hard work, Fable 5.2 for the hardest long tasks.',
        'Read prices as "USD per million tokens", input and output separately. Output tokens cost 5 times input on every current model.',
        'Estimate a job: tokens per request × number of requests, converted to millions, times the price. Add the 50% Batches discount when nobody is waiting for the answer.',
        'Use exact model IDs such as claude-opus-5-5 with no date suffix, and check the Models API or pricing page before quoting numbers: prices and lineups change.',
      ],
      title: 'The Claude Models Today: Haiku, Sonnet, Opus and Fable',
      body: [
        'Claude is not one model. As of late 2026 the current models are Claude Haiku 5.5 (fastest and cheapest), Claude Sonnet 5.5 (speed plus capability for everyday coding, agents and enterprise work), Claude Opus 5.5 (the current Opus and the usual default for demanding work) and Claude Fable 5.2 (the most capable widely released model, for the hardest reasoning and long agentic tasks). All four have a 1 million token context window and can write up to 128K tokens in one reply.',
        'You pay per token, priced per million tokens (MTok), with input and output priced separately. Late-2026 list prices: Haiku 5.5 $0.10 in / $0.50 out (prompts up to 100K tokens); Sonnet 5.5 $2 / $10; Opus 5.5 $4 / $20; Fable 5.2 $8 / $40. Older models such as Opus 4.8, Sonnet 4.6 and Haiku 4.5 are still served for existing code.',
        'Why this matters for an architect: model choice is a cost and quality decision you make per job, not once per company. A coordinator agent that plans may need Opus, while subagents that only read files can run on Haiku or Sonnet. The CCAR-F exam itself is model-agnostic: it does not ask you to remember prices, but it does expect you to pick the cheaper path (smaller model, Batches) when quality allows.',
        'A common mistake is copying a model ID with a date suffix from an old tutorial, or hard-coding a retired model. Use the exact current IDs (claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5, claude-fable-5-2) and look up capabilities with the Models API instead of guessing.',
      ],
      analogy: 'Think of tuk-tuk, car, van and lorry. You would not hire a lorry to carry one parcel to Kollupitiya, and a tuk-tuk cannot move a house. Pick the smallest vehicle that does the job well.',
      example: 'A support team classifies 2,000 tickets a day. Each request is 3,000 input tokens and 500 output tokens. Input: 2,000 × 3,000 = 6,000,000 tokens = 6 MTok. Output: 2,000 × 500 = 1,000,000 = 1 MTok. On Sonnet 5.5: 6 × $2 = $12 plus 1 × $10 = $10, so $22 a day. On Haiku 5.5: 6 × $0.10 = $0.60 plus 1 × $0.50 = $0.50, so $1.10 a day. Through the Message Batches API at 50% off: $11 or $0.55. If Haiku is accurate enough on a test set, it is 20 times cheaper.',
      keyPoints: [
        'Current models: Haiku 5.5, Sonnet 5.5, Opus 5.5 (usual default), Fable 5.2 (most capable).',
        'Prices are per million tokens, input and output separately; output costs 5× input.',
        'Choose per job: strong model for planning, cheaper model for simple or high-volume work.',
        'Use exact IDs (claude-opus-5-5) with no date suffix; check the Models API for capabilities.',
      ],
      terms: [
        { en: 'MTok', si: 'One million tokens, the unit Claude prices are quoted in.' },
        { en: 'Context window', si: 'How many tokens the model can read in one request: 1M on current models.' },
        { en: 'Models API', si: 'GET /v1/models: lists models with their context window, output cap and capabilities.' },
      ],
      si: 'Claude කියන්නේ එක model එකක් නෙවෙයි. Haiku 5.5 ලාභයි සහ වේගවත්, Sonnet 5.5 දවසේ වැඩ වලට, Opus 5.5 අමාරු වැඩ වලට, Fable 5.2 ඔක්කොටම වඩා බලවත්. ගාස්තුව ගෙවන්නේ tokens මිලියනයකට. උදාහරණයක් විදිහට, දවසකට tickets 2,000ක් Sonnet එකෙන් කළොත් ඩොලර් 22ක් යනවා, Haiku එකෙන් කළොත් ඩොලර් 1.10යි, ඒ කියන්නේ Rs. 300ක rate එකකින් Rs. 6,600 වෙනුවට Rs. 330යි. ඒ නිසා වැඩේට ගැළපෙන පොඩිම model එක තෝරන්න.',
    },
    {
      id: 'ways-to-build',
      plain: 'There are five ways to build with Claude. They differ in who writes the agent loop and who hosts it: you (Messages API, Tool Runner, Agent SDK) or Anthropic (Managed Agents). Claude Code is the ready-made coding agent you use directly. MCP is the standard plug that connects any of them to outside tools and data.',
      internGuide: [
        'Messages API (POST /v1/messages): one request, one reply. You write the loop yourself when Claude asks for tools (stop_reason "tool_use").',
        'Tool Runner: a helper in the regular Anthropic SDK that runs the loop for tools you define. Claude Agent SDK: Claude Code as a library, with built-in tools, hooks, subagents and sessions. Both run on your own servers.',
        'Managed Agents (beta): Anthropic runs the loop and a sandbox per session; you store a versioned agent config and start sessions. Claude Code: the CLI, IDE and desktop coding agent configured with CLAUDE.md, skills, hooks and MCP.',
        'MCP (Model Context Protocol) servers expose tools, resources and prompts to Claude Code, the Agent SDK and the API. CCAR-F covers the Messages API, Agent SDK, Claude Code and MCP; Managed Agents is newer than the exam guide.',
      ],
      title: 'Five Ways to Build: Messages API, Tool Runner, Agent SDK, Claude Code, Managed Agents (+ MCP)',
      body: [
        'Every option ends up calling the same Messages API, but they give you different amounts of ready-made machinery. Start with the simplest one that works: a single API call for classification or extraction, a code-driven workflow when the steps are known, and an agent only when the task needs open-ended, model-driven exploration.',
        '1. Messages API, manual loop: you send messages and tools; when the reply has stop_reason "tool_use" you run the tool, send back a tool_result with the matching ID, and repeat until "end_turn". Maximum control, for example a human approval before every refund. 2. Tool Runner (client.beta.messages.tool_runner in the Anthropic SDKs): the SDK runs that loop for tools you define. No built-in tools and no sandbox.',
        '3. Claude Agent SDK (claude-agent-sdk / @anthropic-ai/claude-agent-sdk): Claude Code packaged as a library. It brings built-in tools (Read, Write, Edit, Bash, Grep, Glob, WebSearch, WebFetch), hooks, subagents through the Agent tool, permissions and sessions. You host it. Exam Domains 1 and 2 are written around this SDK. 4. Claude Code: the coding agent itself, in the terminal, IDE, desktop and web, shaped by CLAUDE.md, .claude/rules/, skills, hooks and MCP (Domain 3).',
        '5. Managed Agents (beta): Anthropic hosts both the loop and a container per session, keeps versioned agent configs, and can run agents on a schedule. It is newer than the exam guide, so treat it as real-world knowledge, not exam content. Across all five, MCP is how you connect outside systems: an MCP server exposes tools (actions), resources (readable data) and prompts, configured per project in .mcp.json or per user.',
      ],
      analogy: 'Cooking rice and curry: the Messages API is cooking from raw ingredients, the Tool Runner is a rice cooker that handles one step for you, the Agent SDK is a full kitchen with tools already on the shelves, Claude Code is a cook you hire, and Managed Agents is a catering service that brings its own kitchen. MCP is the standard gas connector that fits every stove.',
      example: 'A Kandy bank wants an agent that answers card questions and can freeze a card. Freezing needs a human check, so the team uses the Messages API with a manual loop: when Claude asks for freeze_card, the code pauses for an officer to approve, then sends the tool_result. A separate nightly job that reads 500 policy PDFs and writes summaries uses the Message Batches API, because nobody waits for it. The developers themselves use Claude Code with a project CLAUDE.md and an MCP server for the bank\'s ticket system.',
      code: {
        lang: 'python',
        src: `# Messages API manual loop (the shape Task 1.1 tests)
while True:
    reply = client.messages.create(model="claude-opus-5-5", max_tokens=16000,
                                   tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": reply.content})
    if reply.stop_reason != "tool_use":
        break                      # end_turn, max_tokens, refusal, ...
    results = [run_tool(b) for b in reply.content if b.type == "tool_use"]
    messages.append({"role": "user", "content": results})  # all results in ONE message`,
      },
      keyPoints: [
        'Pick the simplest tier: single call → workflow → agent.',
        'You host: Messages API loop, Tool Runner, Agent SDK. Anthropic hosts: Managed Agents (beta).',
        'Agent SDK = Claude Code as a library: built-in tools, hooks, subagents, sessions (exam Domains 1-2).',
        'MCP connects any of them to outside tools, resources and prompts (exam Domain 2).',
      ],
      terms: [
        { en: 'Tool Runner', si: 'An SDK helper that runs the tool-call loop for tools you define. Not the Agent SDK.' },
        { en: 'Claude Agent SDK', si: 'Claude Code as a library: built-in tools, hooks, subagents, permissions, sessions.' },
        { en: 'Managed Agents', si: 'Beta service where Anthropic hosts the agent loop and a sandbox per session.' },
        { en: 'MCP server', si: 'A program that exposes tools, resources and prompts to Claude over the Model Context Protocol.' },
      ],
      si: 'Claude එක්ක වැඩ කරන්න ක්‍රම 5ක් තියෙනවා. Messages API එකේදී loop එක ඔයාම ලියනවා, Tool Runner එක ඒ loop එක ඔයා වෙනුවෙන් run කරනවා, Agent SDK එක කියන්නේ library එකක් විදිහට Claude Code, Claude Code කියන්නේ ලෑස්ති coding agent කෙනෙක්, Managed Agents වලදී Anthropic එකම ඔක්කොම host කරනවා. MCP කියන්නේ මේ හැම එකකටම බාහිර tools සම්බන්ධ කරන පොදු plug එක. Exam එක ගොඩක් අහන්නේ Messages API, Agent SDK, Claude Code සහ MCP ගැන.',
    },
    {
      id: 'api-changes-2026',
      plain: 'The newest models changed some request settings. Thinking is now adaptive and tuned with effort. Forcing a tool with tool_choice "any" or a named tool returns an error on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2. For guaranteed JSON you use strict tools or structured outputs instead. Prefilling Claude\'s reply is no longer allowed.',
      internGuide: [
        'Thinking: send thinking {"type": "adaptive"} (or omit it on the newest models) and control depth with output_config.effort: low, medium, high, xhigh or max. budget_tokens is removed on current models.',
        'Forced tools: on Claude Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2, tool_choice "any" and {"type": "tool", "name": ...} return HTTP 400. Use "auto" plus a clear instruction, strict: true on the tool, or structured outputs.',
        'Structured outputs: output_config.format constrains the reply to a JSON schema; strict: true on a tool guarantees its input matches the schema (additionalProperties false, required listed). The old output_format parameter is deprecated.',
        'Also gone on current models: assistant prefill (400) and sampling settings such as temperature on the newest models. Skills and Files APIs left beta. Always check stop_reason, including "refusal" and "pause_turn".',
      ],
      title: 'What Changed in the API in 2026: Adaptive Thinking, Effort, No Forced Tools, Structured Outputs',
      body: [
        'Why this topic exists: the CCAR-F exam guide was written against the API as it was when the exam was built. Some of its examples, especially forcing a tool call, now fail on the newest models. You need both pictures: what the exam expects, and what works today.',
        'Thinking and effort. Older code set a fixed thinking budget with budget_tokens. On current models that is removed: you use adaptive thinking (Claude decides how much to think) and set output_config.effort to low, medium, high, xhigh or max. Opus 5.5 always thinks and defaults to medium effort, so set it explicitly; lower effort means fewer tokens and faster, terser answers, higher effort means more thorough work on hard problems.',
        'Tool choice. tool_choice still has "auto" (Claude may answer in text or call a tool) and "none" (no tools). But "any" (must call some tool) and a named forced tool now return HTTP 400 on Claude Opus 5.5, Sonnet 5.5, Fable 5.1 and 5.2, including in Batches. The replacements: keep "auto" and say in the prompt which tool to use; set strict: true on the tool so its input always matches the schema; or, if you only forced a tool to get JSON back, use structured outputs (output_config.format) directly. Older models such as Opus 4.8 still accept "any".',
        'Other changes: assistant prefill (starting Claude\'s reply for it) returns 400 on the 4.6-and-later family, so use structured outputs or instructions for format; temperature, top_p and top_k are rejected on the newest models; the Files and Skills APIs are out of beta; and stop_reason can be "refusal" (check stop_details) or "pause_turn" as well as "tool_use", "end_turn" and "max_tokens". A common mistake is copying an old tutorial that forces tool_choice "any" and then wondering why every request fails with 400.',
      ],
      analogy: 'It is like new road rules in Colombo: the driving test book (the exam guide) still shows the old junction layout, but the road (the API) has changed. Learn the book\'s answer for the test, and drive by the new signs.',
      example: 'An invoice extractor written in 2025 sends tool_choice {"type": "tool", "name": "extract_invoice"} to guarantee JSON. Switched to claude-opus-5-5, every request returns 400. Fix 1: drop tool_choice to "auto", set strict: true on extract_invoice, and add "Always call extract_invoice" to the system prompt. Fix 2 (simpler when only JSON is needed): remove the tool and send output_config.format with the invoice JSON schema. Both keep nullable fields for missing data, so a missing due_date comes back as null, not invented.',
      code: {
        lang: 'python',
        src: `# 2025 style: fails with HTTP 400 on Opus 5.5 / Sonnet 5.5 / Fable 5.2
client.messages.create(model="claude-opus-5-5", tools=[EXTRACT],
    tool_choice={"type": "tool", "name": "extract_invoice"}, ...)

# Today: structured outputs for JSON-only jobs
client.messages.create(model="claude-opus-5-5", max_tokens=16000,
    output_config={"effort": "medium",
                   "format": {"type": "json_schema", "schema": INVOICE_SCHEMA}},
    messages=[{"role": "user", "content": invoice_text}])`,
      },
      keyPoints: [
        'Thinking: adaptive + output_config.effort (low … max); budget_tokens removed on current models.',
        'tool_choice "any" / forced tool → HTTP 400 on Opus 5.5, Sonnet 5.5, Fable 5.1/5.2. Use auto + strict tools or structured outputs.',
        'Structured outputs: output_config.format (output_format is deprecated); strict: true on tools.',
        'No assistant prefill; no temperature on the newest models; handle stop_reason "refusal" and "pause_turn".',
      ],
      terms: [
        { en: 'Adaptive thinking', si: 'Claude decides how much to think; you steer it with effort instead of a token budget.' },
        { en: 'output_config.effort', si: 'low, medium, high, xhigh or max: how thorough (and how costly) the reply is.' },
        { en: 'Structured outputs', si: 'output_config.format with a JSON schema: the reply is guaranteed to match it.' },
        { en: 'strict: true', si: 'Set on a tool definition so the tool input always matches its schema.' },
      ],
      si: 'අලුත්ම Claude models වල request settings කීපයක් වෙනස් වුණා. Thinking එක දැන් adaptive, ඒක effort එකෙන් පාලනය කරනවා. Opus 5.5, Sonnet 5.5 වගේ models වල tool_choice "any" හෝ forced tool එකක් යැව්වොත් 400 error එකක් එනවා. JSON අනිවාර්යයෙන්ම ඕනේ නම් strict tools හෝ structured outputs පාවිච්චි කරන්න. Exam එකට guide එකේ උත්තරය ඉගෙනගන්න, ඒත් වැඩේදී අලුත් නීති අනුව code ලියන්න.',
    },
    {
      id: 'claude-code-recent',
      plain: 'Claude Code ships new versions almost every day. The December 2026 releases (2.1.335 to 2.1.345) add small features around hooks, skills, plan mode, headless runs, MCP and compaction. None of them change the CCAR-F answers, but they help you use it well at work.',
      internGuide: [
        'Hooks: a new Interrupt hook event fires when a turn is interrupted; tool, permission and Stop hooks now also receive the model and the context window size.',
        'Skills: a skill can run in the background in Desktop, cloud and Remote Control sessions; background: false in its frontmatter keeps it in the conversation. Frontmatter over 64 KB is not loaded.',
        'Plan mode: Claude decides when to use the Explore and Plan agents and suggests plan mode only when the right approach is unclear. Headless: claude -p exits 1 with is_error true when auto mode could not check an action.',
        'MCP and context: claude mcp add --web adds a remote MCP server as a claude.ai connector; /compact and auto-compact write the summary directly, which is faster. Read /changelog (formerly /release-notes) to keep up.',
      ],
      title: 'Claude Code in December 2026: Hooks, Skills, Plan Mode, Headless and MCP Updates',
      body: [
        'Claude Code is the tool behind exam Domain 3 (CLAUDE.md hierarchy, .claude/rules/ with paths, skills and slash commands, plan mode, claude -p in CI). Those ideas are stable. What changes week to week is the detail, so a working architect reads the changelog. Here are the December 2026 changes that touch exam topics.',
        'Hooks: version 2.1.335 added an Interrupt hook event that reports whether a person, another session or the system stopped a turn. Version 2.1.345 passes model and context_window.context_window_size to tool, permission and Stop hooks, so a hook can, for example, block an expensive tool only on a large model. Skills: 2.1.337 added "Run in background" for skills in Desktop, cloud and Remote Control sessions; background: false in a skill\'s frontmatter keeps it in the conversation. Since 2.1.340, skills, commands and agents whose frontmatter is larger than 64 KB are not loaded.',
        'Plan mode and subagents: since 2.1.345 Claude decides itself whether to use the Explore and Plan agents and suggests plan mode only when the right approach is unclear; subagents in cloud sessions resume automatically after a restart (2.1.341). Headless: since 2.1.337, claude -p and SDK runs end with is_error: true and exit code 1 when auto mode could not check an action, which a CI job should treat as a failure. MCP: 2.1.335 added claude mcp add --web. Compaction: 2.1.341 made /compact and auto-compact write the summary directly.',
        'A common mistake is treating any of these as exam content. The exam guide is the reference for answers; these notes keep your hands-on practice current. Also remember the one rename that does show up: the exam guide calls the subagent-spawning tool "Task" (allowedTools must include "Task"), while current Claude Code and Agent SDK docs call it the Agent tool.',
      ],
      analogy: 'Like a phone app that updates every week: the buttons move a little and new features appear, but how you make a call stays the same. Learn the call (the exam concepts), and skim the update notes.',
      example: 'Your CI job runs claude -p to review pull requests. After upgrading Claude Code, one run prints is_error: true and exits 1 because auto mode could not check an action. Before 2.1.337 that run might have looked successful. The fix is not to hide the error: the pipeline should fail, log the message, and a human looks at it. That is exam Rule 5 (preserve error information) in real life.',
      keyPoints: [
        'New Interrupt hook event; hooks now receive model and context window size.',
        'Skills can run in the background; background: false keeps one in the conversation; frontmatter over 64 KB is skipped.',
        'claude -p exits 1 with is_error true when auto mode could not check an action: treat as a CI failure.',
        'Exam "Task tool" = today\'s "Agent tool". Read /changelog to keep up.',
      ],
      terms: [
        { en: 'Interrupt hook', si: 'A hook event that fires when a turn is interrupted, saying who stopped it.' },
        { en: '/changelog', si: 'The Claude Code command that shows release notes (formerly /release-notes).' },
        { en: 'Agent tool', si: 'The current name of the tool that spawns subagents; the exam guide calls it the Task tool.' },
      ],
      si: 'Claude Code එකේ අලුත් versions හැම දවසකම වගේ එනවා. 2026 දෙසැම්බර් updates වලින් Interrupt කියන අලුත් hook එකක් ආවා, skills background එකේ run කරන්න පුළුවන් වුණා, සහ claude -p එකක් check කරන්න බැරි action එකකදී exit 1 එක්ක නවතිනවා. මේවා exam උත්තර වෙනස් කරන්නේ නෑ, ඒත් වැඩේදී ප්‍රයෝජනවත්. මතක තියාගන්න: exam එකේ "Task tool" කියන්නේ අද "Agent tool".',
    },
    {
      id: 'exam-vs-today',
      plain: 'When the exam guide and today\'s API disagree, answer the exam question the way the guide teaches, and build real systems the way the current docs say. This topic lists every difference that matters.',
      internGuide: [
        'Read the scenario as the exam guide describes the platform: tool_choice "any" guarantees a tool call, forced selection guarantees a specific tool, and the coordinator\'s allowedTools must include "Task".',
        'At work on Claude Opus 5.5, Sonnet 5.5 or Fable 5.1/5.2, replace forced tool_choice with auto + strict tools or structured outputs, and use the Agent tool name.',
        'The reasoning rules never changed: root cause, proportionate first step, code for mandatory rules, explicit criteria, preserve information, least privilege.',
        'When an answer option names a feature you cannot find in the guide or the docs (CLAUDE_HEADLESS, --batch, a commands array in .claude/config.json), it is a distractor.',
      ],
      title: 'Exam Answer vs. Today: How to Handle the Differences',
      body: [
        'The exam guide v1.1 (November 2026) kept the same content as v1.0, so a few of its examples describe the API as it was before the 5.5 models. You will not lose marks for knowing the new behaviour, but you will lose marks if you "correct" the exam. The safe rule: in the exam, choose the answer the guide teaches; in your code, follow the current docs.',
        'Difference 1, forced tools (Tasks 2.3 and 4.3). Exam: tool_choice "any" guarantees Claude calls a tool when several extraction schemas exist; {"type": "tool", "name": "extract_metadata"} forces a specific tool first. Today: on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2 both return 400; use "auto" plus an instruction, strict: true, or structured outputs. Older models such as Opus 4.8 still accept them.',
        'Difference 2, the subagent tool (Tasks 1.2 and 1.3). Exam: subagents are spawned with the Task tool, and the coordinator\'s allowedTools must include "Task". Today: the docs call it the Agent tool. The idea (the coordinator needs that tool allowed, and parallel subagents come from several calls in one reply) is unchanged.',
        'Difference 3, thinking and sampling. The exam guide barely mentions them: one line compares independent review with self-review or extended thinking. Today thinking is adaptive with effort levels, and temperature is rejected on the newest models. If an option says "set temperature to 0" to fix an unclear specification, it is wrong in the exam (it does not fix the root cause) and impossible on the newest models.',
      ],
      analogy: 'Like the A/L syllabus that still lists an older method while your tuition teacher shows a newer one: write the syllabus method in the exam paper, use the newer one in real life, and know why both exist.',
      example: 'Exam-style question: "Extraction must always return structured data; the document type is unknown and three schemas exist. Which tool_choice?" Exam answer: "any" (Claude must call a tool and picks the matching schema). At work on claude-sonnet-5-5 you would instead keep tool_choice "auto", set strict: true on the three extraction tools, and instruct "Always call exactly one extraction tool". Same goal, different mechanism.',
      keyPoints: [
        'Exam: answer by the guide. Work: build by the current docs.',
        'Forced tool_choice ("any" / named): exam-correct; 400 on Opus 5.5, Sonnet 5.5, Fable 5.1/5.2.',
        'Task tool (exam) = Agent tool (today); allowedTools must include it either way.',
        'The six reasoning rules are unchanged; non-existent features are always distractors.',
      ],
      terms: [
        { en: 'Exam answer', si: 'The option the exam guide\'s task statements support, even if newer models behave differently.' },
        { en: 'Current behaviour', si: 'What the API and Claude Code do today, from the official docs and changelog.' },
      ],
      si: 'Exam guide එකයි අද API එකයි අතර වෙනස්කම් කීපයක් තියෙනවා. Exam එකේදී guide එකේ තියෙන උත්තරය තෝරන්න, උදාහරණයක් විදිහට tool_choice "any". වැඩේදී Opus 5.5 හෝ Sonnet 5.5 නම් "auto" එක්ක strict tools හෝ structured outputs පාවිච්චි කරන්න. Exam එකේ "Task tool" අද "Agent tool" කියලා හඳුන්වනවා. Root cause, least privilege වගේ නීති 6 කිසිම වෙනසක් නැතුව එහෙමමයි.',
    },
  ],
  quiz: [
    {
      q: 'Your extractor sends tool_choice {"type": "any"} and works on claude-opus-4-8. After switching to claude-opus-5-5, every request returns HTTP 400. What is the best fix?',
      options: [
        'Retry the request three times',
        'Use tool_choice "auto" with strict: true tools and a clear instruction, or structured outputs',
        'Add temperature: 0 to the request',
        'Switch tool_choice to {"type": "tool"} with the tool name',
      ],
      answer: 1,
      why: 'Forced tool_choice ("any" or a named tool) is rejected on Opus 5.5, so retries and the named form fail too. temperature is not a fix and is rejected on the newest models. Auto + strict tools, or output_config.format, gives schema-valid output.',
    },
    {
      q: 'In the CCAR-F exam, a scenario says the document type is unknown, three extraction schemas exist, and Claude must call one of them instead of replying with text. Which answer matches the exam guide?',
      options: ['tool_choice "auto"', 'tool_choice "any"', 'tool_choice "none"', 'Prefill the reply with "{"'],
      answer: 1,
      why: 'The guide teaches "any": Claude must call a tool but can choose which. "auto" allows text, "none" blocks tools, and prefill is neither the guide\'s answer nor allowed on current models.',
    },
    {
      q: 'Which option is Claude Code packaged as a library, with built-in tools, hooks, subagents and sessions, that you host yourself?',
      options: ['Tool Runner', 'Claude Agent SDK', 'Managed Agents', 'Message Batches API'],
      answer: 1,
      why: 'The Agent SDK is the Claude Code harness as a library. The Tool Runner only loops over tools you define; Managed Agents is hosted by Anthropic; Batches is for asynchronous bulk requests.',
    },
    {
      q: 'Nightly you summarise 4,000 reports, each 2,500 input tokens and 400 output tokens, on Sonnet 5.5 ($2 in / $10 out per MTok) through the Message Batches API (50% off). What does one night cost?',
      options: ['$18', '$36', '$9', '$72'],
      answer: 0,
      why: 'Input 4,000 × 2,500 = 10 MTok × $2 = $20. Output 4,000 × 400 = 1.6 MTok × $10 = $16. Total $36, and the 50% batch discount makes it $18.',
    },
    {
      q: 'In the CCAR-F exam guide, which tool must a coordinator\'s allowedTools include so it can spawn subagents?',
      options: ['Spawn', 'Task', 'Subagent', 'Delegate'],
      answer: 1,
      why: 'The exam guide calls it the Task tool and says allowedTools must include "Task". Current docs call the same tool the Agent tool.',
    },
  ],
}
