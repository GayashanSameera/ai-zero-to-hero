export default {
  id: 'claude-agents-tools',
  number: 23,
  section: 'claude',
  title: 'Claude Architect: Agents, Tools & MCP (Domains 1–2)',
  titleSi: 'Claude Architect: Agents, Tools and MCP (Domains 1 and 2)',
  summary:
    'The two largest CCAR-F domains are Agentic Architecture (27%) and Tool Design & MCP (18%). Learn the stop_reason loop, coordinator–subagent patterns, hooks, sessions, tool descriptions, structured errors, tool_choice, MCP scopes, and built-in tools. Each concept also explains a common exam distractor and why it is wrong.',
  duration: '2–3 weeks',
  topics: [
    {
      id: 'agentic-loop-stop-reason',
      plain: "An agent loop sends messages to a model, inspects the response, executes requested client tools, returns matching tool results, and repeats until a terminal condition.",
      internGuide: ["An agent loop sends messages to a model, inspects the response, executes requested client tools, returns matching tool results, and repeats until a terminal condition.","For the Messages API, `stop_reason: tool_use` means your application must handle one or more tool-use blocks; `end_turn` normally means Claude finished that turn. Other reasons need explicit handling.","Match every tool result to its tool-use ID, preserve the assistant response in history, and do not assume the last content block is plain text. Server tools may be executed by Anthropic instead.","Set maximum turns, tokens, elapsed time, cost, and tool retries. Log stop reasons and fail safely on unknown values so an API addition does not create an infinite loop."],
      examRefs: ['CCAR-001'],
      title: 'Agentic Loop: stop_reason (Task 1.1)',
      si: 'ඔයාගේ agent එක Claude එක්ක කතා කරන්නේ වටෙන් වටේ යන loop එකකින්. Colombo වල order එකක් බලන්න Claude tool එකක් ඉල්ලුවොත්, ඔයාගේ code එක ඒ tool එක run කරලා result එක ආපහු යවනවා. stop_reason එක end_turn වුණාම Claude ඉවරයි කියලා loop එක නවත්වන්න. Request දෙකකින් order එකේ තත්ත්වය දැනගන්න පුළුවන්.',
      body: [
        'An agent is driven by a small loop: your application sends Claude messages and available tools, then receives a response with a stop_reason field. Your code uses this structured field to decide what to do next.',
        'When stop_reason is "tool_use", Claude is requesting a tool; Claude does not execute it. Your application runs the requested tool, then sends its result in a user message with the matching tool_use_id and requests another response. When stop_reason is "end_turn", Claude has finished and the loop can stop.',
        'Claude chooses the next tool based on the conversation; do not hard-code a fixed tool sequence. An iteration cap such as 20 turns is a useful safety limit, but it is a backup rather than the normal completion signal.',
        'The Prompting, LLM Behavior & Agents guide (NVIDIA track) and the Agentic AI in Production guide (NVIDIA track) introduce the general agent loop. Here, focus on the specific Claude API mechanics because those details are tested.',
      ],
      analogy:
        'Think of a kottu shop: the chef (Claude) decides what ingredient or action is needed next, while the waiter (your code) takes the request to the kitchen and brings back the result. The waiter stops only when the chef says the order is complete (end_turn), not by guessing from a nod.',
      example:
        'User: "Where is my order #A12345?" On turn 1, Claude requests lookup_order(order_id="A12345") with stop_reason = tool_use. Your code runs it, gets {status: "shipped"}, and sends that result with the matching tool_use_id. On turn 2, Claude returns a text answer with stop_reason = end_turn. The loop used two requests and one tool call.',
      code: {
        lang: 'python',
        src: `messages = [{"role": "user", "content": user_question}]
while True:
    resp = client.messages.create(
        model=MODEL, max_tokens=2048, tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason == "end_turn":
        break                          # Claude has finished
    if resp.stop_reason == "tool_use":
        results = []
        for b in resp.content:
            if b.type == "tool_use":
                out = run_tool(b.name, b.input)   # your code runs the tool
                results.append({"type": "tool_result",
                                "tool_use_id": b.id, "content": out})
        messages.append({"role": "user", "content": results})`,
      },
      keyPoints: [
        'Use stop_reason to control the loop: run tools and continue for tool_use; stop for end_turn.',
        'Add tool results to the conversation as a user message with the matching tool_use_id.',
        'Claude chooses tools dynamically; do not assume a fixed sequence.',
        'An iteration cap is a safety backup, not the primary stop condition.',
      ],
      terms: [
        { en: 'Wrong answer: stop when the text says "done"', si: 'Parsing natural language is unreliable; stop_reason is the structured field.' },
        { en: 'Wrong answer: stop whenever assistant text appears', si: 'Claude can return explanatory text alongside a tool request; text alone does not mean the task is done.' },
        { en: 'Wrong answer: use the iteration cap as the main stop condition', si: 'The cap is a backup. end_turn signals normal completion.' },
        { en: 'Wrong answer: use a fixed tool sequence', si: 'This removes model-driven tool selection. Use prompt chaining only when a fixed pipeline is intended.' },
        { en: 'tool_use_id', si: 'The identifier that links Claude’s tool request to the result your application returns.' },
      ],
    },
    {
      id: 'coordinator-subagent-hub-spoke',
      plain: "In hub-and-spoke, a coordinator owns the user goal and delegates bounded tasks to specialists. Specialists report evidence/results back; they should not silently redefine the goal.",
      internGuide: ["In hub-and-spoke, a coordinator owns the user goal and delegates bounded tasks to specialists. Specialists report evidence/results back; they should not silently redefine the goal.","Use this pattern for separable expertise, parallel research, or permission isolation. A single agent is simpler when tasks share heavy context or require tight sequential reasoning.","Give each subagent a contract: objective, inputs, allowed tools, output schema, budget, deadline, and what to do when uncertain. The coordinator resolves conflicts and synthesizes.","Guard against duplicated work, excessive fan-out, lost provenance, conflicting edits, and coordinator overload. Evaluate final task success, not the number of agents used."],
      title: 'Coordinator–Subagent: Hub-and-Spoke (Task 1.2)',
      si: 'ලොකු research වැඩක් කොටස් කරලා subagents කිහිපයකට දෙන්න coordinator කෙනෙක් යොදාගන්නවා. ක්‍රිකට් කණ්ඩායමක නායකයා වගේ coordinator එක ප්‍රතිඵල එකතු කරලා සාරාංශ කරනවා. හැම subagent එකක්ම coordinator හරහාම කතා කරන නිසා වැඩේ බලන්න ලේසියි. Subagent කෙනෙක්ට අනිත් කෙනාගේ කතාබහ ඉබේම පේන්නේ නැහැ.',
      body: [
        'For a large task, use a coordinator and several subagents rather than one agent doing everything. The coordinator breaks the work into parts, selects only the subagents needed for the query, combines their results, and handles errors.',
        'All communication passes through the coordinator; this is the hub-and-spoke pattern. It provides one place to observe what happened and apply consistent error handling. Subagents do not communicate directly with each other.',
        'Each subagent works in an isolated context and does not automatically receive the coordinator’s conversation; see the next topic.',
        'The coordinator does not need to run the full pipeline for every query. For a simple request, call only the required subagent. Give subagents distinct scopes (different subtopics or source types) to reduce duplicated work. If synthesis reveals gaps, delegate targeted follow-up queries.',
      ],
      analogy:
        'A wedding catering manager (the coordinator) assigns separate jobs to the rice cook, curry cook, pickle maker, and dessert maker. The cooks communicate through the manager, who can ask only the curry cook for more when that dish is running short.',
      example:
        'Query: "AI’s impact on creative industries." Suppose the coordinator assigns only one subtopic (visual arts). The report then covers only visual arts. The subagents did their assigned work, so the root cause is the coordinator’s decomposition. Expand it to include visual arts, music, writing, and film.',
      keyPoints: [
        'The coordinator decomposes work, selects subagents, combines results, and handles errors.',
        'Route all traffic through the coordinator for observability and consistent error handling.',
        'Run only the subagents needed for the query.',
        'If report topics are missing, the coordinator’s decomposition is often the root cause.',
      ],
      terms: [
        { en: 'Wrong answer: blame the subagents', si: 'If a subagent did its assigned scope correctly, the coordinator is the root cause. Fix the root cause (Rule 1).' },
        { en: 'Wrong answer: run the full pipeline for every query', si: 'That wastes work. The coordinator should select only the subagents that are needed.' },
        { en: 'Iterative refinement', si: 'Delegate targeted follow-up queries after checking for gaps in the synthesis.' },
      ],
    },
    {
      id: 'subagent-spawning-context-passing',
      plain: "A subagent needs only the context required for its assignment: goal, relevant facts/files, constraints, and expected output. More context increases cost and may introduce irrelevant instructions.",
      internGuide: ["A subagent needs only the context required for its assignment: goal, relevant facts/files, constraints, and expected output. More context increases cost and may introduce irrelevant instructions.","Agent definitions or SDK APIs are version-specific. Treat agent name, description, tools/permissions, model, and prompt as configuration that must be validated against current docs.","Pass references and provenance, not unverified summaries as fact. Decide whether the child shares state, receives a snapshot, or works independently, and make write ownership explicit.","On return, verify completion and evidence, merge deterministically, and surface uncertainty. Never assume a spawned agent succeeded merely because it stopped."],
      examRefs: ['CCAR-002', 'CCAR-003', 'CCAR-024'],
      title: 'Creating Subagents, AgentDefinition and Context Passing (Task 1.3)',
      si: 'Agent එකකට වැඩ බෙදන්න Task හෝ Agent tool එකෙන් subagent හදන්න පුළුවන්. කොළඹ ගමනකට කෙනෙක්ට බස් මාර්ග බලන්නත් තව කෙනෙක්ට කාලසටහන් බලන්නත් වෙනම වැඩ දෙන්න. ඒ අයට අවශ්‍ය තොරතුරු prompt එකේම දෙන්න, මොකද parent කතාබහ එයාලට ඉබේ ලැබෙන්නේ නැහැ. එක response එකක calls කිහිපයක් දුන්නොත් ඒ වැඩ parallel යනවා.',
      body: [
        'Create subagents with the Task tool, called the Agent tool in newer documentation (the exam guide uses "Task"). The coordinator must have that tool available (the exam wording is allowedTools) to spawn subagents.',
        'AgentDefinition describes a subagent type: description (required; tells the coordinator when to use it), prompt (required; the subagent’s system prompt), and optional settings such as tools, model, and maxTurns. Limit the subagent’s tools here. Note: in the SDK, allowed_tools auto-approves tools; use the subagent tools field or disallowed_tools to restrict them (verify current documentation).',
        'A major trap is assuming that a subagent receives the coordinator’s conversation. It receives its own prompt, the prompt string passed to the Agent tool, project CLAUDE.md, and tool definitions. Include everything it needs—including earlier agents’ findings—in the prompt.',
        'Return findings with content and metadata such as URL, document name, and page so their sources remain clear.',
        'For parallel work, emit multiple Agent/Task calls in the same coordinator response. Calls in separate turns run sequentially and take longer. Give the coordinator goals and quality criteria rather than a rigid step-by-step script.',
      ],
      analogy:
        'If you ask a new shop assistant to "send that order," they will not know which order because they were not part of your earlier conversation. Write the order number, address, and instructions on a note and give it to them.',
      example:
        'The coordinator spawns three web-searcher subagents in one response for visual arts, music, and film. Each prompt specifies its subtopic and known sources, for example: "Subtopic: music. Known sources: [url1, url2]. Return JSON with claim, excerpt, URL, and publication date." All three run in parallel.',
      code: {
        lang: 'python',
        src: `AGENTS = {
    "web-searcher": AgentDefinition(
        description="Searches the web. Use for finding sources.",
        prompt="Find sources. Return JSON: claim, excerpt, url, date.",
        tools=["WebSearch", "WebFetch"],   # only the tools it needs
    ),
}
options = ClaudeAgentOptions(
    allowed_tools=["Agent", "Read"],  # exam wording: "Task" is required
    agents=AGENTS,
)`,
      },
      keyPoints: [
        'Create subagents with the Task tool (renamed Agent in newer documentation); make it available to the coordinator.',
        'AgentDefinition requires a description and prompt; tools, model, and maxTurns are optional.',
        'A subagent does not inherit the parent conversation. Put needed context in its prompt.',
        'Parallel work uses multiple tool calls in one response. Return structured findings with metadata.',
      ],
      terms: [
        { en: 'Wrong answer: assume subagents can see the coordinator context', si: 'They have isolated contexts. If a subagent lacks information, include it in the prompt.' },
        { en: 'Wrong answer: spread parallel work across multiple turns', si: 'Parallel calls are multiple Task calls in the same response.' },
        { en: 'Wrong answer: give the coordinator a rigid, detailed script', si: 'Specify goals and quality criteria; rigid steps can prevent adaptive work.' },
        { en: 'allowed_tools vs tools', si: 'allowed_tools auto-approves tools. Restrict a subagent with its tools field or disallowed_tools; follow the exam guide’s Task/allowedTools wording.' },
      ],
    },
    {
      id: 'workflow-enforcement-handoff',
      plain: "Enforce deterministic requirements in application code or a workflow graph: required approvals, order constraints, schemas, permissions, and terminal conditions should not rely only on prompting.",
      internGuide: ["Enforce deterministic requirements in application code or a workflow graph: required approvals, order constraints, schemas, permissions, and terminal conditions should not rely only on prompting.","A handoff transfers responsibility to another agent or a human. Include a concise case summary, evidence, actions already taken, open questions, and the requested decision.","Pause before consequential side effects. Persist state so a delayed human response can resume, then revalidate permissions and external facts because the world may have changed.","Provide cancellation, timeout, fallback, and escalation routes. Measure handoff rate, wait time, rework, and whether users can tell who currently owns the task."],
      title: 'Workflow Enforcement and Human Handoff (Task 1.4)',
      si: 'Customer කෙනෙක්ගේ identity එක තහවුරු නොකර refund දෙන්න එපා කියන නීතිය prompt එකට විතරක් බාර දෙන්න එපා. Rs. 50,000 refund එකකට manager අනුමැතිය ඕනේ නම් code එකෙන් gate එකක් දාන්න. Agent එකට විසඳන්න බැරි වුණොත් සිද්ධිය සහ හේතුව කෙටියෙන් human කෙනෙකුට යවන්න. ගැටලු දෙකක් ආවොත් ඒවා වෙන වෙනම බලලා එකට පිළිතුරු දෙන්න.',
      body: [
        'Claude may not always follow a prompt instruction; there is a non-zero failure rate (for example, 12%). Enforce mandatory rules about money, identity, or compliance in code using hooks or prerequisite gates, not only in a prompt.',
        'For a support agent, use code to block lookup_order and process_refund until get_customer returns a verified customer ID. This prevents Claude from skipping that prerequisite.',
        'If a request contains several issues, such as a refund and an address change, investigate them separately (in parallel when appropriate) and combine the results into one answer.',
        'When escalating to a person, provide a structured handoff summary: customer ID, root cause, refund amount, and recommended action. The human agent may not have the transcript, so include the necessary context.',
      ],
      analogy:
        'A large bank transaction requires a manager’s signature as a built-in system step, not just a notice saying "please get approval." A prompt is like the notice; a hook or gate is like the system lock.',
      example:
        'Production logs show that in 12% of cases the agent skips get_customer, looks up an order using an ambiguous name, and issues the wrong refund. The right fix is a programmatic gate that denies lookup_order and process_refund until the session has a verified customer ID. Strengthening the prompt, adding few-shot examples, or building a routing classifier does not address this prerequisite.',
      keyPoints: [
        'Enforce mandatory rules in code with a hook or prerequisite gate; prompts are probabilistic.',
        'Block lookup_order and process_refund until get_customer verifies an ID.',
        'For requests with multiple issues, investigate separately and combine the answers.',
        'A handoff needs a structured summary with ID, root cause, amount, and recommended action.',
      ],
      terms: [
        { en: 'Wrong answer: strengthen the system prompt or add few-shot examples', si: 'Probabilistic solutions are not enough for financial controls. Use code (Rule 3).' },
        { en: 'Wrong answer: build a routing classifier', si: 'The issue is tool order, not intent routing; a classifier is over-engineering (Rule 2).' },
        { en: 'Wrong answer: send only the full transcript in the handoff', si: 'The human may not have access to it or time to review it. Provide a structured summary.' },
      ],
    },
    {
      id: 'hooks-pretooluse-posttooluse',
      plain: "Hooks observe or influence lifecycle events around tool calls, but exact hook names, inputs, and return behavior depend on the Claude Agent SDK version. Verify the reference before coding.",
      internGuide: ["Hooks observe or influence lifecycle events around tool calls, but exact hook names, inputs, and return behavior depend on the Claude Agent SDK version. Verify the reference before coding.","A pre-tool hook can enforce policy, validate/modify input where supported, request approval, or deny execution. Authorization must still exist in the actual tool/service.","A post-tool hook can redact/normalize output, emit audit data, attach context, or flag errors. It cannot undo an irreversible side effect that already happened.","Keep hooks deterministic, fast, and fail-closed for sensitive operations; avoid secrets in logs and test allow, deny, error, timeout, and concurrent calls."],
      examRefs: ['CCAR-004'],
      title: 'Agent SDK Hooks: PreToolUse and PostToolUse (Task 1.5)',
      si: 'PreToolUse hook එක tool එක වැඩ කරන්න කලින් පරීක්ෂා කරන දොරටු ආරක්ෂකයෙක් වගේ. Rs. 500 ට වැඩි refund එකක් නම් ඒක නවත්තලා manager කෙනෙක්ට යවන්න කියන්න පුළුවන්. PostToolUse hook එක result එක ලැබුණාට පස්සේ දින සහ අංක එකම format එකකට හදනවා. අනිවාර්ය නීති code එකේ දාන්න, නම්‍යශීලී උපදෙස් prompt එකේ දෙන්න.',
      body: [
        'A hook is a callback that runs your code at a defined point in the agent loop. Because it is your code, it can enforce deterministic checks—the way to put mandatory rules in code.',
        'A PreToolUse hook runs before a tool and can be used to evaluate policy, reject or redirect a call, or request approval when supported by the installed Claude Agent SDK version. The exact callback input and decision fields have changed across SDK releases, so use the versioned hook reference instead of copying an old return object. For example, block a refund over $500 in trusted code and direct the workflow to human review.',
        'A PostToolUse hook runs after execution and can normalize a result, add audit/context information, or report a policy issue before the next model step. Exact result-replacement fields are SDK-version-specific. A post hook cannot undo an external side effect, so a refund limit belongs before execution and in the refund service’s own authorization logic.',
        'An MCP tool name has the form mcp__<server>__<tool>; use that name in a hook matcher. Use hooks for guaranteed enforcement and prompts for flexible guidance.',
      ],
      analogy:
        'PreToolUse is like a security guard checking people before they enter. PostToolUse is like repacking items from a shop into a consistent bag before handing them over.',
      example:
        'A request arrives for a $740 refund. The PreToolUse hook sees amount > 500, denies it, and tells Claude that human review is needed and to call escalate_to_human. Claude escalates on its next turn. Separately, if another system returns timestamp "1735689600", a PostToolUse hook can convert it to "2025-01-01T00:00:00Z" so Claude sees a consistent format.',
      code: {
        lang: 'python',
        src: `async def block_large_refunds(input_data, tool_use_id, context):
    amount = input_data["tool_input"].get("amount", 0)
    if amount > 500:                      # Block amounts over $500
        return {"hookSpecificOutput": {
            "hookEventName": input_data["hook_event_name"],
            "permissionDecision": "deny",
            "permissionDecisionReason":
                "Refunds over $500 need a human. Call escalate_to_human."}}
    return {}                             # An empty decision allows the call

options = ClaudeAgentOptions(hooks={"PreToolUse": [
    HookMatcher(matcher="mcp__support__process_refund",
                hooks=[block_large_refunds])]})`,
      },
      keyPoints: [
        'PreToolUse applies checks before execution; verify the decision fields supported by the installed SDK version.',
        'PostToolUse observes or normalizes a result after execution; it cannot undo a side effect.',
        'A hook is deterministic code; a prompt is probabilistic.',
        'MCP tool names use the form mcp__<server>__<tool>.',
      ],
      terms: [
        { en: 'Wrong answer: put the refund limit only in the prompt', si: 'Prompts can fail. Enforce financial rules with a hook (Rule 3).' },
        { en: 'Wrong answer: block a refund with PostToolUse', si: 'PostToolUse runs after the tool; use PreToolUse to block it.' },
        { en: 'Wrong answer: use a system prompt to normalize data', si: 'Normalize data formats directly in code with a PostToolUse hook.' },
      ],
    },
    {
      id: 'task-decomposition-chaining-dynamic',
      plain: "Prompt chaining uses a predefined sequence whose intermediate outputs feed later steps. It is understandable and testable when the task structure is stable.",
      internGuide: ["Prompt chaining uses a predefined sequence whose intermediate outputs feed later steps. It is understandable and testable when the task structure is stable.","Dynamic decomposition lets the model choose subtasks as it learns more. It handles uncertainty but adds nondeterminism, cost, duplicate work, and termination risk.","Use code for known dependencies and the model for genuinely ambiguous decisions. Define typed intermediate artifacts so one weak step does not silently contaminate the rest.","Cap depth/fan-out, deduplicate subtasks, record provenance, and test partial failure and replanning. Compare the dynamic design with a simpler fixed baseline."],
      examRefs: ['CCAR-021'],
      title: 'Task Decomposition: Prompt Chaining vs Dynamic (Task 1.6)',
      si: 'වැඩේ පියවර කලින්ම දන්නවා නම් ස්ථාවර prompt chain එකක් යොදාගන්න. PR එකේ files 14ක් බලනවා නම් file එකින් එක පරීක්ෂා කරලා අන්තිමේ එකට බලන්න. පරණ system එකක් ගැන මුලින්ම දන්නේ නැත්නම්, සොයාගන්නා දේ අනුව plan එක වෙනස් කරන dynamic ක්‍රමය තෝරන්න. එක prompt එකකට වැඩියෙන්ම පටවන්න එපා.',
      body: [
        'There are two ways to decompose work. Prompt chaining uses a fixed pipeline when the steps are known in advance. Dynamic decomposition is for open-ended work: the agent discovers what to do next and adapts its plan.',
        'For a pull request with 14 files, a chain can review each file locally, then perform a separate cross-file integration pass. Putting all 14 files in one large prompt can dilute attention and make findings less consistent.',
        'For "add tests to this legacy codebase," first map the structure, identify high-impact areas, and then make an adaptive plan based on what you discover.',
        'Ask whether the steps are predictable. If yes, use chaining; otherwise use dynamic decomposition. See the Prompting, LLM Behavior & Agents guide (NVIDIA track) for plan-and-execute.',
      ],
      analogy:
        'Chaining is like Colombo bus route 138, with known stops. Dynamic decomposition is like finding your way in an unfamiliar town and choosing the next turn as you go.',
      example:
        'For 14 pull-request files, use a chain: 14 local review passes plus one integration pass. For "add tests to this old system," use dynamic decomposition: map it, find high-impact areas, plan, and update the plan while executing.',
      keyPoints: [
        'Prompt chaining uses fixed, predictable steps such as per-file review followed by a cross-file pass.',
        'Dynamic decomposition is open-ended; discovery informs the plan.',
        'One large prompt is a poor fit for a multi-file review.',
      ],
      terms: [
        { en: 'Wrong answer: put all 14 files in one prompt', si: 'This dilutes attention. Review files individually, then do an integration pass.' },
        { en: 'Wrong answer: assume a large context window solves this', si: 'More context does not remove the attention problem.' },
        { en: 'Wrong answer: use a fixed chain for open-ended work', si: 'A fixed chain may stop fitting the work as discoveries are made; use a dynamic plan.' },
      ],
    },
    {
      id: 'sessions-resume-fork-fresh',
      plain: "Resume continues an existing session/history; fork copies history into a new branch while preserving the source; fresh start creates a separate context. Exact SDK helpers are version-specific.",
      internGuide: ["Resume continues an existing session/history; fork copies history into a new branch while preserving the source; fresh start creates a separate context. Exact SDK helpers are version-specific.","Resume when prior decisions and state remain valid. Fork to explore an alternative without altering the original. Start fresh when context is contaminated, unrelated, or must not cross users/tasks.","A transcript and a sandbox/filesystem are different state layers; confirm what the selected product persists, checkpoints, retains, and deletes.","Store session IDs with tenant authorization, prevent cross-user access, revalidate stale facts on resume, and test deletion/retention plus behavior after upgrades."],
      examRefs: ['CCAR-005', 'CCAR-022', 'CCAR-023'],
      title: 'Sessions: Resume, Fork and Fresh Start (Task 1.7)',
      si: 'Session එකක් කියන්නේ agent එකේ කලින් කතාබහ සුරැකුණු සටහනක්. ඊයේ වැඩේ අද කරගෙන යන්න resume කරන්න, නැත්නම් එකම තැනින් වෙනස් විසඳුම් දෙකක් බලන්න fork කරන්න. කණ්ඩායම files 10ක් වෙනස් කරලා නම් පරණ results මත විශ්වාස නොකර ඒවා නැවත කියවන්න කියන්න. බොහෝ දේ වෙනස් නම් සාරාංශයක් එක්ක අලුත් session එකක් පටන්ගන්න.',
      body: [
        'A session is saved conversation history. Resume a named earlier session with --resume <session-name>; in the SDK, use resume=session_id.',
        'fork_session creates branches from the same analysis without changing the original, for example to compare two testing strategies. It forks the conversation, not the files. Changes made to files while working in a fork are real file changes.',
        'If code changed before resuming, tell the agent which files changed and ask it to reread them. If many old tool results are stale, start a new session with a structured summary instead.',
      ],
      analogy:
        'Resume is like continuing a book from the page you reached. Fork is like copying the story to explore a different ending. A fresh start with a summary is like beginning a new book with a one-page set of notes.',
      example:
        'On Monday, analyze an auth module in the "refund-investigation" session. On Tuesday, the team changes 10 files. When resuming, tell the agent those 10 files changed and ask it to reread them. If many files changed, start a fresh session with a summary.',
      code: {
        lang: 'bash',
        src: `claude -n "refund-investigation"            # Name the session
claude --resume refund-investigation        # Continue the named session
claude --resume refund-investigation --fork-session  # Create a branch`,
      },
      keyPoints: [
        'Resume continues a session; tell the agent about changed files.',
        'fork_session branches the conversation, not the files.',
        'When many tool results are stale, start a fresh session with a structured summary.',
      ],
      terms: [
        { en: 'Wrong answer: resume a session with stale tool results', si: 'The agent may rely on outdated information and answer incorrectly. Start fresh with a summary.' },
        { en: 'Wrong answer: assume a fork copies files too', si: 'A fork branches the conversation only.' },
      ],
    },
    {
      id: 'tool-descriptions-naming-splitting',
      plain: "A tool description should state what the tool does, when to use it, important exclusions, side effects, and what each parameter means. Use distinct action-oriented names.",
      internGuide: ["A tool description should state what the tool does, when to use it, important exclusions, side effects, and what each parameter means. Use distinct action-oriented names.","Schemas should make invalid calls difficult: required fields, enums, formats, limits, and separate identifiers from free text. Strict schema support is product/model dependent.","Split a broad tool when operations have different permissions, side effects, failure modes, or inputs. Do not split so finely that simple work needs excessive round trips.","Evaluate tool selection and argument accuracy with realistic and confusing requests. Fix overlapping descriptions and expose idempotency/confirmation requirements clearly."],
      examRefs: ['CCAR-006'],
      title: 'Tool Descriptions, Naming and Splitting (Task 2.1)',
      si: 'Tool description එක රාක්කයේ ලේබලයක් වගේ; පැහැදිලි නැත්නම් agent වැ गलत tool එක තෝруулж болно. Order ID A12345 වගේ input, юу ලැබෙනවද, උදාහරණයක් සහ කවදා භාවිතා නොකළ යුතුද කියලා ලියන්න. මුලින් description එක හදන්න, ඉන්පස්සේ අවශ්‍ය නම් නම වෙනස් කරන්න. තවමත් වැඩ නොබෙදෙන්නේ නම් විශේෂිත tools කිහිපයකට කඩන්න.',
      body: [
        'Claude selects tools using their descriptions. If a description is as vague as "Retrieves customer information," Claude might choose get_customer for "check my order #12345."',
        'A good description explains what the tool does and returns, the input format (for example, an order ID with five digits after #), example queries, and boundaries that distinguish it from similar tools.',
        'Use this order of fixes: (1) improve the description; (2) rename overlapping tools (analyze_content → extract_web_results); (3) split a generic tool into focused tools (analyze_document → extract_data_points, summarize_content, verify_claim_against_source).',
        'Be careful with keyword-sensitive system-prompt rules such as "use get_customer for anything about a customer"; they can undermine good descriptions.',
      ],
      analogy:
        'Tool descriptions are like shelf labels at Keells. A label that says only "food" is vague; "rice—5 kg bags" is clearer. Improve the label first, then rename or split a tool if that still does not resolve the confusion.',
      example:
        'Before: lookup_order — "Retrieves order details." After: "Get one order’s status, items, and dates by order ID (format: A12345). Use for questions about a specific order. Do NOT use for customer profile questions; use get_customer." A clear description can help Claude choose the right tool on the next turn.',
      code: {
        lang: 'python',
        src: `TOOL = {
    "name": "lookup_order",
    "description": (
        "Get ONE order's status, items and dates by order ID "
        "(format: A12345). Use for questions about a specific order. "
        "Do NOT use for customer profile questions; use get_customer."),
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string",
                                    "description": "e.g. A12345"}},
        "required": ["order_id"]},
}`,
      },
      keyPoints: [
        'The description is the primary signal for tool selection.',
        'Fix in this order: improve the description, rename, then split.',
        'Use boundaries to distinguish similar tools (for example, "Do NOT use for...").',
        'Avoid keyword rules in the system prompt that conflict with tool descriptions.',
      ],
      terms: [
        { en: 'Wrong answer: add keyword rules to the system prompt', si: 'They may override good descriptions. Improve the description first (Rule 2).' },
        { en: 'Wrong answer: train a routing classifier', si: 'This is over-engineering; descriptions are the first fix (Rule 2).' },
        { en: 'Wrong answer: add few-shot examples', si: 'This uses more tokens without fixing the root cause: vague descriptions.' },
        { en: 'Wrong answer: merge the tools', si: 'That is a larger change than the first step. Split or merge only after improving descriptions.' },
      ],
    },
    {
      id: 'structured-error-responses',
      plain: "A successful tool call returns structured data; a recoverable tool failure should be explicitly marked as an error rather than returning error text that looks like success.",
      internGuide: ["A successful tool call returns structured data; a recoverable tool failure should be explicitly marked as an error rather than returning error text that looks like success.","In the Claude API, a `tool_result` can use `is_error`; in MCP, a tool result can use `isError`. These names belong to different wire formats.","`isRetryable` is not a universal standard field. If your application defines retry metadata, document its schema and keep the actual retry policy in trusted code.","Return a safe error code, human/model-readable message, retry guidance, and relevant field—not stack traces or secrets. Distinguish validation, authorization, not-found, conflict, rate-limit, transient, and internal failures."],
      examRefs: ['CCAR-028'],
      title: 'Structured Error Responses: isError and isRetryable (Task 2.2)',
      si: 'ATM එක “Error” කියනවා වෙනුවට PIN එක වැරදිද, ජාලය නැද්ද කියලා පැහැදිලි කරනවා වගේ tool එකත් error එකේ හේතුව කියන්න ඕනේ. Timeout එකක් නම් ටිකක් ඉඳලා නැවත උත්සාහ කරන්න පුළුවන්. Rs. 500 ට වැඩි refund එකකට manager ඕනේ නම් ආයෙත් උත්සාහ කරලා වැඩක් නැහැ. isRetryable සහ පැහැදිලි message එකෙන් agent එකට ඊළඟ පියවර තෝරන්න උදව් වෙනවා.',
      body: [
        'A generic "Operation failed" message gives an agent little guidance. MCP’s standard `isError: true` marks a tool result as failed. Fields such as `errorCategory` and `isRetryable` are useful application-defined metadata, not standard MCP fields; if you put them in structured content or JSON text, document their schema.',
        'There are four useful error categories: (1) Transient, such as a timeout or unavailable service: retry with backoff. (2) Validation, such as invalid input: correct the input and retry. (3) Business, such as a refund limit: do not retry; explain or escalate. (4) Permission: do not retry; escalate.',
        'Trusted application code should classify retry behavior. Retry transient failures with a bounded backoff; correct validation input before a new attempt; do not automatically retry permission or business-policy failures. The model may receive safe guidance, but it should not be the only component enforcing retry limits.',
      ],
      analogy:
        'An ATM that says only "Error" leaves you confused. It is more useful to know whether the card is blocked (permission), the PIN is wrong (validation), a daily limit was reached (business), or the network is down and you should retry (transient).',
      example:
        'process_refund($800) returns {errorCategory: "business", isRetryable: false, message: "Refunds over $500 need manager approval."}. The agent does not retry and instead calls escalate_to_human. If lookup_order times out, it returns a transient, retryable error and the agent tries again after a short delay.',
      code: {
        lang: 'json',
        src: `{
  "isError": true,
  "content": [{
    "type": "text",
    "text": "{\\"errorCategory\\": \\"business\\", \\"isRetryable\\": false, \\"message\\": \\"Refunds over $500 need manager approval.\\"}"
  }]
}`,
      },
      keyPoints: [
        'Use four error categories: transient, validation, business, and permission.',
        '`isError: true` is the MCP failure signal; `errorCategory` and `isRetryable` are optional application-defined fields, not universal protocol fields.',
        'Retry transient failures; correct validation failures before retrying. Do not retry business or permission failures.',
        'A generic "Operation failed" message gives the agent no useful recovery guidance.',
      ],
      terms: [
        { en: 'Wrong answer: return only "Operation failed"', si: 'The agent cannot choose an informed recovery action (Rule 5).' },
        { en: 'Wrong answer: retry a business error', si: 'A retry does not change the policy; it will not help.' },
        { en: 'Wrong answer: retry a permission error with backoff', si: 'Retries do not grant permission. Escalate instead.' },
      ],
    },
    {
      id: 'access-failure-vs-empty-result',
      plain: "An empty result means the authorized query succeeded and found no items. An access failure means the system could not verify or permit the request; treating it as empty hides a security or availability problem.",
      internGuide: ["An empty result means the authorized query succeeded and found no items. An access failure means the system could not verify or permit the request; treating it as empty hides a security or availability problem.","Use distinct statuses such as OK_EMPTY, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, RATE_LIMITED, and UPSTREAM_UNAVAILABLE with carefully chosen user-facing messages.","The agent may recover locally from safe cases by correcting input, asking for missing identity, narrowing a query, or trying an approved alternate source. It must not bypass policy.","Test that denial cannot become “no data,” that absence does not leak resource existence, and that audit logs retain the real cause even when user messages are intentionally vague."],
      examRefs: ['CCAR-007'],
      title: 'Access Failure ≠ Empty Result and Local Recovery (Task 2.2)',
      si: 'කඩේට ගිහින් අල ඉවරයි කියන එකයි කඩේ වහලා නිසා දැනගන්න බැරි එකයි වෙනස්. Database timeout එකක් හිස් list එකක් කරලා යැව්වොත් agent එක orders නැහැ කියලා වැරදියට කියයි. Timeout එක error එකක් ලෙසත්, හොයාගත්තේ නැති එක සාමාන්‍ය result එකක් ලෙසත් යවන්න. Subagent එකට retry කරන්න ඉඩ දෙන්න; බැරි නම් උත්සාහ කළ දේවල් එක්ක coordinator ට කියන්න.',
      body: [
        'A database timeout and "no order exists with that ID" are different. The first is an access failure—you could not find out. The second is a valid empty result—the order truly does not exist.',
        'If a timeout is returned as [] (an empty list), the agent may falsely tell the user that the customer has no orders. A timeout is an error (isError: true, transient); no matching order is a normal result such as {"found": false}.',
        'In a multi-agent system, let a subagent handle transient errors locally by retrying. Send only unresolved errors to the coordinator, with partial results and context about the attempts: failure type, query, partial results, and alternatives.',
        'Do not stop the entire workflow because of one error. Annotate coverage in the final report, distinguishing supported findings from topics with gaps because sources were unavailable.',
      ],
      analogy:
        'If you ask a shop for potatoes, "No, we are out" is an empty result, while a locked shop means you could not check (access failure). Confusing the two could send you to another shop when you only needed to wait for this one to open.',
      example:
        'A search subagent times out. Wrong: return [] and report "no results." Better: retry once after a short delay. If it still fails, tell the coordinator {failureType: transient, query: "AI music 2025", partialResults: [...], alternatives: ["another search source"]}.',
      keyPoints: [
        'A timeout (access failure) is an error; "no match" is a valid empty result. Never confuse them.',
        'Let the subagent handle transient errors locally.',
        'Send unresolved errors to the coordinator with structured context: type, query, partial results, and alternatives.',
        'Do not stop the whole workflow for one error; annotate coverage.',
      ],
      terms: [
        { en: 'Wrong answer: report a timeout as an empty success', si: 'This hides the error and can lead the agent to a false conclusion (Rule 5).' },
        { en: 'Wrong answer: return only a generic status such as "search unavailable"', si: 'The coordinator lacks the context needed to recover.' },
        { en: 'Wrong answer: stop the entire workflow when one subagent fails', si: 'That is unnecessary; continue with partial results.' },
      ],
    },
    {
      id: 'tool-distribution-least-privilege',
      plain: "Give each agent only the tools and scopes required for its role. Tool visibility, tool-call permission, and backend authorization are separate controls.",
      internGuide: ["Give each agent only the tools and scopes required for its role. Tool visibility, tool-call permission, and backend authorization are separate controls.","Prefer read-only lookup tools for research agents and isolate write/payment/deployment tools behind stronger identity, validation, approval, and audit requirements.","Use the end user’s delegated identity where possible; avoid shared superuser credentials. Restrict resource, action, tenant, environment, amount, and time.","Review permissions as tools and roles change, revoke unused access, and test confused-deputy, prompt-injection, cross-tenant, and indirect-tool-call attacks."],
      examRefs: ['CCAR-008'],
      title: 'Tool Distribution and Least Privilege (Task 2.3)',
      si: 'Agent එකකට අවශ්‍ය tools විතරක් දෙන්න; synthesis agent ට සම්පූර්ණ web search එක අවශ්‍ය නැහැ. Tuk-tuk රියදුරාට ගාස්තු පෙට්ටියේ යතුර දෙනවා මිස බැංකුවේ සේප්පුවේ යතුර දෙන්නේ නැහැ වගේ. සරල fact-check සඳහා සීමිත verify_fact tool එකක් දෙන්න. සංකීර්ණ ප්‍රශ්න coordinator හරහා යවන්න.',
      body: [
        'Giving an agent 18 tools can make Claude’s tool selection less reliable. Provide about 4–5 tools that fit its role. Tools outside the role can be misused—for example, a synthesis agent may start doing web searches.',
        'A synthesis agent that must ask the coordinator for every simple fact check (about 85%) creates unnecessary round trips. Give it a scoped verify_fact tool for those checks; send the more complex 15% through the coordinator. Do not give it every web-search tool.',
        'Prefer constrained tools such as load_document, which validates a URL, over a generic fetch_url tool. A tool with a narrow purpose has less room for misuse.',
        'This is Rule 6 (least privilege). See the Agentic AI in Production guide (NVIDIA track) for more about agent safety.',
      ],
      analogy:
        'A tuk-tuk driver needs the key to the fare box, not the bank vault. Give a synthesis agent a small key (a scoped verify_fact tool) for simple checks, not access to every search tool.',
      example:
        'In a research system, the web-searcher gets WebSearch and WebFetch; the document-analyzer gets Read and extract_data_points; and the synthesizer gets Read and scoped verify_fact. Each has only 2–3 tools, reducing simple synthesis round trips while leaving complex checks with the coordinator.',
      keyPoints: [
        'Give each agent about 4–5 tools; 18 can increase selection errors.',
        'Tools outside an agent’s role create opportunities for misuse.',
        'Use scoped verify_fact for the simple 85%; route the complex 15% through the coordinator.',
        'Prefer a constrained load_document tool to an unrestricted fetch_url.',
      ],
      terms: [
        { en: 'Wrong answer: give every agent every tool', si: 'This violates least privilege and can increase selection errors (Rule 6).' },
        { en: 'Wrong answer: batch the requests', si: 'Dependencies may prevent batching, and it does not fix the round-trip design.' },
        { en: 'Wrong answer: use caching or speculative caching', si: 'The issue is tool-access design; caching does not address it.' },
      ],
    },
    {
      id: 'tool-choice-auto-any-forced',
      plain: "`auto` lets Claude decide whether to answer or use a tool. `any` requires some offered tool. A forced choice selects one named tool; use the exact current API structure.",
      internGuide: ["`auto` lets Claude decide whether to answer or use a tool. `any` requires some offered tool. A forced choice selects one named tool; use the exact current API structure.","Requiring a call can improve structured extraction or ensure a lookup, but forcing the wrong tool produces fabricated arguments or unnecessary side effects.","Tool choice controls model selection behavior, not authorization. The application must still validate schemas, permissions, state, and confirmations.","Use normal language plus `auto` by default; require/force only for a tested contract. Handle missing required parameters and multiple/parallel calls explicitly."],
      title: 'tool_choice: auto, any, forced (Task 2.3)',
      si: 'ඔයාට tool එකක් අනිවාර්ය කරන්නේද කියලා tool_choice තීරණය කරනවා. auto නම් Claude text එකක් දෙන්නත් tool එකක් අමතන්නත් තෝරනවා. any නම් යම් tool එකක් අනිවාර්යයි, නමුත් කුමන එකද කියලා Claude තෝරනවා. නිශ්චිත tool එකක් බලෙන් තෝරන එක නොදන්නා document වර්ගයකට වැරදි schema එකක් යොදන්න පුළුවන්.',
      body: [
        'tool_choice is a request parameter that controls whether Claude must call a tool. There are three choices, plus none:',
        '{"type": "auto"}: Claude decides whether to call a tool or answer with text. Use for ordinary chat with tools.',
        '{"type": "any"}: Claude must call some tool rather than answer with text. Use when structured output is required or the document type is unknown and Claude must choose among several schemas.',
        '{"type": "tool", "name": "extract_metadata"}: Claude must call that specific tool, for example to run metadata extraction first. {"type": "none"} means no tools are available for this turn.',
        'Exam vs. today (December 2026): the exam guide teaches "any" and forced selection exactly as above, so choose them in the exam. On the newest models (Claude Opus 5.5, Sonnet 5.5, Fable 5.1 and 5.2) both now return HTTP 400. In real code on those models, keep {"type": "auto"}, say in the prompt which tool to call, set strict: true on the tool so its input always matches the schema, or use structured outputs (output_config.format) when you only need JSON. Older models such as Opus 4.8 still accept "any". See Claude 1: The Claude Platform Today.',
      ],
      analogy:
        'In a kottu shop, auto is "order something if you like"; any is "you must order one item from the menu"; forced is "order today’s special kottu"; and none is "there is no menu this turn, so just talk."',
      example:
        'Suppose there are extraction schemas for invoices, receipts, and contracts, but you do not know the incoming document type. Set tool_choice to "any" so Claude must call a tool and can choose the matching schema. If metadata must always be extracted first, force extract_metadata.',
      code: {
        lang: 'python',
        src: `tool_choice={"type": "auto"}   # Claude chooses; text is allowed
tool_choice={"type": "any"}    # A tool call is required
tool_choice={"type": "tool",   # This specific tool is required
             "name": "extract_metadata"}
tool_choice={"type": "none"}   # No tools for this turn`,
      },
      keyPoints: [
        'auto lets Claude decide; it may return text.',
        'any requires a tool call, useful when the document type is unknown or structured output is required.',
        'A forced tool requires that specific tool to run.',
        'Exam answer: "any" or a forced tool. Today on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2 those return 400: use auto + strict tools or structured outputs.',
      ],
      terms: [
        { en: 'Wrong answer: expect schema output while using auto', si: 'With auto, Claude may answer with text instead of calling a tool.' },
        { en: 'Wrong answer: force a tool when the document type is unknown', si: 'This could force the wrong schema. Use any when the correct tool is not known in advance.' },
      ],
    },
    {
      id: 'mcp-servers-scopes-env',
      plain: "An MCP host connects clients to servers that expose capabilities. Configuration scope may be project, user, or managed/product-specific; names and precedence are implementation details, not core MCP semantics.",
      internGuide: ["An MCP host connects clients to servers that expose capabilities. Configuration scope may be project, user, or managed/product-specific; names and precedence are implementation details, not core MCP semantics.","Environment variables can inject non-secret configuration or secret references, but expansion syntax differs by launcher. Never place resolved secrets into prompts, logs, or committed configuration.","Pin or review server code, command, package/version, transport, working directory, environment allowlist, and permissions. A community server executes with the authority you give it.","Test startup failure, capability discovery, auth expiry, cancellation, and cleanup. Use the narrowest scope so one project or user cannot unexpectedly affect another."],
      examRefs: ['CCAR-009', 'CCAR-025', 'CCAR-027'],
      title: 'MCP Servers: Scopes and Environment Expansion (Task 2.4)',
      si: 'Project එකටම ඕනේ MCP server එක repo එකේ .mcp.json තුළ දාන්න, එතකොට කණ්ඩායමට එකම සැකසුම ලැබෙනවා. පුද්ගලික අත්හදාබැලීම් ~/.claude.json තුළ තියාගන්න. GitHub token එක ගොනුවට කෙලින්ම ලියන්න එපා; GITHUB_TOKEN වගේ environment variable එකකින් ගන්න. Colombo office එකේ කණ්ඩායමට එකම server එක share කරද්දී රහස් token එක තමන්ගේ machine එකේ තියාගන්න.',
      body: [
        'Connect an MCP server to Claude Code through a configuration file. There are two scopes: project scope uses .mcp.json in the repository and can be shared with the team through Git; user scope uses ~/.claude.json and is personal, for example for experimental servers.',
        'Do not write secrets such as tokens directly in a config file that will be committed to Git. Use environment-variable expansion instead, such as "GITHUB_TOKEN": "${GITHUB_TOKEN}", so each developer’s machine provides the value.',
        'Tools from configured servers are discovered when connecting and can be used together. If the agent prefers a built-in tool such as Grep over an MCP tool, improve the MCP tool’s description (see Task 2.1).',
      ],
      analogy:
        'Posting your home Wi-Fi password on the refrigerator lets every visitor see it—like committing a token to Git. ${GITHUB_TOKEN} means the secret stays on your device instead of being written in the shared file.',
      example:
        'A team shares a GitHub MCP server by committing .mcp.json without the token, using ${GITHUB_TOKEN} as a reference. A new developer clones the repository, sets GITHUB_TOKEN in their environment, and can use the server. Keep an experimental server in your personal ~/.claude.json.',
      code: {
        lang: 'json',
        src: `{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_TOKEN": "\${GITHUB_TOKEN}" }
    }
  }
}`,
      },
      keyPoints: [
        'Project scope uses .mcp.json and can be shared with the team through Git; user scope uses personal ~/.claude.json.',
        'Use ${ENV_VAR} expansion for secrets; never commit a token.',
        'Tools from configured servers are discovered at connection time and can be used together.',
        'If the agent ignores an MCP tool, improve its description.',
      ],
      terms: [
        { en: 'Wrong answer: write the token directly in .mcp.json', si: 'The secret would remain in the Git history.' },
        { en: 'Wrong answer: put the shared team server in user-scoped ~/.claude.json', si: 'Teammates would not receive it. Use .mcp.json for team configuration.' },
        { en: 'Wrong answer: put the server in a file such as .claude/config.json', si: 'That filename is an exam distractor here; use .mcp.json or ~/.claude.json.' },
      ],
    },
    {
      id: 'mcp-resources-community-custom',
      plain: "MCP resources are application-controlled contextual data addressed by URIs; tools are model-invoked actions. Prompts are reusable templates. Choose the primitive by who initiates and whether side effects occur.",
      internGuide: ["MCP resources are application-controlled contextual data addressed by URIs; tools are model-invoked actions. Prompts are reusable templates. Choose the primitive by who initiates and whether side effects occur.","A resource read is not a substitute for an action tool, and a read-only tool is still a tool. Errors for tool calls versus resource reads use different protocol paths.","Community servers speed integration but require provenance, maintenance, license, dependency, permission, and security review. Custom servers offer control but create ownership and support work.","Expose minimal data and actions, validate URIs/inputs, enforce backend authorization, sanitize untrusted content, and version schemas so clients can evolve safely."],
      title: 'MCP Resources vs Tools, Community vs Custom Servers (Task 2.4)',
      si: 'MCP Resource එකක් කියන්නේ කියවන්න පුළුවන් ලේඛනයක් වගේ, Tool එකක් කියන්නේ ක්‍රියාවක් කරන උපකරණයක් වගේ. උදාහරණයට policy එකක් කියවීම resource එකක්, refund එකක් ඉල්ලීම tool එකක්. Community server එකක් තෝරද්දී කවුද හදලා තියෙන්නේ සහ එය කරන දේ පරීක්ෂා කරන්න. අවශ්‍ය කාර්යය නොමැති නම් තමන්ට ගැළපෙන server එකක් හදන්න පුළුවන්.',
      body: [
        'An MCP server can offer two main things. Tools = actions (lookup_order, process_refund; they do something). Resources = readable content catalogs (issue summaries, a documentation hierarchy, a database schema).',
        'Resources let the agent see quickly "what is available here", so it makes fewer exploratory tool calls. Example: the index of refund policy documents is a resource; the agent reads it and fetches the relevant document directly.',
        'Community vs custom: for common integrations such as Jira, use an existing community MCP server built for that purpose (don\'t build a new one). Build a custom server for workflows unique to your team (internal processes).',
        'When you write a tool in a custom server, the docstring becomes the tool description: its purpose, the input format, and when not to use it. A timeout is isError + transient; an order that doesn\'t exist is a normal result. Don\'t send all 40 fields in a tool result; return only the ones needed (Domain 5.1).',
      ],
      analogy:
        'A library\'s catalog (resources) and the counter where you borrow books (tools). Looking at the catalog tells you exactly which book you need, so you don\'t walk past 20 shelves. For common things like Jira you buy from the shop (community); your family\'s special recipe is the one you make yourself (custom).',
      example:
        'Support MCP server: tool lookup_order, tool process_refund, resource catalog://refund-policies (the index of policy documents). The agent first reads the resource to find the relevant policy. If Jira tickets are also needed, add a community Jira server.',
      code: {
        lang: 'python',
        src: `mcp = FastMCP("support")

@mcp.tool()
def lookup_order(order_id: str) -> CallToolResult:
    """Get one order by ID (format: A12345). Not for customer profiles."""
    try:
        order = db.find_order(order_id)
    except TimeoutError:               # access failure = error
        return CallToolResult(isError=True, content=[TextContent(
            type="text", text=json.dumps({"errorCategory": "transient",
            "isRetryable": True, "message": "DB timed out. Retry."}))])
    if order is None:                  # a valid empty result, not an error
        return CallToolResult(content=[TextContent(
            type="text", text='{"found": false}')])
    return CallToolResult(content=[TextContent(
        type="text", text=json.dumps(order.relevant_fields()))])`,
      },
      keyPoints: [
        'Tools = actions; Resources = readable content catalogs (fewer exploratory calls).',
        'Community server = common integrations (Jira); custom = team-specific workflows.',
        'Docstring = tool description. Timeout = isError; "not found" = a normal result.',
      ],
      terms: [
        { en: 'Wrong answer: writing a new custom server for Jira', si: 'If a community server exists, use it. Building one is unnecessary work.' },
        { en: 'Wrong answer: exposing the schema/docs catalog as a tool too', si: 'Readable catalogs belong in resources. That reduces exploratory tool calls.' },
        { en: 'Wrong answer: removing the MCP tool because the agent uses Grep', si: 'Improve the MCP tool\'s description instead.' },
      ],
    },
    {
      id: 'builtin-tools-exploration',
      plain: "Built-in or Anthropic-defined tools vary by product and model. Confirm whether a tool runs on Anthropic infrastructure, in your client, or in an agent sandbox before designing controls.",
      internGuide: ["Built-in or Anthropic-defined tools vary by product and model. Confirm whether a tool runs on Anthropic infrastructure, in your client, or in an agent sandbox before designing controls.","Explore a codebase by reading project instructions, listing/searching files, inspecting entry points and tests, then forming a hypothesis before editing. Search is cheaper and safer than opening everything.","Shell and file tools can have powerful side effects. Use permission policies, sandboxing, path restrictions, command validation, and human approval for consequential operations.","Require evidence: cited files/lines, test output, diffs, and unresolved risks. Tool activity is not proof that the task was correctly completed."],
      examRefs: ['CCAR-010', 'CCAR-026'],
      title: 'Built-in Tools and Codebase Exploration (Task 2.5)',
      si: 'Project එකක test files හොයන්න Glob භාවිතා කරන්න, code ඇතුළේ function එකක් හොයන්න Grep භාවිතා කරන්න. Read එකෙන් ගොනුව බලන්න, Edit එකෙන් තෝරාගත් කොටස වෙනස් කරන්න. ලොකු repo එකක මුලින්ම සියලු ගොනු කියවන්න එපා; entry point එක හොයාගෙන අදාළ imports ටික බලන්න. Edit එක අසාර්ථක වුණොත් නැවත Read කරලා ඉලක්කගත Write එකක් කරන්න.',
      body: [
        'Claude Code\'s built-in tools: Grep = search for a pattern inside file contents (the callers of a function, an error message). Glob = find files by name/path pattern (**/*.test.tsx). Read = read a whole file. Write = write a whole file. Edit = a targeted change that finds a unique piece of text. Bash = shell commands (running tests).',
        'Grep vs Glob: Grep searches inside the content. Glob searches by name/path. "Find the *.spec.ts files" = Glob. "Where is this function called?" = Grep.',
        'If Edit cannot find unique text (the same text appears in several places, or not at all), fall back: Read the file and Write the whole file back.',
        'Learn an unfamiliar codebase step by step: find entry points with Grep, then follow imports with Read. Don\'t read every file at once (it fills the context). When tracing through wrapper modules, first find the exported names, then Grep for each name.',
      ],
      analogy:
        'Finding your way in a new village: Grep = find every signboard that contains the word "river" (content). Glob = every board named "Main Road" (name). Read = read that board in full. Walking the whole village at once is exhausting; you go from junction to junction.',
      example:
        'Task: "trace the refund flow". Grep "process_refund" → the entry-point file. Read that file → you see its imports. Read those one by one. Where is the tests file? Glob "**/*refund*.test.*". To change a variable, use Edit; if Edit fails (the text appears in several places), use Read + Write.',
      keyPoints: [
        'Grep = content; Glob = file name/path pattern.',
        'Read/Write = the whole file; Edit = targeted, by unique text.',
        'Edit fails = fall back to Read + Write.',
        'Explore step by step: Grep entry points → Read imports. Don\'t read everything at once.',
      ],
      terms: [
        { en: 'Wrong answer: Grep to find *.spec.ts files', si: 'Those are file names. Use Glob.' },
        { en: 'Wrong answer: start by reading every file', si: 'It fills the context. Explore incrementally.' },
        { en: 'Wrong answer: give up when Edit fails / use sed or Bash', si: 'The recommended fallback is Read + Write.' },
        { en: 'Bash', si: 'Shell commands (running tests). For searching content, Grep is the better fit.' },
      ],
    },
    {
      id: 'scenario-customer-support-agent',
      plain: "Start with supported intents, identity requirements, knowledge sources, allowed actions, SLA, escalation, and success metrics. Keep account data isolated by customer.",
      internGuide: ["Start with supported intents, identity requirements, knowledge sources, allowed actions, SLA, escalation, and success metrics. Keep account data isolated by customer.","Use retrieval for policy answers and narrow tools for account lookup, ticket creation, or changes. Separate read from write and require confirmation/approval for sensitive actions.","Represent case state explicitly, make write calls idempotent, distinguish empty data from access failure, cite evidence, and hand off with a useful summary.","Evaluate task resolution, policy correctness, tool arguments, containment, re-contact, latency, cost, injection resistance, and human override before expanding autonomy."],
      title: 'Scenario: Customer Support Resolution Agent',
      si: 'Support agent එකට get_customer, lookup_order, process_refund සහ escalate_to_human tools තියෙනවා කියලා හිතන්න. Customer ID එක තහවුරු නොකර refund දෙන්න බැරි gate එක code එකෙන් දාන්න. Order ගැන ප්‍රශ්නයකට වැරදි tool එක යනවා නම් descriptions පැහැදිලි කරන්න. Customer මනුස්සයෙක් ඉල්ලුවොත් හෝ match කිහිපයක් තිබුණොත් ඒ තොරතුරු ඉල්ලා human කෙනෙකුට යොමු කරන්න.',
      body: [
        'Setup: a support agent built with the Agent SDK. MCP tools: get_customer, lookup_order, process_refund, escalate_to_human. The target is 80%+ first-contact resolution. Domains 1, 2, 5. Underline a target like "80% FCR" in the question and check that your answer fits it.',
        'Pattern 1 (tool order problem): "12% of the time it skips get_customer and makes wrong refunds". Answer: a programmatic prerequisite that blocks lookup_order/process_refund until a verified customer ID exists. Rule 3 (a mandatory rule = code). Prompts and few-shot are probabilistic; a routing classifier does not address the problem.',
        'Pattern 2 (wrong tool choice): "It calls get_customer for order questions; the descriptions are minimal". Answer: expand the tool descriptions (inputs, examples, boundaries). Rule 2 (simple first step) and Rule 1 (root cause = the descriptions).',
        'Pattern 3 (escalation, Domain 5): simple cases get escalated, complex ones the agent handles itself. Answer: explicit escalation criteria + few-shot (Rule 4). Self-reported confidence and sentiment are not reliable. If the customer asks for a human, escalate immediately. If several customers match, ask for an extra identifier. (The $500 refund hook is in Task 1.5.)',
      ],
      analogy:
        'A bank branch counter: the system won\'t open the account until the customer shows their ID (gate = code). Just telling staff "be careful about security" is not enough.',
      example:
        'Question: "12% of the time the agent refunds without verifying identity. Best first step?" Options: (A) strengthen the system prompt, (B) few-shot examples, (C) an intent routing classifier, (D) a programmatic gate that blocks process_refund/lookup_order without a verified ID. Answer D. A and B are probabilistic; C does not solve the problem.',
      keyPoints: [
        'Identity/money rules = hook/gate (Rule 3).',
        'Wrong tool = fix the descriptions (Rules 2 + 1).',
        'Escalation = explicit criteria + few-shot, not sentiment/confidence (Rule 4).',
        'If the customer asks for a human, escalate quickly; if the policy is silent, escalate; if several records match, ask for an identifier.',
      ],
      terms: [
        { en: 'Rule 3 trap', si: 'A "stronger prompt" is the exam\'s favourite distractor.' },
        { en: 'Rule 2 trap', si: 'A routing layer / classifier / merging tools is more work than a "first step".' },
        { en: 'Rule 4 trap', si: 'Sentiment analysis, self-reported 1–10 confidence.' },
      ],
    },
    {
      id: 'scenario-multi-agent-research',
      plain: "A coordinator should decompose a question into non-overlapping evidence tasks, assign source constraints, and define the final synthesis schema.",
      internGuide: ["A coordinator should decompose a question into non-overlapping evidence tasks, assign source constraints, and define the final synthesis schema.","Researchers return claims with source, date, quote/paraphrase boundaries, and uncertainty. A verifier checks primary evidence and conflicts rather than merely rewriting.","Parallelize independent branches, but cap agents and searches. Deduplicate sources, distinguish publication date from event date, and never treat consensus among copied sources as independent confirmation.","The final report maps claims to evidence, states inference, includes disagreements/limitations, and passes citation checks. Evaluate factual precision and coverage, not prose fluency alone."],
      title: 'Scenario: Multi-Agent Research System',
      si: 'Research report එකේ මාතෘකා හතරෙන් එකක් විතරක් තිබුණොත්, subagents හොඳට වැඩ කළත් coordinator ගේ සැලැස්ම පටු වෙන්න පුළුවන්. එක subagent එක timeout වුණා කියලා මුළු report එක නවත්වන්න එපා; ලැබුණු කරුණු සහ අඩුපාඩු සටහන් කරන්න. සරල කරුණු පරීක්ෂාවට synthesis agent ට සීමිත tool එකක් දෙන්න. Subagent එකට අවශ්‍ය background එක prompt එකේ දාන්න.',
      body: [
        'Setup: the coordinator splits work between search, document-analysis and synthesis subagents; the output is a cited report. Domains 1, 2, 5.',
        'Pattern 1 (incomplete report): the "creative industries" report covers only visual arts, and the subagents worked correctly. Answer: the coordinator\'s decomposition is too narrow. Rule 1 (root cause). Wrong: blaming the subagents.',
        'Pattern 2 (subagent timeout): Answer: structured error context (failure type, attempted query, partial results, alternatives). Rule 5. Wrong: a generic status, an empty success, stopping the whole workflow.',
        'Pattern 3 (synthesis verification round trips): give the synthesis agent a scoped verify_fact tool (the simple 85%), and route the complex 15% through the coordinator. Rule 6 (least privilege) without over-widening access. Wrong: giving it every tool, batching, caching.',
        'Pattern 4: a subagent lacks information → you put it in its prompt yourself (it does not inherit context). Subagents are slow → several Task/Agent calls in one response (parallel).',
      ],
      analogy:
        'A newsroom editor (coordinator) hands out assignments to reporters. If the editor assigns only the "culture" section, the paper is missing sections even though every writer did their job well. The fault is in how the editor divided the work.',
      example:
        'Question: "The report covers only 1 of 4 topics. The subagent logs are fine." Answer: widen the coordinator\'s decomposition. Wrong: "make the search subagent\'s prompt longer", "change the synthesis agent" (parts that are not the root cause).',
      keyPoints: [
        'If the logs show the root cause is the coordinator, ignore answers that change other parts (Rule 1).',
        'Pass errors on in a structured form (Rule 5).',
        'Give synthesis a scoped verify_fact (Rule 6).',
        'Parallel = several tool calls in the same response.',
      ],
      terms: [
        { en: 'Rule 1 trap', si: 'Answers that change parts that are not the root cause.' },
        { en: 'Rule 5 trap', si: 'Suppressing the error / returning an empty success.' },
        { en: 'Rule 6 trap', si: 'Giving it every tool, or no tool at all and routing everything through the coordinator.' },
      ],
    },
    {
      id: 'scenario-developer-productivity',
      plain: "Define the coding agent’s boundary: repository paths, commands, network, secrets, branch/write permissions, and whether it may commit or open changes.",
      internGuide: ["Define the coding agent’s boundary: repository paths, commands, network, secrets, branch/write permissions, and whether it may commit or open changes.","Require it to inspect instructions and current tests first, make focused changes, preserve unrelated work, and explain the evidence for the diagnosis.","Run formatting, static checks, targeted tests, and an appropriate broader suite. Review the diff for generated junk, dependency changes, security issues, and hidden behavior.","Use approval for destructive commands, deployments, credential access, or external messages. Track acceptance, regressions, time saved, and incidents rather than lines generated."],
      title: 'Scenario: Developer Productivity with Claude',
      si: 'නොදන්නා codebase එකක test files හොයද්දී Glob යොදාගන්න; function එකක් භාවිතා කරන තැන් හොයද්දී Grep යොදාගන්න. Files 14ක් review කරනවා නම් එක විශාල prompt එකකට දාන්නේ නැතුව file එකින් එක බලලා අන්තිමේ එකට සසඳන්න. Tool එකක් හරියට වැඩ නොකළොත් එහි output සහ error එක පරීක්ෂා කරලා ඉදිරියට යන්න. ඔයාට අවශ්‍ය tool එකට විතරක් agent එකට අවසර දෙන්න.',
      body: [
        'Setup: an agent for understanding unfamiliar codebases. Built-in tools (Read, Write, Bash, Grep, Glob) plus MCP. Domains 2, 3, 1.',
        'Pattern 1 (finding files): "find all test files" → Glob. "where is this function called" → Grep. The exam offers answers with Grep and Glob swapped. Rule: name/path = Glob, content = Grep.',
        'Pattern 2 (Edit fails): no unique text → Read + Write. Pattern 3 (large codebase): explore step by step (Grep entry points → Read imports); don\'t read everything at once. If a long session starts talking about "typical patterns", use scratchpad files/subagents (Domain 5, Task 5.4).',
        'Pattern 4 (the MCP tool is ignored): the agent uses Grep because the MCP tool\'s description is weak. Answer: improve the MCP tool description (Rule 2). Pattern 5: a server for the whole team → .mcp.json; just for you → ~/.claude.json; a token → ${ENV}.',
      ],
      analogy:
        'You go to a new house looking for scissors: Glob = find the room by its name, "kitchen". Grep = look inside the rooms for anything labelled "scissors". You don\'t search every room at once.',
      example:
        'Question: "Find all *.test.tsx files in the repo. Which tool?" Answer: Glob "**/*.test.tsx". Grep (content search) and Bash find are not wrong, but the built-in tool made for this is Glob. "Where does the auth module start?" Grep for the entry point → Read its imports.',
      keyPoints: [
        'Glob = name/path; Grep = content.',
        'Edit fails → Read + Write.',
        'Explore incrementally; don\'t read everything at once.',
        'The MCP tool isn\'t used → fix its description.',
        'Team = .mcp.json; personal = ~/.claude.json; secrets = ${ENV}.',
      ],
      terms: [
        { en: 'Grep/Glob swap trap', si: 'The exam swaps them inside the same question. First check whether it asks about names or content.' },
        { en: 'Read-everything trap', si: '"Read all the files" is a wrong answer that fills the context.' },
      ],
    },
    {
      id: 'six-answer-rules-fake-features',
      plain: "Anchor answers to the named product and current official documentation. Similar concepts across Messages API, Agent SDK, Managed Agents, Claude Code, and MCP may use different fields.",
      internGuide: ["Anchor answers to the named product and current official documentation. Similar concepts across Messages API, Agent SDK, Managed Agents, Claude Code, and MCP may use different fields.","Prefer the option that preserves error semantics, least privilege, explicit state, human approval, and verifiable evidence over one relying on prompt obedience.","Reject invented universal fields or hooks. `isRetryable`, configuration scopes, session behavior, and tool names may be application- or version-specific even when plausible.","For exam scenarios, identify actor, authority, state, side effect, failure type, and recovery. If two answers sound reasonable, select the one enforcing the requirement in trusted code."],
      title: 'Six Answer-Selection Rules and Warnings About Unsupported Features',
      si: 'Exam ප්‍රශ්නයක මුලින්ම ඇහුවේ මොකක්ද කියලා හොඳට බලන්න. මුදල් හෝ identity නීතියක් නම් code එකෙන් enforce කරන්න; tool තේරීම වැරදි නම් description එක හදන්න. Subagent එකට context නැත්නම් prompt එකට දාන්න, timeout එකක් නම් error විස්තර කරන්න. Docs වල නැති feature එකක් හිතලා උත්තරයට දාන්න එපා.',
      body: [
        'CCAR-F questions ask, inside a scenario, for the "most effective" option, the "first step" or the "root cause". Six rules come up again and again:',
        '1. Fix the root cause. If the problem is in another agent or tool, changing the other parts is wrong. 2. The simplest, proportionate first step. "Train a classifier" or "build a routing layer" is usually wrong. 3. Mandatory rules = code (hooks, gates). 4. Explicit criteria + few-shot (not "be careful" or "only high confidence"). 5. Don\'t lose information: pass on errors, partial results, sources, dates and conflicting values in a structured form. 6. Least privilege.',
        'Answers to throw out: a bigger model or context window; "be careful"; uncalibrated self-reported confidence or sentiment; anything that hides errors or stops the whole workflow on one error; anything that puts the burden on developers.',
        'Features that don\'t exist (distractors): a CLAUDE_HEADLESS environment variable, a --batch flag, a commands array in .claude/config.json. When you see something like that, treating it as wrong is a good default; if you are unsure, practise by actually using Claude Code and the API.',
        'Where these appear in the domains: Task 1.1 (stop_reason), 1.4/1.5 (hook = Rule 3), 2.1 (descriptions = Rule 2), 2.2 (structured errors = Rule 5), 2.3 (least privilege = Rule 6), 1.2 (coordinator = Rule 1).',
      ],
      analogy:
        'Like an A/L MCQ paper: answers like "all of the above" are suspicious. The right answer is usually the simplest one that speaks directly to the problem.',
      example:
        'Question: "The CI job hangs waiting for input." Options: CLAUDE_HEADLESS=true, a --batch flag, claude -p, redirecting stdin from /dev/null. Remove the two features that don\'t exist (CLAUDE_HEADLESS, --batch). Correct: claude -p (non-interactive). (Domain 3 details are in the next guide.)',
      keyPoints: [
        '6 rules: root cause, simple first step, code for mandatory rules, explicit criteria, no info loss, least privilege.',
        'Over-engineering (classifier, routing layer), a bigger model, "be careful" = throw out.',
        'CLAUDE_HEADLESS, --batch, a commands array in .claude/config.json = features that don\'t exist.',
        '2 minutes per question: underline the scenario goal and mark the keywords (first step, root cause).',
      ],
      terms: [
        { en: 'Rule 1: Root cause', si: 'If the logs show the coordinator is at fault, don\'t change the subagents.' },
        { en: 'Rule 2: Proportionate first step', si: 'The smallest change. Descriptions → rename → split.' },
        { en: 'Rule 3: Code for mandatory rules', si: 'Hook/gate. Money, identity, compliance.' },
        { en: 'Rule 4: Explicit criteria + few-shot', si: 'Not vague instructions.' },
        { en: 'Rule 5: Preserve information', si: 'Structured errors, sources, partial results.' },
        { en: 'Rule 6: Least privilege', si: 'An agent gets only the tools it needs.' },
      ],
    },
    {
      id: 'aws-architect-mapping',
      plain: "Map concepts by responsibility: API Gateway/ALB for ingress, Cognito/IAM for identity, Lambda/ECS/EKS for orchestration, Step Functions for explicit workflows, and SQS/EventBridge for asynchronous work.",
      internGuide: ["Map concepts by responsibility: API Gateway/ALB for ingress, Cognito/IAM for identity, Lambda/ECS/EKS for orchestration, Step Functions for explicit workflows, and SQS/EventBridge for asynchronous work.","Use Bedrock or an external Claude API for models as required; MCP servers and tools can run behind private services. Secrets Manager and KMS protect credentials/data, but applications still enforce tenant permissions.","Store durable state in DynamoDB/Aurora/S3 as appropriate, make side effects idempotent, and trace model/tool/workflow calls with CloudWatch/OpenTelemetry while redacting sensitive content.","Choose managed services from workload and governance needs, not name matching. Design private networking, egress controls, retries/DLQs, approval, budgets, multi-AZ recovery, and teardown from the start."],
      title: 'An AWS Architect’s View: Mapping These Ideas to an AWS Design',
      si: 'Agent loop එක ඔයාගේ application code එකේ ධාවනය වෙනවා; Lambda, ECS/Fargate හෝ EKS එකක host කරන්න පුළුවන්. Hook එක tool එකට කලින් හෝ පස්සේ පරීක්ෂා කරන code එකක්. MCP server එක tools ලබාදෙන service boundary එකක්. Secrets ගොනුවට දාන්නේ නැතුව environment හෝ secret store එකෙන් ලබාගන්න.',
      body: [
        'Since you are an AWS tech lead, let\'s map these ideas onto your architecture. What follows is a mapping to guide your thinking; the exam has no AWS specifics (they are not part of CCAR-F), but it helps your designs. Verify exact service features in the current AWS docs.',
        'The agent loop (the stop_reason loop) is your code. You can run it in Lambda, ECS/Fargate or an EKS service. The model call goes to the Claude API or to Claude models through Bedrock (the Bedrock Converse API also supports tool use, but verify the exact field names in the current docs). What matters is that the loop lives in your service: your code checks stop_reason.',
        'Hooks (PreToolUse/PostToolUse) = an in-process policy layer in your service: refund limits, identity gates. It is like an API Gateway authorizer, but right next to the agent\'s tool call. Use business-rule hooks rather than IAM/policy for every problem. Least privilege (Rule 6) works just like IAM least privilege: 4–5 tools per agent, each tool with scoped credentials.',
        'MCP servers = the service boundary that exposes your tools. Don\'t write secrets into .mcp.json; use ${ENV} (just as production injects them from Secrets Manager/Parameter Store). Structured errors (isError + isRetryable) = the API error design you already know (retryable 5xx vs 4xx). Sessions = the idea of saving the conversation/summary in a state store (such as DynamoDB) (see deployment-state-durability in the NCP-AAI guide).',
        'Observability: sending all traffic through the coordinator makes tracing in one place easy, as with CloudWatch/X-Ray. See agent observability in the NCP-AAI guide. Where you host (Bedrock, the API, self-hosted) is outside CCAR-F scope, but it matters to you as an architect.',
      ],
      analogy:
        'You already put API Gateway + IAM + retries in front of microservices. An agent is the same kind of service: the loop = orchestrator, hooks = policy/authorizer, MCP = service interfaces, structured errors = the error contract.',
      example:
        'Support agent: the coordinator loop runs in an ECS service. The process_refund MCP server is an internal service; the PreToolUse hook ($500 limit) lives inside your service. Tool credentials follow least privilege. Timeouts come back as structured transient errors. The session summary sits in DynamoDB (a design idea, not an exam topic).',
      keyPoints: [
        'The loop + hooks live in your service code; only Claude\'s model call goes through the API/Bedrock.',
        'Hooks = policy layer; IAM-style least privilege = tools 4–5.',
        'Structured errors = the retryable/non-retryable API contract you already know.',
        'AWS service specifics are not in exam scope; verify them in the docs.',
      ],
      terms: [
        { en: 'Where does the loop run?', si: 'On your compute (Lambda/ECS/EKS). Claude doesn\'t run the tool; it only requests it.' },
        { en: 'Where do hooks sit?', si: 'Inside your agent process, before/after the tool call.' },
        { en: 'Where do MCP servers sit?', si: 'The service boundary that exposes your tools; secrets come from env/a secret store.' },
      ],
    },
  ],
  quiz: [
    {
      q: 'What is the correct way to stop an agent loop?',
      options: [
        'Stop when Claude’s text contains the word "done".',
        'Stop when stop_reason is "end_turn"; for "tool_use", run the tool, send its result, and continue.',
        'Stop after exactly five iterations.',
      ],
      answer: 1,
      why: 'stop_reason is the structured completion signal. Text parsing and an iteration cap (which is only a backup) are not the normal stop condition.',
    },
    {
      q: 'A research report covers only one of four topics (visual arts), although the subagents worked correctly. What is the root cause?',
      options: [
        'The subagents have weak prompts.',
        'The coordinator decomposed the task too narrowly.',
        'The synthesis agent does not have web search.',
      ],
      answer: 1,
      why: 'Rule 1: address the root cause. The subagents handled their assigned scope; the coordinator defined that scope too narrowly.',
    },
    {
      q: 'How should you run three subagents in parallel?',
      options: [
        'Emit three Task/Agent tool calls in the same coordinator response.',
        'Spawn them one at a time across three turns.',
        'Let them communicate directly because they automatically receive the coordinator’s conversation.',
      ],
      answer: 0,
      why: 'Multiple tool calls in one response can run in parallel. Subagents do not inherit the parent conversation, so include needed context in each prompt.',
    },
    {
      q: 'An agent skips get_customer and issues an incorrect refund in 12% of cases. What is the best first step?',
      options: [
        'Strengthen the system prompt.',
        'Add few-shot examples.',
        'Add a programmatic prerequisite that blocks lookup_order and process_refund until a customer ID is verified.',
      ],
      answer: 2,
      why: 'Rule 3: enforce financial and identity requirements in code. Prompts and examples remain probabilistic and can fail.',
    },
    {
      q: 'Which mechanism should send refunds over $500 for human review?',
      options: [
        'Block the refund with a PostToolUse hook.',
        'Use a PreToolUse hook to deny amounts over 500 and give Claude a reason to call escalate_to_human.',
        'Write "Do not refund over 500" in the system prompt.',
      ],
      answer: 1,
      why: 'PreToolUse can block a call before it runs. PostToolUse runs afterward, and a prompt-based rule can still be missed.',
    },
    {
      q: 'How should the agent distinguish a tool timeout from "no order found"?',
      options: [
        'Return an empty list ([]) for both.',
        'For a timeout, return isError: true with a transient, retryable error; for no order, return a normal result such as {"found": false}.',
        'Return "Operation failed" for both.',
      ],
      answer: 1,
      why: 'An access failure is not an empty result. Reporting a timeout as an empty success can lead the agent to a false conclusion (Rule 5).',
    },
    {
      q: 'Tool selection is incorrect and descriptions are minimal ("Retrieves order details"). What is the best first step?',
      options: [
        'Train an intent-routing classifier.',
        'Improve descriptions with inputs, examples, and boundaries.',
        'Combine the tools into one tool.',
      ],
      answer: 1,
      why: 'The root cause is insufficient descriptions. Improve the description first, then consider renaming or splitting; a classifier or merge is a larger change.',
    },
    {
      q: 'The synthesis agent makes many coordinator round trips for simple fact checks (about 85% of cases). What is the best solution?',
      options: [
        'Give the synthesis agent every web-search tool.',
        'Give it a scoped verify_fact tool and route the more complex 15% through the coordinator.',
        'Batch the requests.',
      ],
      answer: 1,
      why: 'A scoped cross-role tool follows least privilege (Rule 6). All tools allow out-of-role use, while batching does not remove dependencies.',
    },
    {
      q: 'The document type is unknown and several schemas are available. Claude must call an extraction tool rather than return text. Which tool_choice should you use?',
      options: [
        '{"type": "auto"}',
        '{"type": "any"}',
        '{"type": "tool", "name": "extract_metadata"}',
      ],
      answer: 1,
      why: 'any requires a tool call but lets Claude choose which tool. auto can return text. Forcing one named tool could impose the wrong schema when the type is unknown.',
    },
    {
      q: 'The whole team needs a GitHub MCP server, but its token must not be committed. What is the correct setup?',
      options: [
        'Put the server and token directly in ~/.claude.json.',
        'Put the server in the repository’s .mcp.json and use environment expansion such as "GITHUB_TOKEN": "${GITHUB_TOKEN}".',
        'Write the token directly in .mcp.json and commit it.',
      ],
      answer: 1,
      why: 'The team can share project-scoped .mcp.json through Git; ${ENV} expansion keeps the secret out of the file. ~/.claude.json is user-scoped.',
    },
  ],
}
