# Hackathon project: AI in Education

A student-facing personal financial literacy website for high school and college students (reading level about grade 9 to 12), with an AI chatbot.

## What it is

- **Website:** article topics on personal finance, a calculator, comparisons, and a trust block. Layout is inspired by dwell.au (large headlines, scroll sections) and wise.com (calculator, comparisons, trust block).
- **Chatbot:** answers questions using site articles and allowlisted web sources, and links users to the most useful article. Has two modes: Answer and Tutor, switchable with a toggle.
- **Scope limits:** no personal financial, tax or investment advice. Every answer carries a short disclaimer. No user accounts in the MVP; chat history lives in the browser session only.

## Stack

- TypeScript, Node.js
- Supabase (data)
- Gemini free API (models, grounding and RAG)

## Status

Planning. Currently drafting articles in Notion, along with a website outline there too.

## Repo layout

- `docs/` project notes and content guidelines
- `content/articles/` article drafts (markdown)
