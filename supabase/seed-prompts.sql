-- AIO starter prompts (24 rows). Run in Supabase > SQL Editor.
-- Inserts data only. It does not change the table, RLS or any policy.
-- Safe to re-run: it inserts only when the table is completely empty, so it never creates duplicates.
insert into public.prompts (title, category, description, prompt_text)
select v.* from (values
  ($p$Rewrite for clarity$p$, $p$Writing$p$, $p$Make a draft shorter and easier to read.$p$, $p$Rewrite the text below so it is clear, concise and easy to read. Keep the meaning and my voice. Remove filler words and split long sentences.

Text:
[PASTE TEXT]$p$),
  ($p$Professional email$p$, $p$Writing$p$, $p$Draft a polite, direct email.$p$, $p$Write a professional email to [RECIPIENT] about [TOPIC]. Goal: [WHAT YOU WANT THEM TO DO]. Tone: [friendly / formal]. Keep it under 120 words and end with a clear next step.$p$),
  ($p$Blog post outline$p$, $p$Writing$p$, $p$Structure an article before writing it.$p$, $p$Create a detailed outline for a blog post titled "[TITLE]" for [AUDIENCE]. Include a hook, 5 to 7 sections with key points, and a closing call to action.$p$),
  ($p$Proofread and explain$p$, $p$Writing$p$, $p$Fix mistakes and learn from them.$p$, $p$Proofread the text below. Show the corrected version first, then list each change with a one-line reason.

Text:
[PASTE TEXT]$p$),
  ($p$Explain this code$p$, $p$Coding$p$, $p$Understand unfamiliar code.$p$, $p$Explain what the following [LANGUAGE] code does, step by step, as if I am a beginner. Then point out any bugs or risky parts.

Code:
[PASTE CODE]$p$),
  ($p$Debug an error$p$, $p$Coding$p$, $p$Find the cause of an error message.$p$, $p$I get this error in [LANGUAGE/FRAMEWORK]:
[ERROR MESSAGE]

Relevant code:
[CODE]

Explain the most likely cause, then give the smallest fix and why it works.$p$),
  ($p$Code review$p$, $p$Coding$p$, $p$Get a structured review.$p$, $p$Review this [LANGUAGE] code for correctness, readability, security and performance. List issues by severity and suggest concrete improvements.

[PASTE CODE]$p$),
  ($p$Write unit tests$p$, $p$Coding$p$, $p$Cover normal and edge cases.$p$, $p$Write unit tests for the function below using [TEST FRAMEWORK]. Cover normal cases, edge cases and invalid input. Explain what each test checks.

[PASTE FUNCTION]$p$),
  ($p$Explain like I'm new$p$, $p$Study$p$, $p$Plain-language explanations.$p$, $p$Explain [TOPIC] to someone new to it. Use simple words, one real-life analogy and a short example. Then give me 3 questions to check my understanding.$p$),
  ($p$Study plan$p$, $p$Study$p$, $p$Turn a goal into a schedule.$p$, $p$Create a [NUMBER]-week study plan to learn [SUBJECT]. I can study [HOURS] hours per week. Include weekly goals, practice tasks and a final mini project.$p$),
  ($p$Quiz me$p$, $p$Study$p$, $p$Active recall practice.$p$, $p$Quiz me on [TOPIC] with 10 questions that increase in difficulty. Ask one at a time, wait for my answer, then tell me if I am right and explain.$p$),
  ($p$Summarise lecture notes$p$, $p$Study$p$, $p$Condense notes into key points.$p$, $p$Turn my notes below into a one-page summary: key ideas, definitions, and 5 likely exam questions with short answers.

Notes:
[PASTE NOTES]$p$),
  ($p$Product description$p$, $p$Business$p$, $p$Clear, honest marketing copy.$p$, $p$Write a product description for [PRODUCT] aimed at [AUDIENCE]. Include 3 benefits, one short paragraph and a call to action. Do not exaggerate or invent features.$p$),
  ($p$SWOT analysis$p$, $p$Business$p$, $p$Quick strategic overview.$p$, $p$Create a SWOT analysis for [BUSINESS/IDEA] in [MARKET]. Give 4 points for each quadrant and finish with 3 recommended next actions.$p$),
  ($p$Meeting agenda$p$, $p$Business$p$, $p$Run shorter, sharper meetings.$p$, $p$Create a [DURATION]-minute meeting agenda for [TOPIC] with [PEOPLE]. Include goals, time per item, owners and the decisions needed.$p$),
  ($p$Client proposal outline$p$, $p$Business$p$, $p$Structure a proposal.$p$, $p$Draft an outline for a client proposal for [SERVICE] for [CLIENT TYPE]. Include scope, deliverables, timeline, pricing structure and next steps.$p$),
  ($p$Brainstorm ideas$p$, $p$Creative$p$, $p$Generate many options fast.$p$, $p$Give me 15 distinct ideas for [PROJECT/THEME]. Mix safe and unusual ones. For each, add a one-line description and what makes it different.$p$),
  ($p$Video script$p$, $p$Creative$p$, $p$Short-form video structure.$p$, $p$Write a [LENGTH]-second video script about [TOPIC] for [PLATFORM]. Start with a strong hook, keep scenes short, and include on-screen text and a closing call to action.$p$),
  ($p$Brand voice$p$, $p$Creative$p$, $p$Define how a brand sounds.$p$, $p$Describe a brand voice for [BRAND] that serves [AUDIENCE]. Give 5 voice traits, do and don't examples, and 3 sample taglines.$p$),
  ($p$Colour palette idea$p$, $p$Creative$p$, $p$Get a palette with reasons.$p$, $p$Suggest a colour palette for [PROJECT] with a [MOOD] feel. Give 5 colours with hex codes, their roles (background, text, accent) and a contrast warning if any pair is hard to read.$p$),
  ($p$Prioritise my tasks$p$, $p$Productivity$p$, $p$Decide what to do first.$p$, $p$Here is my task list with deadlines:
[TASKS]

Sort them by priority using urgency and impact. Explain the order and suggest what I can drop or delegate.$p$),
  ($p$Plan my day$p$, $p$Productivity$p$, $p$Turn goals into time blocks.$p$, $p$Plan my day from [START] to [END]. Fixed events: [EVENTS]. Goals: [GOALS]. Build time blocks with short breaks and a buffer for surprises.$p$),
  ($p$Break down a project$p$, $p$Productivity$p$, $p$Make a big goal doable.$p$, $p$Break the project "[PROJECT]" into milestones and small tasks I can finish in under 2 hours each. Mark dependencies and the first three tasks to start with.$p$),
  ($p$Decision helper$p$, $p$Productivity$p$, $p$Compare options clearly.$p$, $p$Help me decide between [OPTION A] and [OPTION B]. My priorities: [PRIORITIES]. Compare them in a table, point out risks, and tell me what extra information would change the answer.$p$)
) as v(title, category, description, prompt_text)
where not exists (select 1 from public.prompts);
