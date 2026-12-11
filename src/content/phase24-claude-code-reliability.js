export default {
  id: 'claude-code-reliability',
  number: 24,
  section: 'claude',
  title: 'Claude Architect: Claude Code, Prompts & Reliability (Domains 3–5)',
  titleSi: 'Claude Code, Prompts, and Reliability (Domains 3–5)',
  summary: 'This phase covers the three CCAR-F domains that make up 55% of the exam: Domain 3 (20%), Domain 4 (20%), and Domain 5 (15%). Learn how to configure Claude Code with CLAUDE.md, rules, skills, plan mode, and CI/CD; make prompts and structured output more reliable with explicit criteria, few-shot examples, tool-use schemas, validation and retries, and the Message Batches API; and preserve context, report errors, and escalate to people at the right time. Topics also explain tempting exam distractors and why they are wrong.',
  duration: '4–5 weeks (the final topic includes a 12-week plan for full CCAR-F preparation)',
  topics: [
    // 1
    {
      id: 'claude-md-hierarchy',
      plain: "CLAUDE.md files provide project instructions that Claude Code loads according to location and hierarchy. Put stable, repository-relevant guidance near the code it governs.",
      internGuide: ["CLAUDE.md files provide project instructions that Claude Code loads according to location and hierarchy. Put stable, repository-relevant guidance near the code it governs.","Keep instructions short and testable: build/test commands, architecture constraints, naming rules, generated files, and safety boundaries. Do not store credentials or frequently changing status.","Imports, `.claude/rules/`, and memory commands are Claude Code features whose syntax and precedence can evolve. Verify the installed-version docs and inspect loaded context when behavior surprises you.","Review instruction files like code: avoid contradictions, assign one source of truth, test from repository and subdirectories, and remove stale rules that waste context."],
      examRefs: ['CCAR-011', 'CCAR-029'],
      title: 'CLAUDE.md Hierarchy, @import, .claude/rules/ and /memory (Task 3.1)',
      body: [
        'CLAUDE.md is a file of working instructions Claude Code reads, such as coding standards, test commands, and a rule not to commit secrets. Instructions can be at three levels: user (~/.claude/CLAUDE.md, private and not shared through Git), project (CLAUDE.md or .claude/CLAUDE.md in the repository, shareable through Git), and directory (a CLAUDE.md in a subfolder, relevant when working with that folder’s files).',
        'These instruction files add to one another rather than overriding one another. Split a large CLAUDE.md with @import (for example, @docs/api-standards.md) or organize topic-specific files such as testing.md, api-conventions.md, and deployment.md in .claude/rules/. Use /memory to inspect what is loaded.',
        'A common exam scenario is that a new teammate does not follow team conventions because the instructions exist only in someone’s ~/.claude/CLAUDE.md. Move shared instructions to the project-level CLAUDE.md and commit them to Git.',
        'Tempting wrong answers include keeping every team rule in a user-level file or putting everything into one 900-line CLAUDE.md. User-level instructions are private and are not shared through Git; a 900-line file is difficult to maintain. Prefer project-level standards plus topic files in .claude/rules/.',
      ],
      analogy: 'Think of user-level rules as home rules, project-level rules as school rules, and directory rules as laboratory rules that apply only in the lab. A new student needs the school rulebook, not your personal home rules.',
      example: 'Nimali’s ~/.claude/CLAUDE.md says to use pytest and type hints. Kasun joins on Monday, but his Claude Code writes unittest tests because those rules exist only on Nimali’s machine. Move the shared rules into the repository CLAUDE.md and commit them so Kasun receives them when he pulls. If that file grows to 900 lines, split it into testing.md, api-conventions.md, and deployment.md under .claude/rules/.',
      code: {
        lang: 'markdown',
        src: `# Project standards (repo root: CLAUDE.md, committed to Git)
- Python 3.12, type hints everywhere, pytest for tests.
- Never commit secrets; read them from environment variables.

# Split larger documents into separate files (@import)
@docs/api-conventions.md
@docs/testing-standards.md

# Personal only (not in Git): ./CLAUDE.local.md or ~/.claude/CLAUDE.md
# Inspect loaded instructions: /memory`,
      },
      keyPoints: [
        'Three levels: user (~/.claude/CLAUDE.md, private), project (repository root, shared with the team through Git), and directory (applies while working in a subfolder).',
        'Files add instructions rather than overriding one another; use @import and .claude/rules/ to organize them.',
        '/memory shows what is loaded. If a teammate lacks instructions, check whether they exist only at user level.',
        'Put team standards at project scope and personal preferences at user scope.',
      ],
      terms: [
        { en: '@import', si: 'Syntax that includes another file from CLAUDE.md, for example @docs/api-standards.md.' },
        { en: '/memory', si: 'Command that shows which memory files (CLAUDE.md and rules) are currently loaded; useful for diagnosing missing instructions.' },
        { en: 'CLAUDE.local.md', si: 'A Git-ignored file for settings that apply only to you in this project.' },
      ],
      si: 'ඔයාගේ ගෙදර නීති ඔයාට විතරයි, පාසලේ නීති හැමෝටමයි. Team එකම pytest භාවිතා කරන්න ඕනේ නම් ඒ නීතිය repo එකේ CLAUDE.md එකට දාන්න. දිග නීති පොත කොටස් තුනකට බෙදුවා වගේ .claude/rules/ වලට බෙදන්න පුළුවන්. /memory කියන්නේ Claude දැන් කියවපු නීති බලන ක්‍රමය.',
    },
    // 2
    {
      id: 'path-specific-rules',
      plain: "Path-specific rules attach instructions to matching files so frontend, infrastructure, tests, or generated code can follow different conventions without loading every rule everywhere.",
      internGuide: ["Path-specific rules attach instructions to matching files so frontend, infrastructure, tests, or generated code can follow different conventions without loading every rule everywhere.","A `paths` glob describes applicability; glob semantics and frontmatter syntax are product/version details. Test representative matching and non-matching paths, including nested directories.","Keep shared rules global and specialized rules local. Overlapping rules need compatible language because a file may match several patterns.","Add an example and validation command to each important rule. Avoid broad globs that accidentally govern vendor, build, or generated files."],
      examRefs: ['CCAR-030'],
      title: 'Path-Specific Rules with paths Globs (Task 3.3)',
      body: [
        'A rule file in .claude/rules/ can use paths: glob patterns in YAML frontmatter. The rule loads when Claude works with a matching file, keeping unrelated instructions out of context and saving tokens.',
        'This is useful when the same convention applies to files scattered across a codebase, such as Button.test.tsx and Card.test.tsx in many component folders. Rather than copying CLAUDE.md into every folder, one rule file can use paths: ["**/*.test.tsx"].',
        'For example, paths: ["terraform/**/*"] loads Terraform conventions when working with Terraform files. A directory-level CLAUDE.md, by contrast, is tied to that directory.',
        'Tempting wrong answers include relying on inference from the root CLAUDE.md, creating a manually invoked skill, or adding a CLAUDE.md to every subdirectory. Use .claude/rules/ with a paths glob.',
      ],
      analogy: 'If CCTV rules apply only to one shop in Colombo Fort, post them at that shop rather than handing a separate rulebook to every shop. A glob rule says to load instructions only when a matching kind of file is in scope.',
      example: 'Suppose a repository has 60 React component folders, each with *.test.tsx files, and 40 lines of shared test conventions. Instead of copying a CLAUDE.md into all 60 folders, create .claude/rules/testing.md with paths: ["**/*.test.tsx"]. Those rules stay out of context while editing component code and load for a test file.',
      code: {
        lang: 'markdown',
        src: `---
# .claude/rules/testing.md
paths:
  - "**/*.test.tsx"      # Load only when editing these files
  - "**/test_*.py"
---
Check one behavior per test.
Use fixtures in tests/fixtures/. Do not use sleep.`,
      },
      keyPoints: [
        'A paths glob loads a rule only when editing a matching file.',
        'Glob rules work well for files scattered across a codebase, such as test files or terraform/**.',
        'A subdirectory CLAUDE.md is tied to that folder; skills are manual; the root CLAUDE.md is always loaded.',
        'Scoped rules save tokens and keep unrelated instructions out of context.',
      ],
      terms: [
        { en: 'Glob pattern', si: 'A file-name pattern: ** matches any number of folders, while * matches a sequence of characters.' },
        { en: 'YAML frontmatter', si: 'The settings section between the opening --- lines at the top of a Markdown file.' },
      ],
      si: 'ඔයාගේ Colombo office එකේ test files හැම folder එකකම තිබුණත් එකම testing නීති තියෙන්න පුළුවන්. "**/*.test.tsx" වගේ glob එකක් ඒ files විතරක් තෝරනවා. ඒ නිසා test file එක edit කරනකොට විතරක් testing rules load වෙනවා. හැම folder එකටම වෙනම copy එකක් හදන්න ඕනේ නෑ.',
    },
    // 3
    {
      id: 'slash-commands-and-skills',
      plain: "A slash command is an invocation surface; a skill packages reusable instructions and optional supporting files. Use them for repeatable workflows, not as hidden policy enforcement.",
      internGuide: ["A slash command is an invocation surface; a skill packages reusable instructions and optional supporting files. Use them for repeatable workflows, not as hidden policy enforcement.","A SKILL.md should state when the skill applies, inputs, steps, safety constraints, expected output, and referenced assets/scripts. Keep instructions scoped and version-controlled.","Fields such as `context: fork`, `allowed-tools`, and `argument-hint` are Claude Code metadata whose availability and exact meaning can change. Verify current docs before relying on them.","Test invocation with normal, missing, and hostile arguments; enforce real permissions outside the prompt; and keep skill context small enough to be understandable and maintainable."],
      examRefs: ['CCAR-012', 'CCAR-031'],
      title: 'Slash Commands & Skills: SKILL.md, context: fork, allowed-tools, argument-hint (Task 3.2)',
      body: [
        'A slash command is a shortcut prompt that you run by typing something like /review. Shared commands live in .claude/commands/ and can be committed to Git; personal commands live in ~/.claude/commands/. A skill is more substantial: a team skill is in .claude/skills/<name>/SKILL.md and a personal skill in ~/.claude/skills/<name>/SKILL.md.',
        'Three useful SKILL.md frontmatter fields are context: fork, allowed-tools, and argument-hint. context: fork runs the skill in a separate sub-agent context so long output does not clutter the main conversation. allowed-tools limits which tools the skill can use (least privilege), including avoiding destructive actions. argument-hint requests a needed parameter if none was supplied.',
        'CLAUDE.md contains general standards that are always loaded; a skill is an on-demand task workflow. If you want to customize a team skill only for yourself, do not edit the shared copy. Create a personal variant with a different name under ~/.claude/skills/.',
        'Tempting wrong answers include editing a shared project skill (which affects teammates), putting a team command in ~/.claude/commands/, putting an on-demand workflow in always-loaded CLAUDE.md, or using a nonexistent commands array in .claude/config.json.',
      ],
      analogy: 'CLAUDE.md is the shop’s rule sign that everyone sees all the time. A skill is like a kottu recipe card used only when a kottu order arrives. With context: fork, the recipe is prepared in a side kitchen and only the result returns, keeping the main kitchen uncluttered.',
      example: 'When /map-codebase reads 300 files, context: fork lets a sub-agent do the work and return a 20-line summary instead of filling the main chat with all its output. allowed-tools: Read, Grep, Glob means the skill cannot delete files or run Bash. If you want a 50-line personal version of a team skill, create ~/.claude/skills/map-codebase-long/ rather than changing the shared one.',
      code: {
        lang: 'markdown',
        src: `---
# .claude/skills/map-codebase/SKILL.md
name: map-codebase
description: Map an unfamiliar folder and summarize its modules and entry points.
context: fork            # Run in a separate sub-agent context
allowed-tools: Read, Grep, Glob   # No destructive tools
argument-hint: <folder>  # Request this if no argument is supplied
---
Explore $ARGUMENTS. Return no more than 20 lines:
list modules, entry points, and key dependencies.`,
      },
      keyPoints: [
        'Team commands and skills live in .claude/commands/ and .claude/skills/<name>/SKILL.md (Git); personal ones live under ~/.claude/ (not Git).',
        'context: fork separates long output; allowed-tools limits tools; argument-hint requests a parameter.',
        'Skills are on-demand workflows; CLAUDE.md contains always-loaded standards.',
        'To customize a team skill only for yourself, create a personal variant with a different name.',
      ],
      terms: [
        { en: 'context: fork', si: 'Runs a skill in a separate sub-agent context and returns only a summary to the main chat.' },
        { en: 'allowed-tools', si: 'The list of tools a skill may use (least privilege).' },
        { en: 'argument-hint', si: 'A hint that requests a missing parameter when the skill is invoked.' },
        { en: 'Personal variant', si: 'Your own copy of a team skill under a different name in ~/.claude/skills/.' },
      ],
      si: 'කඩේ නීති පුවරුව හැම වෙලාවෙම පේනවා, කොත්තු recipe එක ඕඩරයක් ආවම විතරක් බලනවා. CLAUDE.md එකත් එහෙමයි: සාමාන්‍ය නීති නිතර load වෙනවා, skill එක අවශ්‍ය වැඩකට විතරයි. Files 300ක් සොයන skill එක වෙනම context එකක කරලා පේළි 20ක summary එකක් දෙන්න පුළුවන්. Team skill එක වෙනස් නොකර ඔයාට වෙනම personal variant එකක් තියාගන්න.',
    },
    // 4
    {
      id: 'plan-mode-vs-direct',
      plain: "Use direct execution for small, reversible, well-understood changes. Use plan mode when scope, architecture, dependencies, or risk must be inspected and agreed before edits.",
      internGuide: ["Use direct execution for small, reversible, well-understood changes. Use plan mode when scope, architecture, dependencies, or risk must be inspected and agreed before edits.","Exploration should gather evidence: repository instructions, relevant files, call paths, tests, and constraints. A plan lists intended changes and validation, not speculative implementation detail.","An Explore subagent or read-only investigation can reduce context pressure, but its findings still require verification and may miss cross-cutting behavior.","Switch from planning to implementation only when the requested outcome and boundaries are clear. Re-plan when evidence contradicts assumptions rather than forcing the original plan."],
      examRefs: ['CCAR-013'],
      title: 'Plan Mode vs Direct Execution and the Explore Subagent (Task 3.4)',
      body: [
        'Plan mode lets Claude investigate and design before changing code; direct execution makes changes immediately. Choose based on scope: multi-file architecture decisions with several options (such as converting a monolith to microservices or a migration across 45+ files) call for plan mode. A single-file bug with a stack trace or validation in one function is suited to direct execution.',
        'The two approaches can be combined: investigate and design in plan mode, then implement through direct execution.',
        'An Explore subagent handles longer discovery work, such as reading many files, in a separate context and returns only a summary to the main session. This helps preserve the main context window.',
        'A tempting wrong answer is to start with direct execution and switch to plan mode only if needed. If the requirement already shows high complexity, this can change dozens of files incorrectly and cause avoidable rework.',
      ],
      analogy: 'Sewing one button is like direct execution: take a needle and fix it. Adding an upper floor is like plan mode: an engineer designs the changes before walls are moved. An Explore subagent is like a surveyor who returns a report rather than asking you to walk the entire site.',
      example: 'Task A: split a monolith into five services across 120 files, with several possible boundaries. Use plan mode to map dependencies, propose two boundaries, get approval, and then implement. Task B: fix a ZeroDivisionError at payment.py:88 with a stack trace. One file and one location make direct execution appropriate; a separate plan would add unnecessary work.',
      keyPoints: [
        'Plan mode suits large, multi-file architecture decisions, such as migrations across 45+ files; direct execution suits small, clear scopes.',
        'Combine them: investigate and design first, then implement directly.',
        'An Explore subagent keeps discovery work separate and returns a summary.',
        'When complexity is already clear, do not start with direct execution and plan later.',
      ],
      terms: [
        { en: 'Plan mode', si: 'A mode for investigating and designing before changing code.' },
        { en: 'Explore subagent', si: 'A subagent that reads many files in a separate context and returns a summary.' },
      ],
      si: 'බොත්තමක් මහන්න නම් ඉක්මනින් ඉඳිකටුව ගන්න පුළුවන්; ගෙදර තට්ටුවක් එකතු කරන්න නම් මුලින් සැලසුමක් ඕනේ. Files 120ක් වෙනස් වෙන වැඩකට dependencies බලලා plan එකක් හදන්න. payment.py එකේ එක bug එකක් නම් කෙලින්ම fix කරන්න. Files ගොඩක් කියවීම Explore subagent එකකට දුන්නොත් ඔයාට summary එක විතරක් ලැබෙනවා.',
    },
    // 5
    {
      id: 'iterative-refinement',
      plain: "Give concrete input/output examples to expose ambiguity. Include normal, boundary, invalid, and counterexamples; explain which properties matter rather than inviting superficial copying.",
      internGuide: ["Give concrete input/output examples to expose ambiguity. Include normal, boundary, invalid, and counterexamples; explain which properties matter rather than inviting superficial copying.","Test-driven iteration defines observable behavior first, implements the smallest change, runs tests, then refactors while keeping behavior green. It is not a substitute for understanding requirements.","The interview pattern asks focused questions when a missing decision would materially change the solution. Do not interrogate users about choices that can be inferred safely from the repository.","After each iteration inspect the diff and failures, update assumptions, and stop when acceptance criteria pass—not when the response merely sounds complete."],
      examRefs: ['CCAR-032'],
      title: 'Iterative Refinement: I/O Examples, Test-Driven, Interview Pattern (Task 3.5)',
      body: [
        'If results remain inconsistent after a prose explanation, do not just write a longer description. Give two or three concrete input/output examples: “Here is the input and the output I expect.” Examples can be less ambiguous than prose.',
        'In test-driven iteration, write tests for the expected behavior first, let Claude write code, and give it failing test results as feedback. In an interview pattern, ask Claude to question you before designing in a domain you do not know well, such as cache invalidation or failure modes.',
        'Give related, interacting issues together in one message; address independent issues one at a time.',
        'Tempting wrong answers include adding more lengthy prose or setting temperature to 0. Neither addresses the root cause when the specification is unclear.',
      ],
      analogy: 'If you ask a child to buy “bread,” they may choose many kinds. Showing the white loaf you bought last week makes the request clearer. Examples show the intended result instead of only describing it.',
      example: 'Date inputs vary: “03/04/2026” (dd/mm), “April 3, 2026,” and “3rd of April 26.” Give three examples mapping each to “2026-04-03” rather than a ten-line prose description. Turn those examples into three tests and give Claude any failures; this can make output more consistent.',
      keyPoints: [
        'For inconsistent results, give two or three input/output examples instead of more prose.',
        'Test-driven iteration: write tests first and feed failures back.',
        'Interview pattern: ask Claude to question you in an unfamiliar domain.',
        'Give interacting issues together and independent issues one at a time.',
      ],
      terms: [
        { en: 'Interview pattern', si: 'Ask Claude to question you so that design concerns in an unfamiliar area become clear.' },
        { en: 'Test-driven iteration', si: 'Write tests first, then give Claude failing tests to guide improvements to the code.' },
      ],
      si: 'Date එක 03/04/2026 කියලා දුන්නම ඔයාට ඕන format එක පැහැදිලි වෙන්න උදාහරණ දාන්න. 03/04/2026 → 2026-04-03 කියන එක වාක්‍ය ගොඩකට වඩා පැහැදිලියි. මුලින් tests 3ක් ලියලා fail වෙන ඒවා Claudeට දෙන්නත් පුළුවන්. Design එක නොදන්නවා නම් Claudeට මුලින් ප්‍රශ්න අහන්න කියන්න.',
    },
    // 6
    {
      id: 'cicd-claude-p',
      plain: "Non-interactive `claude -p` can support automation, but CLI flags, output schemas, permissions, and authentication are version-specific. Pin and test the CLI used by CI.",
      internGuide: ["Non-interactive `claude -p` can support automation, but CLI flags, output schemas, permissions, and authentication are version-specific. Pin and test the CLI used by CI.","Provide a narrow task, explicit repository context, machine-readable output where supported, bounded tools/time/cost, and a nonzero exit/failure path. Never give CI an unrestricted production credential.","Treat generated findings as untrusted. Validate JSON/schema, preserve logs and diffs, and require deterministic linters/tests or human approval before merge/deploy.","Independent review should use the original requirements and changed artifacts, not only the first agent’s explanation. Measure false positives, missed defects, runtime, and cost."],
      examRefs: ['CCAR-014', 'CCAR-033'],
      title: 'CI/CD Integration: claude -p, JSON Output, Independent Review (Task 3.6)',
      body: [
        'A CI/CD pipeline runs without someone waiting to answer prompts. Run Claude Code with -p (--print) for non-interactive operation; otherwise Claude may wait for input and the job can hang. Add --output-format json and --json-schema to make findings machine-readable for inline PR comments.',
        'Give Claude testing standards, fixtures, and review criteria through CLAUDE.md. Do not have the same session that wrote the code review it: it retains its reasoning and may not question its decisions. Use a separate, independent claude -p run.',
        'When a PR receives a new commit, provide prior-findings.json and ask for only new or still-unaddressed findings to avoid duplicate comments. For test generation, provide the existing tests so Claude does not suggest duplicates.',
        'Tempting wrong answers include a CLAUDE_HEADLESS=true environment variable, a --batch flag, or redirecting stdin to /dev/null. These are not the solution; use claude -p.',
      ],
      analogy: 'A CI job is a guard working alone at 2 a.m. If told to ask questions when needed, nobody is there to answer and the job waits. -p means “do the work without asking and return a report.” Independent review is like using a different auditor instead of asking the person who wrote the accounts to audit them.',
      example: 'PR #212 has six findings: a developer fixes four and leaves two unresolved. If the next review does not receive prior-findings.json, it may post all six comments again. With that file, it can report the two remaining findings and any new ones. For test generation, provide the 85 existing tests so 12 suggested tests are genuinely new.',
      code: {
        lang: 'yaml',
        src: `# .github/workflows/review.yml (one step)
- name: Claude review
  env:
    ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}   # the secret comes from repo secrets
  run: |
    claude -p "Review this PR diff. Report only bugs and security issues.
    Previous findings are in prior-findings.json; report only new or
    still-unaddressed issues." \\
      --output-format json \\
      --json-schema "$(cat .github/review-schema.json)" > findings.json
# -p = non-interactive (otherwise the job hangs). json + schema = machine-parseable.
# This is a separate run from the session that wrote the code (independent review).`,
      },
      keyPoints: [
        'Use claude -p (--print) in CI for non-interactive operation; otherwise a job may hang.',
        '--output-format json and --json-schema produce machine-readable findings for inline PR comments.',
        'Review in a separate independent session, not the session that wrote the code.',
        'For new commits, provide prior findings and request only new or unresolved issues; provide existing tests during test generation.',
        'CLAUDE_HEADLESS, --batch, and config.json commands are distractors, not available features.',
      ],
      terms: [
        { en: '-p / --print', si: 'Non-interactive mode: takes the prompt, prints the result and exits.' },
        { en: '--json-schema', si: 'The flag that forces the shape of the output from a schema file.' },
        { en: 'Independent review instance', si: 'A separate Claude run that does not have the generator\'s context.' },
      ],
      si: 'CI එකේ වැඩ කරන robot එකට prompt එකක් එනකම් ඉන්න බැහැ, ඒ නිසා claude -p දාන්න. PR review එක code ලියපු Claude session එකෙන් වෙනම කරවන්න. කලින් findings 6ක් තිබුණා නම් ඒවායේ ගොනුව යවලා අලුත් හෝ ඉතුරු 2ක් විතරක් කියන්න. Test 85ක් දැනටමත් තියෙනවා නම් ඒවාත් දෙන්න, නැවත එකම tests හදන්නේ නැති වෙන්න.',
    },
    // 7
    {
      id: 'explicit-criteria-few-shot',
      plain: "Write criteria as observable checks with severity, scope, examples, and exclusions. “Find bad code” is vague; “report SQL built from untrusted input without parameterization” is testable.",
      internGuide: ["Write criteria as observable checks with severity, scope, examples, and exclusions. “Find bad code” is vague; “report SQL built from untrusted input without parameterization” is testable.","False positives consume reviewer trust. Require file/line evidence, explain the violated criterion, and permit “uncertain” when context is insufficient.","Few-shot examples teach decision boundaries. Include positive, negative, and near-miss examples; avoid examples whose labels depend on hidden knowledge.","Evaluate on a held-out labeled set by category and repository. Tune criteria/examples against errors, then recheck old cases to prevent regressions."],
      examRefs: ['CCAR-015'],
      title: 'Explicit Criteria, False Positives and Few-Shot Prompting (Tasks 4.1, 4.2)',
      body: [
        'Vague phrases such as “be careful,” “be conservative,” or “only report high-confidence findings” do not define what the model should do. Give explicit criteria instead: flag a comment only when it contradicts the code’s actual behavior; report bugs and security issues while skipping minor style issues and local patterns. Give concrete code examples for severity levels.',
        'If one category produces many false positives, developers may lose trust in all findings, not just that category. Temporarily disable the category, improve the prompt, and then enable it again.',
        'If detailed instructions still produce inconsistent output, add two to four targeted few-shot examples for ambiguous cases, with a reason for each decision. Show the output format (location, issue, severity, suggested fix), both acceptable code and real problems, and varied document formats such as inline citations and bibliographies. This helps the model generalize judgments to new patterns. See the ICL and clear-instructions topics in the Prompting, LLM Behavior & Agents guide (NVIDIA track).',
        'Tempting wrong answers include adding “be careful” or “only high-confidence findings,” adding more prose rules, or training a classifier model when that would be over-engineering.',
      ],
      analogy: 'If an A/L examiner is told only to “give marks for a good answer,” two examiners may score differently. Clear criteria and three marked sample answers help them apply the same standard.',
      example: 'A code review bot reports 100 findings per week; developers dismiss 40 stale-comment findings (40% false positives) and begin ignoring all findings. Temporarily disable comment-accuracy checks, specify that a comment is flagged only when it contradicts code behavior, add one acceptable example and two real mismatches, then re-enable the category.',
      keyPoints: [
        '“Be careful” and “high-confidence only” are vague; specify categorical criteria.',
        'Too many false positives in one category can destroy trust. Disable it temporarily and improve the prompt.',
        'Use two to four reasoned few-shot examples for ambiguous cases, showing acceptable and problematic cases.',
        'When output stays inconsistent despite clear instructions, targeted few-shot examples can help.',
      ],
      terms: [
        { en: 'False positive', si: 'Flagging something as a problem when it isn\'t one.' },
        { en: 'Explicit criteria', si: 'Clear rules about exactly what to report and what to skip.' },
        { en: 'Severity levels', si: 'Levels of how serious a problem is; each level should come with a code example.' },
      ],
      si: '"Be careful" කියන එකට වඩා මොන bug report කරන්නද කියලා නීති පැහැදිලිව දාන්න. A/L answer එකකට ලකුණු දෙන විදිහට, හොඳ සහ නරක උදාහරණ 2ක් හෝ 3ක් පෙන්වන්න. Findings 100න් 40ක් වැරදි නම් ඒ category එක ටිකකට නවත්තලා prompt එක හදාගන්න. එහෙම කළාම developers ට හරි warnings විශ්වාස කරන්න ලේසියි.',
    },
    // 8
    {
      id: 'tool-use-json-schema',
      plain: "Use a JSON Schema to constrain tool inputs: object properties, required fields, types, enums, formats, and `additionalProperties` where supported. Application code still validates business rules and authorization.",
      internGuide: ["Use a JSON Schema to constrain tool inputs: object properties, required fields, types, enums, formats, and `additionalProperties` where supported. Application code still validates business rules and authorization.","Optional and nullable differ: optional may be absent; nullable may be present with null. In JSON Schema, nullable commonly uses a type union or `anyOf`, subject to the API’s supported subset.","Enums reduce ambiguity but values and casing need careful handling. Current Claude structured-output docs note a possible enum-casing exception, so compare safely and avoid case-only variants.","Strict tool use or structured outputs can improve schema conformance, but refusals, token limits, unsupported schema complexity, or model/tool-choice restrictions still need explicit handling."],
      examRefs: ['CCAR-016', 'CCAR-034', 'CCAR-035'],
      title: 'tool_use + JSON Schema: Nullable Fields, Enums, tool_choice (Task 4.3)',
      body: [
        'The most reliable way to require output that matches a schema is to define a tool with a JSON Schema input_schema and have Claude call it. This prevents JSON syntax errors, but not semantic errors such as a total that does not match line items or a value placed in the wrong field. Validate those separately.',
        'If a field that may be absent from a document is required, the model may fabricate a value. Make it nullable, such as "type": ["string", "null"]. For enums, include "unclear" for ambiguous cases and "other" plus a detail string when new categories may appear. Put date and number normalization rules in the prompt.',
        'The API defines `tool_choice` modes including `auto`, `none`, `any`, and a named `tool`. Support is model- and thinking-mode-specific: current Claude Opus 5.5, Sonnet 5.5, Fable 5.1, and Mythos 5.1 reject `any` and named forced-tool choices. Where forced choice is unsupported, use `auto` with strict tools for schema-valid calls, or `output_config.format` when the response itself must match a JSON schema. Always check the selected model’s compatibility table.',
        'Tempting wrong answers include making every field required (which can encourage fabricated values), assuming schema validity means factual correctness, or forcing a tool without checking model compatibility. Structured outputs constrain shape, not evidence or truth.',
      ],
      analogy: 'If an application form makes "NIC number" required and someone without an NIC fills it in, they write some made-up number. Say "leave it blank if you don\'t have one" (nullable) and you only get real values. If the dropdown has "Other (please describe)", the form doesn\'t break when a new kind of answer arrives.',
      example: 'An invoice has no due_date. With a schema that makes it required, the model invents "2026-12-31" (fabricated). With a nullable schema, due_date: null. If category allows only "goods"/"services", an "airline ticket fee" has no correct value; adding "other" + category_detail: "airfare" handles it. If there are 3 schemas (invoice, receipt, contract) and you don\'t know which document this is, the exam answer is tool_choice: any.',
      code: {
        lang: 'json',
        src: `{ "name": "extract_invoice",
  "input_schema": { "type": "object",
    "properties": {
      "invoice_number": {"type": "string"},
      "due_date": {"type": ["string", "null"]},   // null if missing (no fabrication)
      "category": {"type": "string",
                   "enum": ["goods", "services", "unclear", "other"]},
      "category_detail": {"type": ["string", "null"]},  // the description when "other"
      "stated_total": {"type": "number"},      // the total written on the document
      "calculated_total": {"type": "number"}   // the total we computed from line items
    },
    "required": ["invoice_number", "category", "stated_total", "calculated_total"]
  } }`,
      },
      keyPoints: [
        'Strict tool use or structured outputs reduce schema errors; you must still handle refusals, max-token truncation and documented exceptions, and semantic errors can still happen.',
        'Fields that may be missing = nullable (["string","null"]); make them required and the model fabricates values.',
        'Enum: add "unclear" + "other" with a detail string. Put date/number normalization rules in the prompt.',
        '`tool_choice` support depends on the selected model; current 5.5 models reject `any` and named forced-tool modes, so check compatibility and use strict tools or structured outputs as appropriate.',
      ],
      terms: [
        { en: 'Nullable field', si: 'A field that can be null when the value is missing; prevents fabrication.' },
        { en: 'tool_choice: any', si: 'On a model that supports it, the mode that requires a tool call but lets Claude choose which tool; some current models reject it.' },
        { en: 'Semantic error', si: 'Syntax is correct but the meaning is wrong (totals don\'t match, wrong field).' },
      ],
      si: 'Form එකේ due date එක නැත්නම් අහඹු දවසක් ලියනවා වෙනුවට null දෙන්න කියන්න. Schema එකේ enum එකට unclear සහ other දාන්න, අලුත් category එකක් ආවොත් විස්තරයත් ගන්න. Line items එකතුව Rs. 5,500 නම් stated total එකත් ඒකට ගැලපෙනවද වෙනම validate කරන්න. Schema එක හැඩය පාලනය කරනවා, අර්ථය හරිද කියලා පරීක්ෂා කරන්න ඕනේ.',
    },
    // 9
    {
      id: 'validation-retry-loop',
      plain: "Validate syntax/schema, types, cross-field rules, permissions, external state, and domain invariants before using model output. Return specific safe feedback for correctable failures.",
      internGuide: ["Validate syntax/schema, types, cross-field rules, permissions, external state, and domain invariants before using model output. Return specific safe feedback for correctable failures.","Retry only when a new attempt can succeed: transient service error, truncated output with a larger limit, or a clearly correctable field. Use bounded attempts and backoff.","Retry cannot fix missing authorization, impossible requirements, unsupported features, absent source evidence, or a deterministic schema contradiction. Escalate or change the workflow.","Track retry reason and success rate. Preserve the original input and validation evidence, prevent duplicate side effects, and stop loops that repeatedly make the same error."],
      examRefs: ['CCAR-017', 'CCAR-037'],
      title: 'Validation, Retry & Feedback Loops: When Retry Cannot Work (Task 4.4)',
      body: [
        'You validate an extraction (Pydantic, JSON Schema, business rules). If it fails, the follow-up request sends the original document, the failed extraction and the specific validation errors. The model then fixes its own mistake (self-correction). What matters is saying exactly what went wrong, not just "try again".',
        'Retry works for format mismatches and structural errors. It does not work when the information is not in the document at all (it is in some other document). However many times you retry, the model has nothing to find; the right answer is to return null and send it to human review. The loop needs a max-retries limit.',
        'Self-check fields: extract both calculated_total (the sum the model computes from line items) and stated_total (the total written on the document) and compare them; you can also add a conflict_detected boolean. If review findings have a detected_pattern field, it records which code construct triggered the finding; you can then analyse the patterns developers often dismiss and improve the prompt.',
        'Exam trap (wrong answers): retrying when the information is not in the document, "lower the temperature", and a bare "try again" with no validation errors.',
      ],
      analogy: 'A bank cheque with Rs. 25,000 in figures and "twenty-five thousand" in words is fine. If it says 25,000 in figures and "thirty thousand" in words, the teller sends it back saying "these two don\'t match". That specific feedback is what makes a retry work. But if the account number isn\'t written on the cheque, sending it back again won\'t help; you have to ask the customer.',
      example: 'The invoice line items: 1,200 + 3,450 + 850 = 5,500. The model extracted stated_total = 5,900 (the document says 5,500; the model misread a digit). Validation: |5,900 − 5,500| > 0.01, so it fails. The retry says "stated_total (5,900) does not match the sum of the line items (5,500); re-read the document and fix only that field". Attempt 2 is correct. But if the PO number is not in the document (it is in a separate email), 3 attempts change nothing: return null + human review.',
      code: {
        lang: 'python',
        src: `def extract(document, max_retries=2):
    messages = [{"role": "user", "content": document}]
    for _ in range(max_retries + 1):   # a retry limit; FORCED = forced tool_choice
        resp = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024,
            tools=[EXTRACT_TOOL], messages=messages, tool_choice=FORCED)
        block = next(b for b in resp.content if b.type == "tool_use")
        try:
            inv = Invoice(**block.input)         # Pydantic validation
            if abs(inv.stated_total - inv.calculated_total) > 0.01:
                raise ValueError("totals mismatch")
            return inv
        except (ValidationError, ValueError) as err:   # feed back the specific error
            messages += [{"role": "assistant", "content": resp.content},
                {"role": "user", "content": [{"type": "tool_result", "is_error": True, "tool_use_id": block.id, "content": f"Validation failed: {err}"}]}]
    return None   # still failing: human review`,
      },
      keyPoints: [
        'Today: the forced tool_choice in this code is the exam pattern; on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2 it returns HTTP 400, so use strict: true tools or output_config.format and keep the same validate-and-retry loop.',
        'Give the retry: the original document + the failed extraction + the specific validation errors.',
        'Retry works: format/structure errors. Retry doesn\'t work: when the information isn\'t in the document.',
        'calculated_total vs stated_total (+ conflict_detected) = semantic self-check.',
        'detected_pattern field = lets you analyse the patterns developers dismiss.',
      ],
      terms: [
        { en: 'Self-correction', si: 'The model sees the error and fixes its own output.' },
        { en: 'conflict_detected', si: 'A boolean that is true when extracted values contradict each other.' },
        { en: 'detected_pattern', si: 'A field that records which code construct produced the finding.' },
      ],
      si: 'Invoice එකේ 1,200 + 3,450 + 850 = 5,500 කියලා ගණන් බලන්න. Model එක 5,900 කිව්වොත් ඒ වැරැද්ද සහ නිශ්චිත error එක නැවත යවලා හදන්න කියන්න. Invoice එකේ PO number එකම නැත්නම් retries තුනක් කරලා වැඩක් නෑ; null දීලා කෙනෙකුට බලන්න යවන්න. Retry ගණනටත් සීමාවක් තියාගන්න.',
    },
    // 10
    {
      id: 'message-batches-api',
      plain: "The Message Batches API processes independent Messages requests asynchronously at a 50% token-cost discount relative to standard API pricing. It is for work that does not require an immediate response.",
      internGuide: ["The Message Batches API processes independent Messages requests asynchronously at a 50% token-cost discount relative to standard API pricing. It is for work that does not require an immediate response.","A batch can take up to 24 hours; most may finish sooner, but 24 hours is an expiration window, not a latency SLA for each request. Results can arrive out of order and are matched by custom ID.","As of current documentation, limits include up to 100,000 requests or 256 MB, results available for 29 days, and per-item succeeded/errored/canceled/expired outcomes. Recheck before designing.","Do not use batches for interactive paths. Poll or retrieve robustly, handle partial failures, protect stored input/output, calculate deadline capacity, and compare batch savings with operational delay."],
      examRefs: ['CCAR-018', 'CCAR-036'],
      title: 'Message Batches API: 50% Cost, 24h Window, SLA Math (Task 4.5)',
      body: [
        'The Message Batches API lets you submit many requests at once and collect the results later. Benefit: 50% cheaper than standard prices. Drawbacks: a batch can take up to 24 hours to process, and you cannot send a new request with a result in the middle of an interactive client-tool loop. Supported server-side features can change, so check the current compatibility list. Requests and responses are matched by `custom_id`; don\'t rely on output order.',
        'Good use cases: overnight reports, weekly audits, nightly test generation (work nobody is waiting for). Bad use case: a blocking pre-merge check (developers are waiting); use the synchronous API for those. Latency is acceptable + cost must come down = Batches.',
        'SLA math: if results must arrive within 30 hours and a batch can take 24 hours, the gap between submissions can be at most 6 hours, but to leave room for collection you submit every 4 hours (a document that just misses a submission window waits at most 4 + 24 = 28 hours ≤ 30). Every 12 hours would give 36 > 30, which is wrong.',
        'Failures: resubmit only the failed requests, by custom_id (for example after chunking large documents). Refine the prompt on a small sample before a large batch. Exam traps: using a batch for a pre-merge check, claiming batches have an SLA, a --batch flag (doesn\'t exist), or ordering problems (there are none, thanks to custom_id).',
      ],
      analogy: 'The Colombo → Kandy bus (synchronous, fast, more expensive) versus sending goods by lorry (batch, cheap, arrives when it arrives, can take 24 hours). The stock report that isn\'t needed tonight goes by lorry. The medicine needed right now goes by bus.',
      example: 'Nightly: extract 10,000 invoices. If the standard cost is $100, a batch costs $50. SLA: results within 30 hours of receipt. Submitting every 4 hours, the worst case is a document that just missed a window and waits 4 hours (4), then a 24-hour batch (24) = 28 ≤ 30. Submitting once a day: 24 + 24 = 48 > 30. If 37 requests in the batch fail, resubmit only those custom_ids (doc-1042 ...).',
      code: {
        lang: 'python',
        src: `batch = client.messages.batches.create(requests=[
    {"custom_id": f"doc-{doc.id}",                   # results are matched by this
     "params": {"model": "claude-sonnet-5-5", "max_tokens": 1024,
                "tools": [EXTRACT_TOOL],
                "tool_choice": {"type": "tool", "name": "extract_invoice"},
                "messages": [{"role": "user", "content": doc.text}]}}
    for doc in documents])

# poll until status == "ended" (up to 24 hours)
failed = []
for item in client.messages.batches.results(batch.id):
    if item.result.type == "succeeded":
        save(item.custom_id, item.result.message)
    else:
        failed.append(item.custom_id)                # resubmit only these`,
      },
      keyPoints: [
        'Today: forced tool_choice inside batch requests also returns 400 on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2; use strict tools or output_config.format in each request.',
        'Batches: 50% cheaper, a 24-hour expiration window, not for interactive client-tool round trips, and results must be matched by `custom_id`.',
        'Good: overnight/weekly/nightly. Bad: a blocking pre-merge check.',
        'SLA 30 hours + batch 24 hours → submit every 4 hours (4 + 24 = 28 ≤ 30).',
        'Resubmit only the failures, by custom_id; refine the prompt on a sample first.',
      ],
      terms: [
        { en: 'custom_id', si: 'The ID given to each request in a batch; used to match results and to resubmit failures.' },
        { en: 'Blocking check', si: 'A check a developer waits on until it finishes (pre-merge). Unsuitable for batches.' },
      ],
      si: 'Colombo ඉඳන් Kandy යන bus එක වගේ ඉක්මන් response එකක් ඕනේ නම් synchronous API භාවිතා කරන්න. රෑට invoices 10,000ක් බලන වැඩක් නම් Batch එකෙන් 50% අඩු වියදමකට කරන්න පුළුවන්, නමුත් පැය 24ක් යන්න පුළුවන්. පැය 30ක deadline එකට පැය 4න් 4ට submit කළොත් 4 + 24 = 28 පැය. custom_id එකෙන් response එක හරි request එකට ගලපන්න.',
    },
    // 11
    {
      id: 'independent-multi-pass-review',
      plain: "An independent reviewer receives requirements, code/artifact, and evaluation criteria without being anchored to the first reviewer’s conclusions. Independence reduces correlated confirmation bias.",
      internGuide: ["An independent reviewer receives requirements, code/artifact, and evaluation criteria without being anchored to the first reviewer’s conclusions. Independence reduces correlated confirmation bias.","Multi-pass review can separate correctness, security, tests, performance, and maintainability. Each pass needs a narrow rubric and evidence format.","More model calls do not guarantee truth; agents may share the same blind spots. Use static analysis, tests, primary documentation, and human expertise for high-risk decisions.","Deduplicate findings by root cause, resolve disagreements explicitly, measure precision/recall on labeled cases, and stop when added passes no longer justify cost and latency."],
      title: 'Independent Review Instances and Multi-Pass Review (Task 4.6)',
      body: [
        'Self-review is weak because the session that wrote the code remembers its own reasoning; it rarely questions decisions it made "for a reason". A separate Claude instance (without the generator\'s context) reviewing the code is better than self-review, and better than the same session reviewing with extended thinking.',
        'Reviewing a PR with many files in a single pass thins out attention (attention dilution): some files get a deep look, others get shallow comments, and findings contradict each other. The fix is multi-pass: local passes one file at a time, then a separate cross-file integration pass (interfaces, data flow). A bigger context window does not fix this.',
        'If each finding also reports a confidence value, you can calibrate review routing (what goes to a human, what is automatic). Recall the calibration and LLM-as-a-judge topics in the LLM Evaluation guide (NVIDIA track).',
        'Exam traps (wrong answers): "ask the same session to review its own output", "turn on extended thinking", "a model with a bigger context window", "tell developers to make PRs smaller" (puts the burden on developers), "take a consensus of 3 runs" (hides real bugs).',
      ],
      analogy: 'You can\'t see the spelling mistakes in your own post, because your brain reads what you meant to write. Someone else spots them immediately. Likewise, a proofreader looking at 14 pages at once is tired by the last few; it is better to check page by page, then do a separate check of how the pages connect.',
      example: 'A PR has 14 files. Reviewed in one pass: deep comments on 3 files, nothing on 8, and the same pattern called a bug in file A but fine in file B. Instead: passes 1-14 (one local pass per file), pass 15 (cross-file: file A\'s function signature changed; were the calls in B, C and D updated?). Have every finding report a confidence from 0 to 1: above 0.8 becomes an automatic comment, below goes to human triage.',
      keyPoints: [
        'Independent instance (without the generator\'s context) > self-review > extended thinking.',
        'Multi-pass: per-file local passes + a separate cross-file integration pass.',
        'A bigger context window does not fix attention dilution.',
        'Have each finding report a confidence and calibrate review routing with it.',
      ],
      terms: [
        { en: 'Attention dilution', si: 'When many files are reviewed at once, attention thins out and depth drops.' },
        { en: 'Integration pass', si: 'A separate review that looks only at connections between files (interfaces, data flow).' },
      ],
      si: 'ඔයා ලියපු essay එකේ වැරදි ඔයාටම නොපෙනෙන්න පුළුවන්; වෙන කෙනෙක් බලනකොට පේනවා. ඒ නිසා code ලියපු session එකෙන් වෙනම Claude instance එකක් review කරවන්න. Files 14ක් තිබුණොත් එකින් එක review කරලා, අන්තිමට ඒවා අතර function calls සහ data flow බලන්න. විශාල context එකක් තිබුණා කියලා අවධානය බෙදෙන ගැටලුව නැති වෙන්නේ නෑ.',
    },
    // 12
    {
      id: 'case-facts-and-context-management',
      plain: "Maintain a compact case-facts record containing verified entities, dates, constraints, decisions, sources, and open questions. Separate facts from model inference and user allegations.",
      internGuide: ["Maintain a compact case-facts record containing verified entities, dates, constraints, decisions, sources, and open questions. Separate facts from model inference and user allegations.","Long contexts can bury relevant information and increase cost. Retrieve relevant evidence, place critical instructions/facts clearly, and trim redundant tool logs or superseded drafts.","Summaries are lossy. Preserve links to original evidence and mark unresolved conflicts; never let a summary silently turn uncertainty into fact.","Before consequential action, re-read the authoritative source and validate current state. Test long conversations for fact retention, cross-user isolation, and stale-context errors."],
      examRefs: ['CCAR-019', 'CCAR-038'],
      title: 'Context in Long Conversations: Case Facts, Lost in the Middle, Trimming (Task 5.1)',
      body: [
        'The Claude API is stateless. It doesn\'t remember earlier requests, so every request must send the full conversation history. As a chat grows long you end up using progressive summarization. But summaries blur exact numbers, dates and percentages ("refund of $89.40" → "some refund"). The fix: put the transaction facts (amounts, dates, order IDs, status) in a "case facts" block and send it, unsummarized, at the top of every prompt.',
        'Lost in the middle: the model pays less attention to the middle of a long input. The fix: put a key-findings summary at the start and organise the remaining detail under section headers. (See also the context-window-behavior topic in the Prompting, LLM Behavior & Agents guide, NVIDIA track.)',
        'Tool results fill the context: an order lookup may return 40 fields when you need 5. Trim to the relevant fields before adding them to the context. In multi-agent systems, send downstream agents structured data (key facts, citations, relevance scores) rather than the upstream agent\'s verbose reasoning.',
        'Exam traps (wrong answers): "use a model with a bigger context window", "progressively summarize the whole chat" (numbers get lost), and "order the reports randomly".',
      ],
      analogy: 'A Keells bill is a long list. If you summarise it as "bought lots of things, the bill was high", you lose Rs. 4,350.75. A case facts block is like writing the bill\'s total and key numbers on a separate sheet and keeping it in front of you all the time.',
      example: 'The chat is 60 messages long. After summarising, all that\'s left is "the customer asked for a refund"; the $89.40 and the 2026-10-14 delivery date are gone. The case facts block (5 lines) goes at the top of every request. The order lookup tool returned 40 fields; only the 5 needed (id, status, total, delivery_date, items) are trimmed into the context, so 35 fields (~87%) never enter it.',
      code: {
        lang: 'text',
        src: `<case_facts>
customer_id: C-88421 (verified)
order: A12345, delivered 2026-10-14, status: damaged
customer_request: refund of $89.40 to original card
policy_check: damage photo received; within 30-day window
</case_facts>
<!-- This is never summarized. It goes at the top of every request,
     so numbers/dates don't change and there is no lost-in-the-middle problem. -->`,
      },
      keyPoints: [
        'The API is stateless: send the full history with every request.',
        'Numbers/dates/IDs = a case facts block (unsummarized, in every prompt).',
        'Lost in the middle: key findings first + section headers.',
        'Trim tool results (5 of 40 fields); send structured data to downstream agents.',
      ],
      terms: [
        { en: 'Progressive summarization', si: 'Summarising a long chat step by step; risks blurring numbers and dates.' },
        { en: 'Lost in the middle', si: 'The problem where the model pays less attention to the middle of a long input.' },
        { en: 'Stateless API', si: 'The server doesn\'t remember earlier requests, so you must send the history.' },
      ],
      si: 'ඔයාගේ Keells බිලේ මුළු ගණන Rs. 4,350.75 නම්, chat එක කෙටි කරනකොට ඒ අංකය නැති කරන්න එපා. Amount, date, order ID සහ status වගේ වැදගත් facts වෙනම තියා හැම prompt එකකම මුලට දෙන්න. දිග විස්තරයක මැද තියෙන දේ අඩුවෙන් පෙනෙන්න පුළුවන්. Tool එක fields 40ක් දුන්නොත් අවශ්‍ය fields 5ක් විතරක් තෝරලා ඉදිරියට යවන්න.',
    },
    // 13
    {
      id: 'escalation-triggers',
      plain: "Escalate on explicit policy conditions: high impact, low/uncalibrated confidence, conflicting evidence, repeated failure, missing authorization, out-of-scope request, or user request for a human.",
      internGuide: ["Escalate on explicit policy conditions: high impact, low/uncalibrated confidence, conflicting evidence, repeated failure, missing authorization, out-of-scope request, or user request for a human.","Confidence wording, response length, sentiment, or “sounds uncertain” are weak proxies unless calibrated against real outcomes. Do not use model self-confidence alone.","The handoff includes verified facts, sources, attempted actions, failure reason, risk, and requested human decision—without flooding the reviewer with raw context.","Measure escalation precision, missed-risk rate, wait time, reviewer load, and outcomes. Tune thresholds by risk tier and provide a safe default while waiting."],
      examRefs: ['CCAR-020', 'CCAR-039'],
      title: 'Escalation: Triggers and Untrustworthy Proxies (Task 5.2)',
      body: [
        'When should the agent escalate to a human? (1) When the customer explicitly asks for a human: immediately, without first investigating "let me look into it". (2) When the policy is unclear or silent (for example a competitor price match the policy says nothing about). (3) When it cannot make progress.',
        'Don\'t escalate: simple standard cases (replacing a damaged item with a photo), or just because the customer is angry. If you can solve their problem, offer the solution first. If the tool returns several customers with the same name, don\'t guess one; ask for an extra identifier such as email or phone.',
        'Two proxies you must not trust: sentiment analysis (anger ≠ how complex the problem is) and the model\'s own confidence score (1-10), which is not calibrated. The right fix: explicit escalation criteria + few-shot examples in the system prompt (see system-prompt-craft in the Prompting, LLM Behavior & Agents guide, NVIDIA track).',
        'Exam traps (wrong answers): "escalate if the sentiment score is below -0.5", "escalate if confidence is below 7", "train an escalation classifier" (over-engineering), "pick the newest account" (guessing).',
      ],
      analogy: 'If a customer tells a bank counter officer "I want a manager", the officer doesn\'t waste 20 minutes saying "let me check"; they send the customer straight to the manager. But if an angry customer says "the machine swallowed my card" and the counter can solve it, there\'s no need for the manager.',
      example: 'Scenario: FCR (first-contact resolution) is 55%, the target is 80%. Logs: simple "damaged blender + photo" cases get escalated, while "match Store X\'s price" cases (no policy) the agent tries alone. Root cause: no criteria. Fix: add 3 triggers + examples to the system prompt: "Cracked blender, photo → resolve: replacement", "Match Store X\'s price → escalate: the policy covers only our prices", "Give me a human → escalate now". A self-confidence threshold does not fix this.',
      keyPoints: [
        'Escalate: an explicit request for a human (now), a silent/unclear policy, no way to make progress.',
        'Don\'t escalate: simple standard cases; anger alone. Offer a solution first.',
        'Unreliable proxies: sentiment and self-reported confidence (1-10).',
        'Several matches = ask for an extra identifier (no guessing). Fix = explicit criteria + few-shot.',
      ],
      terms: [
        { en: 'First-contact resolution (FCR)', si: 'The share of problems solved on the first contact.' },
        { en: 'Policy gap', si: 'A situation the policy says nothing about; should be escalated.' },
      ],
      si: 'Customer කෙනෙක් "මට මනුස්සයෙක් එක්ක කතා කරන්න ඕනේ" කිව්වොත් වහාම human කෙනෙකුට යවන්න. Policy එක competitor price match ගැන නිහඬ නම් අනුමාන නොකර escalate කරන්න. නමුත් කැඩුණු blender එකට photo එකක් තියෙන සරල case එකක් නම් agentටම විසඳන්න පුළුවන්. එකම නමින් customers දෙන්නෙක් ඉන්නවා නම් email හෝ phone එක අහන්න.',
    },
    // 14
    {
      id: 'error-propagation-coverage',
      plain: "Represent errors with origin, category/code, safe message, retryability policy, affected fields/items, and provenance. Preserve the root cause through layers instead of replacing it with “failed.”",
      internGuide: ["Represent errors with origin, category/code, safe message, retryability policy, affected fields/items, and provenance. Preserve the root cause through layers instead of replacing it with “failed.”","For partial extraction or analysis, attach coverage: which pages, files, fields, or records were processed, skipped, uncertain, or inaccessible. Success plus missing coverage is not complete success.","Aggregate errors without leaking secrets or duplicating noise. Distinguish empty, not-found, forbidden, corrupt, timeout, and unsupported so downstream logic chooses correctly.","Test failure at each boundary and ensure UI/API/audit views agree. A final response must disclose material gaps and must not calculate conclusions from unprocessed data as though coverage were complete."],
      title: 'Structured Error Propagation and Coverage Annotations (Task 5.3)',
      body: [
        'In a multi-agent system, how a subagent reports a failure is decisive. The good way: structured error context: the failure type, the query it tried, any partial results it got, and alternatives. The coordinator can then recover (try another source, carry on with the partial result).',
        'Bad ways: a generic status like "search unavailable" (hides valuable context); sending a timeout as an empty success (hides the error, the report is incomplete and nobody knows); stopping the whole workflow over one failure. Access failure ≠ empty result.',
        'The subagent retries transient failures (timeouts) itself; only the ones it can\'t solve go to the coordinator, with partial results and what it tried. The final report should carry coverage annotations: which findings are well supported, and which topics have gaps because sources were unavailable.',
        'Exam traps (wrong answers): returning the error as a successful "no results found", a generic error message, and stopping the work completely.',
      ],
      analogy: 'When a courier can\'t deliver a parcel, they leave a slip: "Nobody home, we\'ll come back at 7 p.m., or collect it from the nearest outlet in Kollupitiya" (structured). Writing just "Failed", or falsely marking it "delivered", is worse.',
      example: 'A research report has 5 topics. The search subagent timed out on topic 3. Bad: "no results for topic 3" (empty success); the report says nothing about topic 3 yet looks complete. Good: {"failure_type": "timeout", "query": "AI adoption in Sri Lankan banks 2025", "partial_results": [2 items], "alternatives": ["try news sources", "narrow to 2025"]}. The coordinator sees it and tries another source. The final report carries the annotation "Topic 3: partial coverage, a main source was unavailable".',
      keyPoints: [
        'Structured error: failure type, attempted query, partial results, alternatives.',
        'Never turn a timeout into an empty success. Access failure ≠ empty result.',
        'The subagent handles transient errors itself; only the rest go up.',
        'Coverage annotations in the final report: well-supported topics vs topics with gaps.',
      ],
      terms: [
        { en: 'Coverage annotation', si: 'Marking which parts of a report are well covered and which have gaps because sources were missing.' },
        { en: 'Transient failure', si: 'A temporary failure (a timeout) that may succeed if retried.' },
      ],
      si: 'Courier කෙනෙකුට ගෙදර කවුරුත් නැති නිසා parcel එක දෙන්න බැරි වුණොත්, ආයෙත් එන වෙලාව සහ ගන්න පුළුවන් outlet එක කියන slip එකක් දෙනවා. Subagent එක timeout වුණොත් query එක, partial results සහ වෙනත් විකල්ප coordinatorට කියන්න. Timeout එක "results නෑ" කියලා සඟවන්න එපා. Report එකේ topic එකකට partial coverage තිබුණොත් ඒක පැහැදිලිව ලියන්න.',
    },
    // 15
    {
      id: 'large-codebase-context',
      plain: "Start with repository instructions and a map: top-level directories, build files, entry points, ownership, tests, and relevant dependency/call paths. Search before opening many files.",
      internGuide: ["Start with repository instructions and a map: top-level directories, build files, entry points, ownership, tests, and relevant dependency/call paths. Search before opening many files.","Use focused subagents or scratch notes for separate investigations, but require file/line evidence and keep one owner for synthesis and edits. A manifest can track reviewed and pending areas.","Compaction or summaries reduce context size but are lossy. Preserve exact requirements, decisions, failing commands, and authoritative references outside disposable narrative.","Make small diffs, run targeted tests then broader checks, and revisit the map when behavior crosses boundaries. Do not claim whole-codebase coverage from a few sampled files."],
      title: 'Context for Large Codebases: Scratchpads, Subagents, Manifests, /compact (Task 5.4)',
      body: [
        'In a long exploration session the context degrades: instead of the specific classes it found earlier, Claude starts talking in general terms about "typical patterns". The cause is that the context is full and the older specific details have blurred.',
        'Four tools for this: (1) Scratchpad files: write key findings to a file and read it back later. (2) Subagent delegation: send questions such as "find all the test files" or "trace the refund flow" to subagents; the main agent does only high-level coordination. (3) Phase summaries: when a phase ends, write a summary and give it to the next phase\'s subagents. (4) /compact: the command that compresses the context of a long session.',
        'Crash recovery: every agent exports its state to a known location (state files). When the coordinator resumes, it loads a manifest (what is done, what is in progress, where the state files are).',
        'Exam traps (wrong answers): "keep everything in one long session", "a bigger context window", and restarting the session without saving anything.',
      ],
      analogy: 'When you study for an exam you don\'t keep the whole textbook in your head: you write key points in a notebook (scratchpad), ask a friend (subagent) to read a chapter and give you a summary, and make a one-page summary when you finish a chapter. If there\'s a power cut, you check your checklist (manifest) to see where you stopped.',
      example: 'You need to add tests to the billing module. The main agent sends 2 subagents out: A "find and list all test files under billing/", B "trace the refund flow". Each returns a 15-line summary. The main agent writes them to state/findings.md. If the session crashes, the manifest shows: completed = [map-structure, tests-for-invoice.py], in_progress = tests-for-refund.py. Work restarts right there.',
      code: {
        lang: 'json',
        src: `{
  "task": "Add tests to the billing module",
  "completed": ["map-structure", "tests-for-invoice.py"],
  "in_progress": "tests-for-refund.py",
  "state_files": ["state/structure.md", "state/findings.md"]
}`,
      },
      keyPoints: [
        'Long session = context degradation (talking about "typical patterns").',
        'Scratchpad files, subagent delegation, phase summaries, /compact.',
        'Crash recovery: agents export state; the coordinator loads a manifest.',
        'A bigger context window or one long session is not the answer.',
      ],
      terms: [
        { en: 'Scratchpad file', si: 'The file where key findings are written down, to be read back later.' },
        { en: '/compact', si: 'The command that compresses the context of a long session.' },
        { en: 'Manifest', si: 'A JSON file that shows done/remaining work and the state files when resuming.' },
      ],
      si: 'Codebase එක දිගට බලද්දී කලින් හොයාගත් class names අමතක වෙන්න පුළුවන්. වැදගත් findings scratchpad එකක ලියා, files සොයන වැඩ subagentලාට බෙදා දෙන්න. අදියරක් ඉවර වුණාම summary එකක් සහ state files තියාගන්න, coordinator එක නැවත පටන් ගන්න පුළුවන්. Manifest එකෙන් ඉවර වැඩ, ඉතිරි වැඩ සහ state file තැන් සටහන් කරන්න.',
    },
    // 16
    {
      id: 'calibration-stratified-sampling',
      plain: "Confidence is calibrated when items assigned probability p are correct about p of the time. Raw model scores or verbal certainty are not automatically calibrated.",
      internGuide: ["Confidence is calibrated when items assigned probability p are correct about p of the time. Raw model scores or verbal certainty are not automatically calibrated.","Evaluate at field or decision level because a document can have a correct name and an incorrect amount. Record correctness, abstention, and coverage separately.","Stratified sampling deliberately includes languages, document types, risk tiers, rare classes, confidence bands, and known failure modes instead of only random easy cases.","Use human review to build labels and reliability diagrams, choose thresholds from error costs, oversample risky strata, and periodically refresh calibration as data/models change."],
      examRefs: ['CCAR-040'],
      title: 'Human Review, Stratified Sampling & Field-Level Confidence (Task 5.5)',
      body: [
        '97% overall accuracy is not automatically a good result; it can hide poor results on particular document types or fields. So look at accuracy separately by document type and by field.',
        'Stratified random sampling: split the documents into types (strata) and take a random sample from each, including high-confidence extractions. That lets you measure the real error rate and find new error patterns you didn\'t expect. If you never check the high-confidence ones, you will never see their mistakes.',
        'Get field-level confidence scores and calibrate their thresholds on a labeled validation set (uncalibrated self-reported confidence can\'t be trusted; see the calibration topic in the LLM Evaluation guide, NVIDIA track). Send items with low confidence or conflicting sources to human review; reviewers are limited, so prioritise (the riskiest first).',
        'Exam traps (wrong answers): "stop review now because accuracy is 97%", "look only at uncalibrated self-reported confidence", "sentiment analysis".',
      ],
      analogy: 'A whole grade at school may average 97 marks, but if maths alone averages 60, you only see the problem when you look subject by subject. Stratified sampling is picking a few students at random from every class to check.',
      example: '1,000 documents: 800 typed invoices (99.5% correct = 796) and 200 handwritten receipts (85% correct = 170). Overall = (796 + 170) / 1000 = 96.6% ≈ 97%. Looks good. But 15% of the handwritten receipts (30 items) are wrong. Looking by type reveals the problem. Next, take another sample of that type, including high-confidence ones. Field level: the total field is 99%, the date field 88%; raise the threshold for the date field only and send its low-confidence values to human review.',
      keyPoints: [
        '97% overall accuracy = hides segments. Look by document type and by field.',
        'Stratified random sampling (including high-confidence items) = measure the error rate and find new patterns.',
        'Field-level confidence + calibrate thresholds with a labeled validation set.',
        'Low confidence / conflicting sources → human review, by priority.',
      ],
      terms: [
        { en: 'Stratified sampling', si: 'Splitting by type (strata) and taking a random sample from each type.' },
        { en: 'Field-level confidence', si: 'A separate confidence value for every extracted field.' },
        { en: 'Labeled validation set', si: 'A data set with known correct answers; used to calibrate thresholds.' },
      ],
      si: 'සාමාන්‍ය accuracy 97% වුණත් handwritten receipts වල 85% විතරක් හරි වෙන්න පුළුවන්. Invoices, receipts වගේ වර්ග වෙන වෙනම බලලා හැම වර්ගයෙන්ම sample එකක් ගන්න. High-confidence කියපු දේවල්වලින්වත් ටිකක් අහඹුවෙන් පරීක්ෂා කරන්න. Date field එක 88% හරි නම් ඒක වෙනම සලකා low-confidence dates human කෙනෙකුට යවන්න.',
    },
    // 17
    {
      id: 'provenance-conflicting-sources',
      plain: "Store provenance per claim or field: source URI/document, location, publication/effective date, retrieval time, extraction method, and transformation/version.",
      internGuide: ["Store provenance per claim or field: source URI/document, location, publication/effective date, retrieval time, extraction method, and transformation/version.","When sources conflict, do not silently average or choose the most fluent. Compare authority, scope, effective date, directness, and whether they describe different entities or time periods.","Report the conflict and selected resolution rule; preserve both values when unresolved and escalate material decisions. Distinguish publication date from event or effective date.","Use primary/current sources for changing facts, cite near each claim, and test that later summaries retain provenance rather than producing unsupported certainty."],
      examRefs: ['CCAR-024'],
      title: 'Provenance, Conflicting Sources and Dates (Task 5.6)',
      body: [
        'Summarising breaks the link between a claim and its source. So ask subagents for a structured claim–source mapping: claim, source_url or document, excerpt, published_date, and conflicts_with (if it clashes with another claim). The synthesis agent can then show a source for every number.',
        'If two reliable sources give different numbers, don\'t pick one; annotate both with their sources. Ask for publication/collection dates, because a difference caused by data from different periods (2023 vs 2025) is not a contradiction.',
        'In the report, separate well-established findings from contested findings. Match the format to the content: financial data = tables, news = prose, technical content = lists.',
        'Exam trap (wrong answer): silently picking one value when there is a conflict ("the higher value" or "the newest"), and summarising without sources. This breaks rule 5 (don\'t lose information).',
      ],
      analogy: 'One newspaper says "Sri Lanka\'s population is 22 million", another says "23 million". Both can be true: they are data from different years. A good journalist writes both, "(2022 census) and (2024 estimate)", rather than quietly cutting one.',
      example: 'Claim: "35% of studios used generative AI in 2025". Source A (published 2025-11-03) says 35%. Source B (published 2024-06-10, 2023 data) says 18%. Instead of silently picking one: "2023: 18% (Source B, 2024-06), 2025: 35% (Source A, 2025-11)". Because of the dates this is a trend, not a contradiction. If Sources A and C give 35% vs 28% for the same year, that is a real conflict: put both, with their sources, in the report\'s "contested" section.',
      code: {
        lang: 'json',
        src: `{
  "claim": "35% of studios used generative AI in 2025",
  "source_url": "https://example.org/report",
  "excerpt": "...35 percent of surveyed studios...",
  "published_date": "2025-11-03",
  "conflicts_with": ["claim-17"]
}`,
      },
      keyPoints: [
        'Ask subagents for claim–source mappings (URL, document, excerpt, date).',
        'Conflict: annotate both with their sources; never silently pick one.',
        'Ask for dates: a difference in time is not a contradiction.',
        'Separate well-established from contested; financial = tables, news = prose, technical = lists.',
      ],
      terms: [
        { en: 'Provenance', si: 'The link that says where a piece of information came from (claim → source).' },
        { en: 'Claim–source mapping', si: 'A structured record that ties a claim to its URL, excerpt and date.' },
      ],
      si: 'News දෙකක් එකම දේ ගැන වෙනස් අංක දුන්නොත් එකක් තෝරලා අනෙක මකන්න එපා. Claim එකට source, උපුටාගත් කොටස සහ දිනය ලියා තබන්න. 2023 දත්ත 18%ක් සහ 2025 දත්ත 35%ක් කියනවා නම් ඒක කාලය අනුව වෙනසක් වෙන්න පුළුවන්. එකම වසරට 35% සහ 28% කියනවා නම් දෙකම sources එක්ක contested ලෙස දක්වන්න.',
    },
    // 18
    {
      id: 'scenario-code-generation',
      plain: "Define acceptance criteria, repository boundaries, interfaces, security constraints, and tests before generating code. Inspect existing patterns and dependencies first.",
      internGuide: ["Define acceptance criteria, repository boundaries, interfaces, security constraints, and tests before generating code. Inspect existing patterns and dependencies first.","Ask for a focused implementation, review the diff, and run formatter, type/static checks, unit tests, integration tests, and security checks appropriate to risk.","Use plan/review for cross-cutting changes and independent review for high-risk code. Keep secrets unavailable, sandbox execution, and require approval for destructive or external actions.","Evaluate behavioral correctness and maintainability, not compilation alone. Preserve unrelated changes, document assumptions, and include rollback/migration when state or APIs change."],
      title: 'Scenario Case Study: Code Generation with Claude Code (Domains 3, 5)',
      body: [
        'Scenario: a team uses Claude Code for code generation, refactoring and debugging, with CLAUDE.md, slash commands and plan mode. Questions in this scenario are usually configuration decisions such as "which scope / which file".',
        'Five question patterns: (1) "Every developer needs the /review command" → .claude/commands/ in the repo (Rule 1: root cause = scope; ~/.claude/commands/ is personal, and a commands array in .claude/config.json doesn\'t exist). (2) "Monolith → microservices, dozens of files" → plan mode first (Rule 2: proportionate; direct execution = rework). (3) "Test files scattered across the codebase, same conventions" → .claude/rules/ + a paths glob (Rule 2: the simplest option, not a CLAUDE.md in every folder). (4) "A 900-line CLAUDE.md" → topic files in .claude/rules/. (5) "Change the team skill just for me" → a personal variant under a different name in ~/.claude/skills/.',
        'The Domain 5 part: if context degrades in a long refactoring session → scratchpad + subagent + /compact. If 30 of the 40 files analysed yesterday changed today (stale tool results) → a new session with a structured summary of the earlier findings (Rule 5: carry information forward in a structured form).',
        'A quick way to decide: if the question says "team / everyone", it\'s project scope (Git); "just me" is user scope (~). "Only for some files" means a paths glob. "Long output" means context: fork.',
      ],
      analogy: 'It\'s like deciding whether the home wifi password goes on a notice in the kitchen (project) or in a note on your phone (user). When a guest comes, they read the notice.',
      example: 'Sample Q: "New developers on the team don\'t get the custom /deploy-check command. Someone has ~/.claude/commands/deploy-check.md on their laptop." Correct: move it to .claude/commands/deploy-check.md in the repo and commit it. Wrong options: "tell everyone to copy the file" (manual), "write it in CLAUDE.md" (that\'s instructions, not a command), "a commands array in .claude/config.json" (doesn\'t exist). Rule 1 + the smallest change.',
      keyPoints: [
        'Team = project scope (Git). Just me = user scope (~).',
        'Scattered files = paths glob rules. Long CLAUDE.md = .claude/rules/. Long output = context: fork.',
        'Large multi-file change = plan mode; clear single-file change = direct.',
        'Pick the simplest scope that fits the root cause (Rules 1 and 2).',
      ],
      terms: [
        { en: 'Scope decision', si: 'The decision about whether an instruction belongs at user, project, directory or path level.' },
      ],
      si: 'අලුත් code generation task එකක මුලින් requirements සහ files බලලා scope එක තේරුම් ගන්න. Files ගොඩක් වෙනස් වෙනවා නම් plan එකක් හදලා අනුමත කරගන්න; එක function එකක පැහැදිලි bug එකක් නම් කෙලින්ම හදන්න. Tests මුලින් ලියා failures Claudeට දෙන්න. Team rules project CLAUDE.md එකේ තබාගන්න.',
    },
    // 19
    {
      id: 'scenario-cicd',
      plain: "Use Claude in CI for bounded analysis or draft remediation, with pinned CLI/API versions, least-privilege credentials, restricted network/tools, timeouts, and cost limits.",
      internGuide: ["Use Claude in CI for bounded analysis or draft remediation, with pinned CLI/API versions, least-privilege credentials, restricted network/tools, timeouts, and cost limits.","Inputs include the exact diff, requirements, relevant files, and rubric. Outputs are schema-validated findings with evidence and severity; untrusted output cannot directly deploy.","Deterministic tests and policy gates remain authoritative. Independent review or a human handles high-severity findings, ambiguous changes, and production promotion.","Track false positives/negatives, flaky output, duration, tokens/cost, and accepted findings. Provide failure-open/closed behavior appropriate to risk and an emergency bypass with audit."],
      title: 'Scenario Case Study: Claude Code for CI/CD (Domains 3, 4)',
      body: [
        'Scenario: automated code review, test generation, PR feedback, and cutting false positives. Both Domain 3 (claude -p, CI config) and Domain 4 (prompts, batch, multi-pass) appear here.',
        'Six question patterns: (1) "The CI job hangs waiting for input" → claude -p (remove the non-existent CLAUDE_HEADLESS and --batch, and the /dev/null workaround; Rule 2). (2) "Findings must be machine-readable" → --output-format json + --json-schema. (3) "Some findings are wrong and developers ignore them" → explicit categorical criteria + few-shot; if needed, temporarily disable the category (Rule 4). (4) "The manager wants both the pre-merge check and the overnight report in Batches" → only the overnight report goes to batch; the pre-merge check stays synchronous (the Batches API has no SLA; custom_id means there is no ordering problem). (5) "A 14-file review is inconsistent" → per-file passes + a cross-file integration pass (a bigger context, asking for smaller PRs and consensus are wrong). (6) "Duplicate comments / duplicate tests" → give prior findings / existing tests as context (Rule 5).',
        'Don\'t review in the same session that wrote the code: use a separate, independent instance. To check how often findings are dismissed, add a detected_pattern field.',
        'Quick rule: developers are waiting = synchronous; nobody waiting + cost matters = Batches. The deciding rules: 2 (simple), 4 (explicit criteria), 5 (information).',
      ],
      analogy: 'The CI review robot is like an auditor checking your shop\'s stock. If he marks every bill "wrong" (false positives), you stop listening to him. You trust him only once he\'s given rules + examples of how a wrong bill is spotted.',
      example: 'Sample Q: "Manager: run both the PR pre-merge check and the weekly tech-debt report through the Batch API at 50% off." Correct: only the tech-debt report goes to batch. The pre-merge check is synchronous because developers are waiting. Distractors: "the Batch API has an SLA" (it doesn\'t; up to 24 hours), "there will be ordering problems" (there\'s custom_id), "add fallback logic" (unnecessary complexity, Rule 2).',
      keyPoints: [
        'Hang → claude -p; machine-readable → json + schema; false positives → explicit criteria + few-shot.',
        'Blocking pre-merge = synchronous; overnight/weekly = Batches.',
        'Many files = per-file + integration pass; review = an independent instance.',
        'Duplicates → put prior findings / existing tests in the context.',
      ],
      terms: [
        { en: 'Pre-merge check', si: 'A check that runs before merging, while developers wait for it.' },
      ],
      si: 'CI job එකට කවුරුත් input දෙන්න ඉන්නෙ නැති නිසා claude -p භාවිතා කරන්න. PR එකට JSON findings ඕනේ නම් output format සහ schema දෙන්න. Pre-merge check එක synchronous වෙන්න ඕනේ, රාත්‍රී report එක Batch වෙන්න පුළුවන්. Files 14ක් තිබුණොත් file-by-file review සහ cross-file review කරන්න. Duplicate commentsээс බේරෙන්න කලින් findings-ийгත් prompt එකට දෙන්න.',
    },
    // 20
    {
      id: 'scenario-structured-extraction',
      plain: "Define a schema with required, optional, and nullable fields plus units/formats and field-level provenance. Include explicit unknown/not-present handling rather than fabricated values.",
      internGuide: ["Define a schema with required, optional, and nullable fields plus units/formats and field-level provenance. Include explicit unknown/not-present handling rather than fabricated values.","Use OCR/document inputs with page boundaries, strict outputs where supported, and validation for dates, totals, identifiers, cross-field arithmetic, and allowed enums.","Retry malformed/correctable output only; missing pages, unreadable scans, conflicts, or absent evidence require abstention or human review, not repeated guessing.","Evaluate exact/normalized field accuracy, coverage, calibration, and high-cost errors by document type/language. Store source regions and review sensitive data handling."],
      title: 'Scenario Case Study: Structured Data Extraction (Domains 4, 5)',
      body: [
        'Scenario: extract data from unstructured documents (invoices, contracts), validate it against a JSON schema and send it to downstream systems. It combines Domain 4 (schema, retry, batch) and Domain 5 (confidence, human review).',
        'Six question patterns: (1) "The model invents fields that aren\'t in the document (fabricates)" → nullable fields (not required). (2) "The category is sometimes unclear, and new categories appear" → enum + "unclear" + "other" + a detail string. (3) "Several schemas, unknown document type, structured output required" → tool_choice: any (the exam answer; see Claude 1 for today\'s models). (4) "Totals don\'t match" → calculated_total vs stated_total + validation-retry (with the error). (5) "Should we retry?" → not if the information isn\'t in the document: null + human review. (6) "Results within 30 hours, batch takes 24" → submit every 4 hours.',
        'The Domain 5 part: "overall accuracy is 97%, shall we cut human review?" → first analyse accuracy by type and field + stratified random sampling (including high-confidence items); uncalibrated self-confidence alone is not enough. Conflicting sources → annotate both. Field-level confidence + a labeled validation set.',
        'The deciding rules: 4 (explicit schema/criteria), 5 (keep null/unclear/other and errors; don\'t lose information), 2 (a simple fix: change the schema, don\'t train a classifier).',
      ],
      analogy: 'A data-entry operator has a customer with no "NIC number" for the form. If told "leave it blank", fine. If told "it\'s required", they write some made-up number. The supervisor\'s final check (human review) doesn\'t look at every form; it samples by type.',
      example: 'Sample Q: "The extraction pipeline returns a wrong value when the PO number isn\'t visible in the document. Three retries change nothing. The PO number is in a separate email." Correct: make the PO field nullable and return null, and send it to human review / add that email to the input. Wrong options: "raise the retry limit", "lower the temperature", "a bigger model". Retry works only for format/structure errors.',
      keyPoints: [
        'Nullable (no fabrication), unclear/other + detail, tool_choice any (exam answer), calculated vs stated total.',
        'Retry = for format errors; when the information is missing, null + human review.',
        'Batches: 50% cheaper, 24 hours, SLA 30 → every 4 hours. Failures by custom_id.',
        'Don\'t be fooled by overall accuracy: look by type/field + stratified sampling.',
      ],
      terms: [
        { en: 'Fabrication', si: 'The model inventing a value that isn\'t in the document (hallucination).' },
      ],
      si: 'Invoice එකේ due date එක නැත්නම් null දෙන්න, හදලා දාන්න එපා. Category එක නොපැහැදිලි නම් unclear හෝ other භාවිතා කරලා detail එක ගන්න. Rs. 5,500 total එක line items එකතුවට ගැලපෙනවද validate කරන්න. ලේඛනයේ PO number එක නැත්නම් retries නෙවෙයි, null සහ human review යොදන්න. විවිධ ලේඛන වර්ග අනුව accuracy බලන්න.',
    },
    // 21
    {
      id: 'six-rules-mini-exam',
      plain: "Rule 1: fix the root cause and assign responsibility to the component that owns it. Rule 2: make criteria, tool descriptions, schemas, and outputs explicit.",
      internGuide: ["Rule 1: fix the root cause and assign responsibility to the component that owns it. Rule 2: make criteria, tool descriptions, schemas, and outputs explicit.","Rule 3: enforce deterministic or safety-critical constraints in trusted code. Rule 4: keep reviews independent when independence matters.","Rule 5: preserve structured error and coverage information. Rule 6: grant the least privilege that still permits the task.","For every scenario identify owner, evidence, side effect, authority, failure class, and recoverability. Reject attractive answers that invent unsupported features or hide uncertainty."],
      title: 'The 6 Answer-Selection Rules: 6 Mini Exam Questions and Numbers to Remember',
      body: [
        'Six rules come up again and again when you choose CCAR-F answers: (1) Fix the root cause. (2) Pick the simplest, proportionate first step. (3) Mandatory rules belong in code (hooks or gates). (4) Use explicit criteria plus few-shot examples, not "be careful". (5) Never lose information: keep errors, sources, dates and conflicts structured. (6) Least privilege. Try the six questions below on your own first, then check the answers in the example section.',
        'Q1 (Rule 3). A support agent sometimes processes refunds over $500 without a manager\'s approval. The system prompt already says "Get approval for refunds over $500." What is the best fix? A) Add stronger wording to the prompt. B) Use a PreToolUse hook to block refunds over $500 and route them to escalation. C) Add 10 few-shot examples. D) Route refund messages through a classifier.',
        'Q2 (Rule 1). The topic is "creative industries" (music, film, writing, visual arts), but the research report covers only visual arts. The logs show every subagent did the job it was given correctly. What is the root cause? A) The search subagent is weak. B) The synthesis agent skipped topics. C) The coordinator\'s task decomposition was too narrow. D) The subagents need more tokens.',
        'Q3 (Rule 2). A support agent keeps picking the wrong tool for order questions. Each tool description is only a few words long. What is the first step? A) Build a routing classifier. B) Expand the tool descriptions with inputs, examples and boundaries. C) Merge all the tools into one. D) Add 20 few-shot examples.',
        'Q4 (Rule 4). Developers dismiss 40% of a CI review bot\'s findings. What should you do? A) Tell it: "Be conservative and only report high-confidence findings." B) Switch to a bigger model. C) Give explicit categorical criteria ("only bugs and security; skip minor style") plus few-shot examples, and temporarily turn off the noisy category. D) Train the developers.',
        'Q5 (Rule 5). A search subagent timed out. What should it send back to the coordinator? A) "No results" as a success. B) A generic "search unavailable". C) The failure type, the query, any partial results and possible alternatives. D) Stop the whole workflow.',
        'Q6 (Rule 6). A /map-codebase skill produces a large output and must never be able to use destructive tools. Which frontmatter fits? A) context: fork with allowed-tools: Read, Grep, Glob. B) context: main with allowed-tools: *. C) Write the rule into CLAUDE.md. D) Only an argument-hint.',
        'Exam facts from the official exam guide v1.1 (effective November 2026): 60 items in 120 minutes; each item is multiple-choice or multiple-response and says how many answers to select. You see 4 scenarios picked at random from a bank of 6. The pass mark is a scaled score of 720 on a 100–1,000 scale, judged against a fixed standard, not against other candidates. Your score report shows percent-correct per domain, but only the total scaled score decides pass or fail. Version 1.1 changed only registration, rescheduling, refund, ID and support rules. The 5 domains, 30 task statements, weights and 6 scenarios are the same as in v1.0, so the two Claude exam guides on this site still apply in full.',
      ],
      analogy: 'The six rules are like a cricket umpire\'s six basic signals. Once you see a problem and recognise which signal it is, picking the answer becomes easy.',
      example: 'Answers: Q1 = B (Rule 3: a money rule belongs in a hook; prompts and few-shot are probabilistic; a classifier does not fix tool order). Q2 = C (Rule 1: the subagents did their work; the root cause is the coordinator\'s decomposition). Q3 = B (Rule 2: the smallest first step; a classifier, routing layer or merge is over-engineering; few-shot costs more tokens and misses the root cause). Q4 = C (Rule 4: "be conservative" is vague). Q5 = C (Rule 5: A hides the error, B has no context, D is unnecessary). Q6 = A (Rule 6: least privilege plus fork).',
      keyPoints: [
        'Format (guide v1.1): 60 items / 120 minutes / scaled pass score 720 out of 1,000. 4 scenarios drawn at random from 6. Fee USD 125 per attempt.',
        'Domain weights: D1 27%, D3 20%, D4 20%, D2 18%, D5 15%. Unchanged in v1.1.',
        'Batches: 50% cheaper, up to 24 hours. Tools: 4-5 per agent. I/O examples 2-3; few-shot 2-4.',
        'Retake waits: 14 days after the 1st fail, 30 after the 2nd, 90 after the 3rd; at most 4 attempts in a rolling 12 months. The credential is valid for 12 months.',
        'Eliminate on sight: "train a classifier", "bigger model or context", "be careful", self-reported confidence or sentiment, answers that hide errors, answers that load work onto developers, and features that do not exist (CLAUDE_HEADLESS, --batch, a commands array in .claude/config.json).',
        'The exam guide\'s "Task tool" is called the "Agent tool" in current docs. tool_choice "any" and forced tools are exam answers, but return HTTP 400 on Opus 5.5, Sonnet 5.5 and Fable 5.1/5.2 (see Claude 1).',
      ],
      terms: [
        { en: 'Pass score 720 / 1,000', si: 'The scaled score needed to pass. Only the total score decides the result, not the per-domain percentages.' },
        { en: 'Distractor', si: 'A wrong answer that looks right; it often names a feature that does not exist.' },
        { en: 'Exam guide v1.1', si: 'The November 2026 revision of the CCAR-F exam guide. It updates registration, rescheduling, refunds, ID name changes and support only; exam content is unchanged from v1.0.' },
      ],
      si: 'පිළිතුර තෝරද්දී root cause එකට යන්න, සරල පළමු පියවර තෝරන්න, මුදල් වගේ hard rule එකක් code gate එකකින් enforce කරන්න, vague prompt වෙනුවට criteria සහ examples දෙන්න, error/source/date සඟවන්න එපා, සහ අවශ්‍ය tools විතරක් දෙන්න. Exam එකේ ප්‍රශ්න 60යි, මිනිත්තු 120යි, pass වෙන්න scaled score 720ක් ඕනේ (1,000න්). Fee එක USD 125ක්, ඒ කියන්නේ Rs. 300ක rate එකකින් ආසන්න වශයෙන් Rs. 37,500ක්. 2026 නොවැම්බර් v1.1 guide එකෙන් වෙනස් වුණේ booking සහ refund නීති විතරයි, domains සහ tasks එහෙමමයි.',
    },
    // 21b
    {
      id: 'official-sample-question-patterns',
      plain: "Treat official sample questions as examples of reasoning patterns, not a complete question bank or guarantee of live-exam wording. Verify that the source is actually official and current.",
      internGuide: ["Treat official sample questions as examples of reasoning patterns, not a complete question bank or guarantee of live-exam wording. Verify that the source is actually official and current.","Extract the tested distinction: prompt versus code enforcement, root cause versus symptom, independent review, structured error, context management, or least privilege.","For each option explain why it succeeds or fails under the stated constraints. Watch for absolute claims, renamed features, plausible-but-unsupported fields, and answers solving a different problem.","Create new scenarios with changed numbers and domains, then answer without memorizing letters. Recheck product-specific facts in current docs because certification content and APIs evolve."],
      title: 'Official Sample Questions: 12 Scenarios and the Patterns Behind Them',
      body: [
        'The exam guide has 12 sample questions. The study PDF has only a summary of each: the scenario, the problem, the correct answer, and why the other answers are wrong. To read the full questions and options, see the official exam guide PDF. What\'s here are the patterns you can learn from them.',
        'Look at all 12 questions and the same few ideas keep coming back. When asked for the "first step", choose the answer that fixes the root cause with the least effort. Money, identity or security rules mean hooks or programmatic gates. Ambiguous decisions mean explicit criteria and few-shot. When the logs show the root cause, drop answers that change other parts. Finally, immediately remove answers containing flags, files or env vars that don\'t exist.',
        'All 12 questions are in the terms below. Read them one by one and, before looking at the answer, see whether you can name the root cause and the right fix yourself. Then do the 40 CCAR-F questions in Exam Practice.',
      ],
      analogy: 'Like a cricket coach who watches 12 old match videos and finds "every time we lose, it\'s the same mistake". Look at these 12 sample questions and you can find the 5 patterns the exam keeps repeating.',
      example: 'Look at Sample 10: a CI job hangs waiting for input. The fix is claude -p (non-interactive mode). If you see answers with a CLAUDE_HEADLESS environment variable or a --batch flag, they are wrong at once because those features don\'t exist. Redirecting input from /dev/null is only a workaround.',
      keyPoints: [
        '"First step" = the answer that fixes the root cause with the least effort.',
        'Money / identity / security rules = hooks or programmatic gates, not prompts.',
        'Ambiguous decisions = explicit criteria + few-shot examples.',
        'When the logs show the root cause, drop answers that change other parts.',
        'Immediately remove answers with flags / files / env vars that don\'t exist.',
      ],
      terms: [
        { en: 'Sample 1 · Support', si: 'Problem: 12% of the time the agent skips get_customer and makes wrong refunds. Correct: a programmatic prerequisite that blocks lookup_order and process_refund until a verified customer ID exists. Why the others are wrong: prompts and few-shot are probabilistic (not enough for money risk); a routing classifier doesn\'t fix the tool-order problem.' },
        { en: 'Sample 2 · Support', si: 'Problem: it picks the wrong tool for order questions; the descriptions are very short. Correct: expand the tool descriptions (inputs, examples, boundaries). Why the others are wrong: few-shot = more tokens and misses the root cause; a routing layer = over-engineering; merging the tools is bigger than a "first step".' },
        { en: 'Sample 3 · Support', si: 'Problem: first-contact resolution is 55%; simple cases get escalated while the agent handles complex cases alone. Correct: explicit escalation criteria + few-shot examples. Why the others are wrong: self-reported confidence isn\'t reliable; a classifier = over-engineering; sentiment ≠ complexity.' },
        { en: 'Sample 4 · Claude Code', si: 'Problem: every developer in the repo needs the /review command. Correct: .claude/commands/ (in the repo). Why the others are wrong: ~/.claude/commands/ is personal; CLAUDE.md = instructions; there is no commands array in .claude/config.json.' },
        { en: 'Sample 5 · Claude Code', si: 'Problem: a monolith to microservices, dozens of files. Correct: plan mode first. Why the others are wrong: direct execution leads to rework; the complexity is already clear.' },
        { en: 'Sample 6 · Claude Code', si: 'Problem: the same conventions for test files scattered across the codebase. Correct: .claude/rules/ + a paths glob. Why the others are wrong: root CLAUDE.md = relies on inference; skills = manual or unreliable; a subdirectory CLAUDE.md = tied to directories.' },
        { en: 'Sample 7 · Research', si: 'Problem: the report covers only visual arts. Correct: the coordinator\'s decomposition is too narrow. Why the others are wrong: the subagents did their work correctly; the problem is the work they were given.' },
        { en: 'Sample 8 · Research', si: 'Problem: the search subagent timed out. Correct: structured error context (failure type, query, partial results, alternatives). Why the others are wrong: a generic status = no context; empty success = error suppression; stopping the whole workflow is unnecessary.' },
        { en: 'Sample 9 · Research', si: 'Problem: the synthesis agent makes many verification round trips; 85% are simple checks. Correct: give the synthesis agent a scoped verify_fact tool; complex ones go through the coordinator. Why the others are wrong: batching = blocking dependencies; giving all tools = violates least privilege; caching = a guess.' },
        { en: 'Sample 10 · CI/CD', si: 'Problem: a CI job hangs waiting for input. Correct: claude -p. Why the others are wrong: CLAUDE_HEADLESS and --batch don\'t exist; /dev/null = a workaround.' },
        { en: 'Sample 11 · CI/CD', si: 'Problem: the manager wants both the pre-merge check and the overnight report in a batch. Correct: only the overnight report goes to batch; the pre-merge check is synchronous. Why the others are wrong: batches have no latency SLA (up to 24 hours); custom_id means there\'s no ordering problem; a fallback is unnecessary complexity.' },
        { en: 'Sample 12 · CI/CD', si: 'Problem: a 14-file review is inconsistent. Correct: per-file passes + a cross-file integration pass. Why the others are wrong: splitting the PR burdens developers; a bigger context window doesn\'t fix the attention problem; consensus = hides real bugs.' },
      ],
      si: 'Sample questions 12ක් කියවද්දී root cause එක හඳුනාගෙන අවම වැඩෙන් විසඳන පිළිතුර තෝරන්න. Money, identity හෝ security නීති prompt එකකට පමණක් නොතබා code gate එකකින් enforce කරන්න. Logs වල හේතුව පේනවා නම් වෙනත් පද්ධතියක් අලුතින් හදන්න එපා. නැති flags සහ config files තියෙන පිළිතුරු තෝරන්න එපා.',
    },
    // 22
    {
      id: 'ccar-f-study-plan-12-weeks',
      plain: "Start from the current official blueprint and a diagnostic. A 12-week schedule is a template; allocate time by domain weight, weakness, and hands-on evidence rather than equal chapters.",
      internGuide: ["Start from the current official blueprint and a diagnostic. A 12-week schedule is a template; allocate time by domain weight, weakness, and hands-on evidence rather than equal chapters.","Cycle each week through learn, implement, break/test, explain, and spaced review. Build small artifacts for instructions/rules, skills, agent loops, tools/MCP, structured extraction, and CI review.","Maintain an error log by misconception, not just question. Revisit official docs and run mixed timed scenarios in later weeks; include unknown-feature and conflicting-source traps.","Finish with two full reviews, weak-area repair, and exam-system preparation. A study plan cannot replace required production experience or guarantee a pass."],
      title: 'AND MORE: 12-Week CCAR-F Study and Practice Plan (for an AWS Tech Lead)',
      body: [
        'If you are an AWS-focused full-stack tech lead, many Claude ideas have familiar AWS cousins. Hooks and gates = IAM/SCP guardrails (a prompt is a polite "please" email; a guardrail is a real permission). Batches API ≈ SQS plus batch jobs (cheap, tolerates latency). User vs project scope ≈ an IAM user policy vs an account-level policy. Validation-retry ≈ a schema-validation Lambda plus a DLQ. Escalation ≈ DLQ → human on-call. Least privilege ≈ IAM least privilege. (AWS services such as Bedrock and PrivateLink are outside CCAR-F scope and optional.)',
        'Week 1: download the current exam guide (v1.1, effective November 2026) from your certification page on the Anthropic Partner Academy, confirm the format and blueprint, learn the 6 reasoning rules, and revise course lessons 22 (prompt engineering) and 24 (AI agents). Weeks 2-3: Domain 1. Write a stop_reason loop, a coordinator with 2 subagents and a tool-policy gate. Week 4: Domain 2. Tool descriptions, error types, model-compatible tool choice, MCP configuration. Weeks 5-6: Domain 3, hands-on. A project CLAUDE.md with @import, .claude/rules/ with paths, a skill, and a pinned `claude -p` step in a GitHub Action. Week 7: Domain 4. A nullable schema plus validation/retry, a small Batches job, and an independent review. Week 8: Domain 5. A case-facts block, escalation criteria, structured errors and context compaction.',
        'Week 9: all 6 scenarios, one a day; underline the goal and name the rule it tests. Week 10: the practice sets from the study PDF (20 + 12 + 20 questions) under time pressure (2 minutes per question). Week 11: go back to your weakest domain and keep a log of wrong answers labelled "which rule did I break?". Week 12: your cheat sheet every day, the scenario goals, underlining "most effective / first step / root cause", and the flag-and-move habit. Time management: about 15 questions and about 30 minutes per scenario; if a question takes more than 2 minutes, flag it and move on; never leave an answer blank.',
        'Daily rhythm: 1-1.5 hours a day (about 8-10 a week). Once a week, do a practical lab with real Claude Code or the API (at least write and run the code snippets in this phase for Domains 3-5). The exam uses features that do not exist as distractors, so real hands-on use is a big advantage.',
        'Booking (guide v1.1): on the Partner Academy certification page, click Register, confirm your exam and exam profile, then select Continue to Pearson. At Pearson VUE, choose online proctoring (OnVUE) or a test center, pick a date and time, and pay; the price shown already includes any partner discount. Later, use "Go to my Pearson account" to schedule, take the exam, or see results and receipts. Fix your name in your Partner Academy exam profile before you schedule: it must match your government photo ID exactly, you can change it yourself only once, and test-center bookings sync only once a day, so change it at least 24 hours ahead.',
        'Changing plans (guide v1.1): OnVUE exams can be cancelled or rescheduled up to 1 hour before the appointment, test-center exams up to 48 hours before; later changes, no-shows and late arrival forfeit the fee. Rescheduling keeps your price and discount. Cancelling refunds what you paid at Pearson within 7-10 business days. Before the exam you must accept a non-disclosure agreement, so never share questions. If you fail, wait 14 days (1st fail), 30 days (2nd) or 90 days (3rd), with at most 4 attempts in a rolling 12 months and the fee charged each time. A pass is valid for 12 months; renewing on time is a free, non-proctored assessment on the Partner Academy, but a lapsed credential means retaking the full exam at full fee. Booking, ID and refund issues go to certifications-support@anthropic.com; scheduling, exam-day and results issues go to Pearson VUE support.',
      ],
      analogy: 'This is like preparing for an A/L Accounting exam: the first months are lessons (domains), then past papers (practice sets), and in the last week short notes (cheat sheet). For every past-paper question you get wrong, write down "which rule did I forget?".',
      example: 'Your week 6: Monday, a project CLAUDE.md with @docs/api.md (1 hour). Tuesday, .claude/rules/testing.md with a paths glob (1 hour). Wednesday, a SKILL.md with context: fork (1.5 hours). Thursday, claude -p --output-format json --json-schema in a GitHub Action (1.5 hours). Friday, check with /memory, then 10 Domain 3 questions (20 minutes). At the weekend, update your "rule #" log of wrong answers. Booking example: you book an OnVUE slot for Saturday 9:00 a.m. and something comes up; you can still reschedule until 8:00 a.m. that day and keep your price. A test-center slot would need the change by Thursday 9:00 a.m. (48 hours before).',
      keyPoints: [
        'Week 1: format + rules; 2-3: D1; 4: D2; 5-6: D3 hands-on; 7: D4; 8: D5.',
        'Week 9: all 6 scenarios; 10: practice sets (2 minutes per question); 11: weakest domain; 12: cheat sheet + exam strategy.',
        'Practise with real Claude Code and the API: distractors name features that do not exist.',
        'Book via Partner Academy → Pearson VUE. Reschedule/cancel: OnVUE up to 1 hour before, test center up to 48 hours before.',
        'Retake waits 14 / 30 / 90 days, at most 4 attempts in 12 months. Valid 12 months; on-time renewal is free and non-proctored.',
        'AWS parallels: hooks = guardrails, Batches = SQS/batch, scopes = IAM, escalation = DLQ.',
      ],
      terms: [
        { en: 'Practice sets', si: 'The study PDF\'s practice exam 1, the 12 official samples, and practice exam 2 (20 + 12 + 20).' },
        { en: 'Flag and move', si: 'If a question takes more than 2 minutes, flag it and move on.' },
        { en: 'OnVUE', si: 'Pearson VUE\'s online proctored delivery; you take the exam at home on webcam. Can be cancelled or rescheduled up to 1 hour before.' },
        { en: 'Renewal assessment', si: 'A free, non-proctored check on the Partner Academy that renews the credential on time. Miss it and you must retake the full exam.' },
      ],
      si: 'සති 12ක සැලැස්මට සෑම සතියකම පාඩමක් සහ පුහුණුවක් බෙදාගන්න. මුලින් exam domains සහ මුල් concepts ඉගෙනගෙන, පසුව Claude Code, prompting සහ reliability වැඩ කරන්න. Exam එක book කරන්නේ Partner Academy එකෙන් Pearson VUE එකට ගිහින්. ගෙදර ඉඳන් OnVUE වලින් කරනවා නම් පැය 1කට කලින් වෙනකම් reschedule කරන්න පුළුවන්, test center එකක නම් පැය 48කට කලින්. Fail වුණොත් පළමු වතාවට දින 14ක් ඉන්න ඕනේ, සහ හැම attempt එකකටම USD 125 fee එක ආයෙත් ගෙවන්න වෙනවා.',
    },
  ],
  quiz: [
    {
      q: 'Claude Code doesn\'t follow the team\'s testing conventions for a newly joined developer. The conventions are in a senior developer\'s ~/.claude/CLAUDE.md. Best fix?',
      options: [
        'Email that file to the new developer',
        'Move the conventions into the project-level CLAUDE.md (or .claude/rules/) and commit them to Git',
        'Make ~/.claude/CLAUDE.md bigger',
        'Create a commands array in .claude/config.json',
      ],
      answer: 1,
      why: 'The user-level file applies only to that developer and isn\'t in Git. Team standards belong in project scope. A commands array in .claude/config.json doesn\'t exist.',
    },
    {
      q: 'Terraform conventions should load only when Claude edits Terraform files. Best approach?',
      options: [
        'A Terraform section in the root CLAUDE.md',
        'A CLAUDE.md in every folder',
        'paths: ["terraform/**/*"] in .claude/rules/terraform.md',
        'Create a skill',
      ],
      answer: 2,
      why: 'A path-specific rule (paths glob) loads only when matching files are edited, which saves tokens. The root CLAUDE.md always loads; skills are manual/unreliable.',
    },
    {
      q: 'When Claude Code runs in a CI/CD pipeline, the job hangs waiting for input. Correct fix?',
      options: [
        'Set the CLAUDE_HEADLESS=true environment variable',
        'Use the claude -p (--print) flag',
        'Add the --batch flag',
        'Redirect stdin to /dev/null',
      ],
      answer: 1,
      why: '-p / --print is the non-interactive mode. CLAUDE_HEADLESS and --batch don\'t exist; /dev/null is a workaround, not the right fix.',
    },
    {
      q: 'In invoice extraction some invoices have no due_date, but the model invents a value (fabricates). Main fix?',
      options: [
        'Make the due_date field required',
        'Set temperature to 0',
        'Make due_date nullable (["string","null"]) and say to return null when it\'s missing',
        'Make the retry loop 5 times longer',
      ],
      answer: 2,
      why: 'When a required field isn\'t in the document, the model fabricates it. Making it nullable fixes the root cause.',
    },
    {
      q: '5,000 documents must be extracted overnight; results are due within 30 hours, and the Batches API can take up to 24 hours. How often should you submit batches?',
      options: [
        'Once a day',
        'Every 12 hours',
        'Every 4 hours',
        'Once a week',
      ],
      answer: 2,
      why: 'Worst case 4 + 24 = 28 hours ≤ 30. Every 12 hours gives 36, too much; once a day gives 48, too much.',
    },
    {
      q: 'Because the Batches API is 50% cheaper, a manager wants both the pre-merge code check and the overnight tech-debt report in a batch. Best answer?',
      options: [
        'Put both in a batch, with fallback logic',
        'Only the overnight report in a batch; the pre-merge check synchronous',
        'Both synchronous',
        'Pre-merge in a batch, the report synchronous',
      ],
      answer: 1,
      why: 'A batch is unsuitable for a blocking check developers are waiting on (no SLA, up to 24 hours). The overnight report tolerates latency, so batch is good for it.',
    },
    {
      q: 'Reviewing a 14-file PR in one pass gives inconsistent results: some files get depth, some none, and findings contradict each other. Best fix?',
      options: [
        'A model with a bigger context window',
        'Tell developers to make smaller PRs',
        'Per-file local passes + a separate cross-file integration pass',
        'Take a consensus of 3 runs',
      ],
      answer: 2,
      why: 'Attention dilution calls for multi-pass. A bigger context doesn\'t fix it; smaller PRs burden developers; consensus hides real bugs.',
    },
    {
      q: 'After summarising a long support chat, the customer\'s $89.40 refund request and the delivery date were lost. Right approach?',
      options: [
        'Make the summary even shorter',
        'Put a case facts block (amount, dates, IDs, status), unsummarized, at the top of every prompt',
        'A model with a bigger context window',
        'Don\'t send the conversation history (the API is stateful)',
      ],
      answer: 1,
      why: 'Progressive summarization blurs numbers and dates. The API is stateless, so you must send the history, together with the case facts block.',
    },
    {
      q: 'In a research agent, a subagent timed out on its main source. What is the best report to send the coordinator?',
      options: [
        '"No results found" (empty success)',
        '"Search unavailable" (generic)',
        'Failure type, attempted query, partial results, alternatives (structured error)',
        'Stop the whole workflow and start again',
      ],
      answer: 2,
      why: 'Structured error context lets the coordinator recover. An empty success hides the error; a generic message has no context; stopping the workflow is unnecessary.',
    },
    {
      q: 'An extraction pipeline has 97% overall accuracy. What is the best first step before reducing human review?',
      options: [
        'Stop review now',
        'Use only uncalibrated self-reported confidence',
        'Analyse accuracy by document type and field, and take a stratified random sample including high-confidence items',
        'Add sentiment analysis',
      ],
      answer: 2,
      why: '97% overall can hide weak segments such as handwritten receipts. Looking by type/field and stratified sampling (including high-confidence items) is the right step.',
    },
  ],
}
