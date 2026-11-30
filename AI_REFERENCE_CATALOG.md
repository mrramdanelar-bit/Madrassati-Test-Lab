# External AI Reference: Awesome AI Apps

Reference repository: https://github.com/Arindam200/awesome-ai-apps
Reviewed: 2026-11-30

## Purpose
Use this repository as a technical discovery catalogue for future improvements. It contains runnable examples across starter agents, simple agents, voice agents, MCP, memory, RAG/OCR, advanced agents, and fine-tuning. It is a reference, not a dependency to add wholesale.

## Project mapping

### Madrassati-DZ
Potential references:
- Coding Harness Starter: planning, approval-gated edits, fixed tests, bounded review.
- PR Review Agent / Multi-Agent Coding Harness: review and test-loop ideas.
- Secure Database MCP Agent: least-privilege access and per-user data isolation concepts.
- Human-in-the-Loop Agent: require human confirmation for consequential actions.

Priority: reliability, role-based access, Firestore rules, teacher absence submission, and regression tests. Preserve the production Firebase project and production data. Use Madrassati-Test-Lab first for isolated tests.

### NOQTATI-Android
Potential references:
- Gemma 3 Document OCR and NVIDIA Nemotron Document OCR: image/document extraction approaches.
- Image-Aware PDF RAG: page-aware extraction from PDFs and visual documents.
- Trustworthy RAG: evidence checks and explicit handling of uncertain results.

Priority: improve OCR on photographed grade sheets, validate extracted student names against the actual class roster, validate score bounds, and require teacher review before saving. Do not silently accept uncertain OCR output.

## Mandatory review before adopting code
1. Read the exact project README and setup instructions.
2. Inspect its license and the licenses of important dependencies/model weights separately; do not assume the repository's top-level license covers every external asset.
3. Check secrets, API costs, data residency/privacy, Android/web compatibility, and whether a cloud service is required.
4. Run in an isolated branch or test environment with synthetic data.
5. Add deterministic tests and regression tests; record results.
6. Only then propose a small, reviewable change to a production project. Never expose API keys or copy real student/health/personal data into demos.

## Working rules for this account
- Keep Madrassati-DZ production separate from Madrassati-Test-Lab.
- Do not modify production Firebase rules/data as part of exploratory testing.
- Preserve existing working features and user data.
- Prefer complete copy-ready instructions when the user must perform a manual step.
- Report what was actually tested; never describe an unrun test as passed.

## Upstream catalogue
https://github.com/Arindam200/awesome-ai-apps


## Current Madrassati-DZ requirements and test backlog (2026-11-30)
- The teacher, not the director, submits student absences.
- Attendance defaults to present; the teacher records an absence only when needed.
- Keep a distinct late-arrival status (تأخر), not just present/absent.
- Reduce oversized buttons and make the attendance interaction clear and compact.
- Verify that absence records appear correctly in both the teacher and director views, with correct permissions.
- The independent test lab previously reported 4/5 tests passing; the remaining failure was traced to an incorrect test identifier. A corrected rerun was not yet confirmed. Re-run and verify before promoting any related rule or UI change.


## External AI Engineering curriculum: AI Engineering from Scratch

Reference repository: https://github.com/rohitg00/ai-engineering-from-scratch
Reviewed: 2026-11-30
License stated by upstream: MIT
Upstream README snapshot: 542 lessons across 20 phases, covering Python, TypeScript, Rust, Julia, and Go. Verify the current upstream README and individual lesson/dependency licenses again before adopting anything.

### Relevant learning and implementation areas
- Retrieval Evaluation Lab: ranking metrics, per-query regression checks, and evidence-quality evaluation. Useful when improving retrieval or document search; metrics alone do not prove factual correctness.
- Agent Trace Debugger: parsing agent traces, validating parent/child spans, measuring timing and token usage, and producing inspectable reports.
- Tool Call Firewall: role/path checks and single-use approval receipts for sensitive tool operations. Treat it as a learning example, not a complete production security boundary.
- Curriculum phases on APIs, data management, debugging, RAG, agents, evaluation, and deployment can guide implementation and review.

### Project mapping
#### Madrassati-DZ
Use the curriculum as an engineering reference for:
- role-based authorization and least-privilege tool/database access;
- traceable workflows and debugging of multi-step operations;
- regression tests for attendance, permissions, and teacher/director views;
- safe approval gates for any consequential administrative action.

Keep the teacher as the actor who records absences; present remains the default, with late arrival represented distinctly. Do not replace the existing Firebase architecture merely to follow a lesson.

#### NOQTATI-Android
Use relevant lessons as references for:
- evaluating OCR/extraction results against the real class roster;
- retrieval and evidence evaluation if document search is introduced;
- traceable AI processing and clear review of uncertain results;
- validating score ranges and requiring teacher confirmation before saving.

Do not send real student records to external demos or services without an explicit privacy and security review.

### Adoption rule
This is primarily a curriculum and implementation-pattern reference, not a ready-made Android application or dependency bundle. Prefer learning from a narrowly relevant lesson, reproducing its behavior with synthetic data, and writing project-specific tests before adapting any code. Review dependency licenses, API costs, secrets handling, data privacy, and platform compatibility separately.
