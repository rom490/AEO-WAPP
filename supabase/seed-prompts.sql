-- AIO starter prompts (54 rows). Run in Supabase > SQL Editor.
-- Data only: no schema, RLS or policy changes. Safe to re-run: it inserts only when the table is empty.
insert into public.prompts (title, category, description, prompt_text)
select v.* from (values
  ($p$Professional email from rough notes$p$, $p$Writing$p$, $p$Turn bullet points into a polished email.$p$, $p$Act as a professional business writer. Write an email to [RECIPIENT AND ROLE] about [TOPIC].

My rough notes:
[PASTE NOTES]

Goal of the email: [WHAT I WANT THEM TO DO]
Tone: [friendly / formal / firm but polite]
Length: under [120] words.

Give me: 1) three subject line options, 2) the email body with a clear request and deadline, 3) one line I can use as a polite follow-up if they do not reply.$p$),
  ($p$Reply to a difficult email$p$, $p$Writing$p$, $p$Respond calmly to a complaint or tense message.$p$, $p$Here is an email I received:
[PASTE EMAIL]

My situation: [WHAT REALLY HAPPENED]
What I want to achieve: [OUTCOME, e.g. keep the client / set a boundary]

Write a calm, respectful reply that acknowledges their concern, explains my side briefly without blaming, and proposes a clear next step. Give two versions: one short (under 80 words) and one detailed.$p$),
  ($p$Resume bullet points that show impact$p$, $p$Writing$p$, $p$Rewrite weak resume lines with results.$p$, $p$Improve the resume bullet points below for a [JOB TITLE] application.

Current bullets:
[PASTE BULLETS]

Rewrite each one using the pattern: strong action verb + what I did + measurable result. If I did not give numbers, add [bracketed placeholders] I can fill in honestly; do not invent facts. Keep each bullet under 25 words and show the old and new version side by side in a table.$p$),
  ($p$Tailored cover letter$p$, $p$Writing$p$, $p$Write a cover letter that matches a job post.$p$, $p$Write a one-page cover letter for the role of [JOB TITLE] at [COMPANY].

Job description:
[PASTE JOB POST]

My background: [YOUR SKILLS, PROJECTS, EDUCATION]

Structure: strong opening that names the role, two short paragraphs matching my experience to their top requirements, and a confident closing. Use a [warm / formal] tone and only facts from my background. Avoid cliches like "passionate team player".$p$),
  ($p$Blog post from an outline$p$, $p$Writing$p$, $p$Draft a full article with a clear structure.$p$, $p$Write a blog post titled "[TITLE]" for [AUDIENCE] who want to [GOAL].

Target length: [800] words. Tone: [conversational / expert].
Main points to cover: [POINT 1], [POINT 2], [POINT 3].

Include a hook in the first two sentences, short paragraphs, descriptive subheadings, one real-life example, and a closing call to action. End with 3 alternative headlines and a 150-character meta description.$p$),
  ($p$Rewrite for clarity and tone$p$, $p$Writing$p$, $p$Make any text clearer and more natural.$p$, $p$Rewrite the text below so it is clear, concise and easy to read for [AUDIENCE].

Text:
[PASTE TEXT]

Rules: keep my meaning and voice, remove filler words, split sentences longer than 25 words, and use active voice. Give the rewritten version first, then a short list of the 5 biggest changes and why you made them.$p$),
  ($p$Proofread and teach me why$p$, $p$Writing$p$, $p$Fix grammar and learn from each mistake.$p$, $p$Proofread the text below for grammar, spelling, punctuation and word choice.

Text:
[PASTE TEXT]

Output format: 1) the corrected text, 2) a table with columns Original | Correction | Rule or reason (one line each), 3) the two mistakes I make most often and a simple tip to avoid each.$p$),
  ($p$Instagram caption set$p$, $p$Writing$p$, $p$Captions with hooks, hashtags and a call to action.$p$, $p$Write 5 Instagram captions for a post about [TOPIC] for [BRAND OR PERSONAL ACCOUNT] aimed at [AUDIENCE].

Tone: [funny / inspiring / professional]. Each caption needs: a scroll-stopping first line, 2 to 3 short lines of value, a call to action, and 5 relevant hashtags (mix of popular and niche). Keep each under 150 words and do not use more than 2 emojis.$p$),
  ($p$LinkedIn post that sounds human$p$, $p$Writing$p$, $p$Share an experience or lesson professionally.$p$, $p$Write a LinkedIn post about [EXPERIENCE OR LESSON] for [AUDIENCE, e.g. recruiters, fellow students].

Structure: a one-line hook, a short story in 4 to 6 short lines, the lesson in one sentence, and a closing question that invites comments. Under 200 words, no buzzwords, first person, and no more than 3 hashtags at the end.$p$),
  ($p$Generate a working function$p$, $p$Coding$p$, $p$Get clean, commented code for a specific task.$p$, $p$Write a [LANGUAGE] function that [WHAT IT SHOULD DO].

Inputs: [INPUTS WITH TYPES]
Output: [EXPECTED OUTPUT]
Constraints: [e.g. no external libraries, must handle empty input]

Give me: 1) the code with short comments, 2) two example calls with expected results, 3) the time complexity, and 4) edge cases I should test.$p$),
  ($p$Explain code line by line$p$, $p$Coding$p$, $p$Understand code you did not write.$p$, $p$Explain the following [LANGUAGE] code to a beginner.

[PASTE CODE]

First give a 2-sentence summary of what it does. Then explain it block by block in plain language, defining any technical terms. Finish with potential bugs or bad practices and how to fix them.$p$),
  ($p$Debug an error message$p$, $p$Coding$p$, $p$Find the real cause and the smallest fix.$p$, $p$I am getting this error in [LANGUAGE / FRAMEWORK, version]:
[PASTE FULL ERROR AND STACK TRACE]

Relevant code:
[PASTE CODE]

What I expected: [EXPECTED]
What happens: [ACTUAL]
What I already tried: [ATTEMPTS]

Explain the most likely cause, give the smallest fix with corrected code, explain why it works, and list 2 other possible causes if the fix does not solve it.$p$),
  ($p$Code review like a senior developer$p$, $p$Coding$p$, $p$Get a structured review with priorities.$p$, $p$Review this [LANGUAGE] code as a senior developer.

[PASTE CODE]

Check for: correctness, readability, security issues, performance and missing error handling. Format the answer as a table with columns Severity (high / medium / low) | Problem | Suggested fix. End with the three improvements that matter most and a cleaned-up version of the riskiest part.$p$),
  ($p$Plan a project step by step$p$, $p$Coding$p$, $p$Turn an idea into milestones and tasks.$p$, $p$I want to build [PROJECT IDEA] using [TECH STACK]. My level: [beginner / intermediate]. I can work [HOURS] hours per week.

Create a project plan with: the minimum viable version (what to build first), a feature list split into must-have and nice-to-have, a folder structure, milestones with estimated time, and the first 5 small tasks I can start today. Warn me about common mistakes in this kind of project.$p$),
  ($p$Write unit tests$p$, $p$Coding$p$, $p$Cover normal, edge and error cases.$p$, $p$Write unit tests for this [LANGUAGE] code using [TEST FRAMEWORK].

[PASTE CODE]

Cover normal cases, edge cases (empty, very large, wrong type) and error handling. Name each test clearly, add a one-line comment saying what it proves, and tell me which behavior is still untested.$p$),
  ($p$Refactor messy code$p$, $p$Coding$p$, $p$Make code simpler without changing behavior.$p$, $p$Refactor the following [LANGUAGE] code to be cleaner and easier to maintain without changing its behavior.

[PASTE CODE]

Show the refactored code, then a list of what you changed (naming, duplication, function size, etc.) and why. Point out anything you were unsure about so I can check it.$p$),
  ($p$Learn a concept with exercises$p$, $p$Coding$p$, $p$Practice a programming topic hands-on.$p$, $p$Teach me [PROGRAMMING CONCEPT, e.g. recursion] in [LANGUAGE]. I am a [beginner].

Explain it with a real-life analogy, show one simple example and one realistic example, then give me 3 practice exercises of increasing difficulty. Do not show the solutions until I ask, and tell me what to do if I get stuck.$p$),
  ($p$SQL query helper$p$, $p$Coding$p$, $p$Write and explain a database query.$p$, $p$I use [DATABASE, e.g. PostgreSQL] with these tables:
[PASTE TABLE NAMES AND COLUMNS]

Write a SQL query that [WHAT I WANT TO FIND]. Explain each clause in plain language, mention how to make it faster (indexes), and show what the result columns will look like. Also warn me if my request could be unsafe, such as building queries from user input.$p$),
  ($p$Explain a topic simply$p$, $p$Study$p$, $p$Understand something hard from scratch.$p$, $p$Explain [TOPIC] to me as if I am a [beginner / first-year student]. Start with a one-sentence definition, then a real-life analogy, then the key ideas in 5 bullet points, then one worked example. Finish with 3 questions to test my understanding and the most common misconceptions about this topic.$p$),
  ($p$Personalised study plan$p$, $p$Study$p$, $p$A week-by-week schedule that fits your time.$p$, $p$Create a [NUMBER]-week study plan for [SUBJECT / EXAM]. My exam or goal date: [DATE]. I can study [HOURS] hours per day on [DAYS]. My current level: [LEVEL]. My weak areas: [WEAK TOPICS].

Give me a table with Week | Topics | Daily tasks | Practice | Review. Include revision weeks, one full mock test, and rest days. Keep it realistic.$p$),
  ($p$Exam revision summary$p$, $p$Study$p$, $p$One-page notes with likely questions.$p$, $p$Turn the notes below into exam revision material for [SUBJECT].

[PASTE NOTES]

Give me: a one-page summary of key ideas, a glossary of important terms, 5 formulas or facts to memorise with a memory trick for each, and 8 likely exam questions with short model answers.$p$),
  ($p$Practice quiz with feedback$p$, $p$Study$p$, $p$Be quizzed one question at a time.$p$, $p$Quiz me on [TOPIC] at [difficulty level]. Ask 10 questions, one at a time, mixing multiple-choice and short-answer. Wait for my answer before continuing. After each answer, tell me if I am right, explain the correct answer briefly, and adjust the next question's difficulty. At the end, give my score and a list of topics to revise.$p$),
  ($p$Learning roadmap for a new skill$p$, $p$Study$p$, $p$Know what to learn first, next and last.$p$, $p$Create a learning roadmap for becoming job-ready in [SKILL / CAREER, e.g. cybersecurity analyst]. I am starting from [CURRENT LEVEL] and can study [HOURS] hours per week.

Give stages (Beginner, Intermediate, Advanced) with the topics in each, a free resource type for each topic, 3 portfolio projects, and how to tell I am ready to move to the next stage. Estimate time per stage honestly.$p$),
  ($p$Flashcards from my notes$p$, $p$Study$p$, $p$Create active-recall flashcards.$p$, $p$Create [20] flashcards from the notes below. Format as a table with Question | Answer. Keep questions specific, answers under 25 words, and include a mix of definitions, why/how questions and examples.

Notes:
[PASTE NOTES]$p$),
  ($p$Essay or assignment outline$p$, $p$Study$p$, $p$Structure a strong answer before writing.$p$, $p$Help me plan an essay on "[ESSAY QUESTION]" for [COURSE / LEVEL]. Word limit: [NUMBER].

Give me a thesis statement, an outline with a topic sentence and evidence idea for each paragraph, counter-arguments to address, and a conclusion plan. Do not write the essay; I will write it myself.$p$),
  ($p$Compare two concepts$p$, $p$Study$p$, $p$Understand the difference clearly.$p$, $p$Compare [CONCEPT A] and [CONCEPT B]. Give a table with Definition | How it works | Advantages | Disadvantages | When to use | Example. Then explain in 3 sentences how to remember the difference, and give one exam-style question that tests it.$p$),
  ($p$Fix my study habits$p$, $p$Study$p$, $p$Practical changes based on my situation.$p$, $p$My situation: I study [SUBJECT] and my main problems are [e.g. procrastination, forgetting, phone distraction]. My daily schedule: [SCHEDULE].

Suggest a realistic weekly routine using proven methods such as spaced repetition and the Pomodoro technique, explain how each method works in 2 lines, and give me a 7-day challenge to start building the habit.$p$),
  ($p$One-page business plan$p$, $p$Business$p$, $p$Clarify an idea before you invest time.$p$, $p$Create a one-page business plan for [BUSINESS IDEA] in [CITY / MARKET].

Include: the problem, the target customer, the solution, how it makes money (pricing), main costs, 3 competitors, my unique advantage, a 90-day launch plan, and the biggest risks with ways to reduce them. Use short bullet points and flag any assumptions I must verify.$p$),
  ($p$Market research summary$p$, $p$Business$p$, $p$Understand customers and competitors.$p$, $p$Act as a market research analyst. Research the market for [PRODUCT / SERVICE] aimed at [TARGET CUSTOMER] in [REGION].

Give: market size drivers (without inventing exact numbers), customer segments with their needs, 5 competitors with strengths and weaknesses in a table, pricing patterns, trends, and 5 questions I should ask real customers. Mark anything that needs checking against a real source.$p$),
  ($p$Marketing strategy for 30 days$p$, $p$Business$p$, $p$A practical, low-budget plan.$p$, $p$Create a 30-day marketing plan for [BUSINESS / PRODUCT] with a budget of [AMOUNT]. Target audience: [AUDIENCE]. Main goal: [e.g. 50 leads, 100 followers who buy].

Give a week-by-week table with Channel | Action | Content idea | Metric to track. Prefer free and low-cost channels, explain why you chose them, and list the 3 metrics that show whether it is working.$p$),
  ($p$Customer reply templates$p$, $p$Business$p$, $p$Handle common customer messages well.$p$, $p$I run [BUSINESS TYPE]. Write reply templates for these customer situations: a pricing question, a complaint about [PROBLEM], a refund request, a delayed order, and a thank-you after purchase.

Tone: [friendly and professional]. Each template should be under 100 words, include [placeholders] for names and details, and end with a clear next step.$p$),
  ($p$Product or service description$p$, $p$Business$p$, $p$Clear, honest sales copy.$p$, $p$Write a product description for [PRODUCT / SERVICE] aimed at [CUSTOMER TYPE]. Key features: [FEATURES]. Price: [PRICE].

Include a headline, a 2-sentence opening about the customer's problem, 3 benefits (not just features), a short FAQ with 3 questions, and a call to action. Do not exaggerate or invent claims.$p$),
  ($p$SWOT and next actions$p$, $p$Business$p$, $p$Turn analysis into decisions.$p$, $p$Create a SWOT analysis for [BUSINESS / IDEA] in [MARKET]. Give 4 specific points for each quadrant, not generic statements. Then pick the 3 most important insights and turn them into concrete actions for the next 30 days with an owner placeholder and a success measure for each.$p$),
  ($p$Freelance proposal$p$, $p$Business$p$, $p$Win clients with a clear proposal.$p$, $p$Write a freelance proposal for [CLIENT TYPE] who needs [SERVICE, e.g. a website, video editing]. Project details: [DETAILS]. My experience: [RELEVANT WORK].

Include: understanding of their problem, scope and deliverables, timeline, pricing with 2 package options, what I need from them, and next steps. Keep it under one page and confident, not pushy.$p$),
  ($p$Meeting agenda and notes$p$, $p$Business$p$, $p$Run shorter, more useful meetings.$p$, $p$Create a [DURATION]-minute meeting agenda for [TOPIC] with [ATTENDEES]. Include the meeting goal, time per item, who leads each item, and the decisions needed. Then give me a template to record notes with sections for Decisions, Action items (owner and deadline) and Open questions.$p$),
  ($p$Pricing strategy helper$p$, $p$Business$p$, $p$Choose a price you can defend.$p$, $p$Help me decide the price for [PRODUCT / SERVICE]. My costs: [COSTS]. Competitor prices: [PRICES]. My target customer: [CUSTOMER]. My goal: [e.g. profit, fast growth].

Explain 3 pricing approaches, calculate the minimum price I need to break even if I give the numbers, recommend one with reasons, and suggest a small experiment to test it.$p$),
  ($p$Brand identity starter$p$, $p$Creative$p$, $p$Name, voice and visual direction.$p$, $p$I am starting [BRAND TYPE] for [AUDIENCE]. Values: [VALUES]. Style I like: [REFERENCES].

Give me: 10 name ideas with a note on each, a 1-sentence brand promise, 5 brand voice traits with do and don't examples, a colour palette with hex codes and where to use each colour, a font pairing idea, and 3 tagline options.$p$),
  ($p$Logo concept directions$p$, $p$Creative$p$, $p$Three clearly different logo ideas.$p$, $p$Suggest 3 different logo concept directions for [BRAND NAME], a [BUSINESS TYPE] for [AUDIENCE]. For each: the idea and symbolism, style (wordmark / icon / emblem), colours, font style, where it works best, and one risk. Then tell me which concept suits [e.g. small social media avatars] and why.$p$),
  ($p$Reel or short video script$p$, $p$Creative$p$, $p$A hook-first script with shots.$p$, $p$Write a [30]-second Instagram Reel script about [TOPIC] for [AUDIENCE]. Format as a table with Time | Visual / shot | On-screen text | Voiceover. Start with a hook in the first 2 seconds, keep scenes under 4 seconds, and end with a call to action. Suggest music mood and 3 caption options.$p$),
  ($p$YouTube thumbnail concepts$p$, $p$Creative$p$, $p$Ideas that earn the click.$p$, $p$My YouTube video is titled "[VIDEO TITLE]" for [AUDIENCE]. Give me 5 thumbnail concepts. For each describe: the main image, facial expression or object, 3 to 4 words of text maximum, colour contrast, and why it creates curiosity. Add 3 better title options and warn me against misleading clickbait.$p$),
  ($p$Video editing plan$p$, $p$Creative$p$, $p$Structure an edit before opening the software.$p$, $p$I am editing a [LENGTH] video about [TOPIC] in [SOFTWARE, e.g. DaVinci Resolve / CapCut]. My footage: [DESCRIPTION].

Give me an editing plan: the story structure, pacing for each section, where to use cuts, transitions and text, suggested sound design and music approach, colour grading mood, and export settings for [PLATFORM].$p$),
  ($p$Poster or social post design brief$p$, $p$Creative$p$, $p$A clear brief for any design.$p$, $p$Create a design brief for a [POSTER / INSTAGRAM POST] for [EVENT OR OFFER]. Audience: [AUDIENCE]. Include: the one message, headline and supporting text, layout idea (what goes where), colour palette and font style, image suggestions, and a checklist to confirm readability on a phone. Offer 2 alternative layouts.$p$),
  ($p$Motion graphics idea list$p$, $p$Creative$p$, $p$Ideas for text animation and transitions.$p$, $p$Give me 10 motion graphics ideas for a [DURATION] [intro / title / lower third] for [BRAND OR VIDEO]. For each describe the animation, the easing feel, the colours, and how to build it in [After Effects / Alight Motion / CapCut] using keyframes. Mark which 3 are best for a beginner.$p$),
  ($p$Creative brainstorm engine$p$, $p$Creative$p$, $p$Many ideas, then the best three.$p$, $p$Brainstorm 15 original ideas for [PROJECT OR THEME] for [AUDIENCE]. Mix safe and bold ideas. For each: a title, a one-line description, and what makes it different. Then rank your top 3 by how easy they are to start and explain how I could test each one this week.$p$),
  ($p$Content calendar for a creator$p$, $p$Creative$p$, $p$Never run out of post ideas.$p$, $p$Create a 4-week content calendar for a [NICHE] creator on [PLATFORMS]. I can post [NUMBER] times per week. Give a table with Day | Format | Topic | Hook | Call to action. Balance education, entertainment and promotion, and include 4 repeatable content series.$p$),
  ($p$Plan my day$p$, $p$Productivity$p$, $p$Time blocks around real commitments.$p$, $p$Plan my day from [START TIME] to [END TIME]. Fixed events: [EVENTS WITH TIMES]. Tasks I want done: [TASKS WITH ESTIMATED TIME]. My energy is highest in the [morning / evening].

Give a time-blocked schedule with short breaks, a 30-minute buffer for surprises, my 3 must-do tasks highlighted, and what to drop if I run late.$p$),
  ($p$Prioritise my task list$p$, $p$Productivity$p$, $p$Decide what to do first.$p$, $p$Here is my task list with deadlines:
[TASKS AND DEADLINES]

Sort them using the Eisenhower matrix (urgent / important). Show a table with Task | Category | Why | When to do it. Tell me what to delegate, postpone or delete, and the single first task to start now.$p$),
  ($p$SMART goal builder$p$, $p$Productivity$p$, $p$Turn a vague goal into a plan.$p$, $p$My goal: [GOAL]. My deadline: [DATE]. My current situation: [CURRENT LEVEL]. Time available: [HOURS PER WEEK].

Rewrite it as a SMART goal, break it into monthly milestones and weekly actions, list possible obstacles with solutions, and give me a simple way to track progress every Sunday.$p$),
  ($p$Weekly review template$p$, $p$Productivity$p$, $p$Reflect and plan the next week.$p$, $p$Guide me through a 15-minute weekly review. Ask me one question at a time about: what I finished, what I did not finish and why, what drained or energised me, and my top 3 priorities for next week. After my answers, summarise the lessons and write next week's plan in a short checklist.$p$),
  ($p$Organise my research$p$, $p$Productivity$p$, $p$Turn scattered notes into a clear structure.$p$, $p$I am researching [TOPIC] for [PURPOSE]. Here are my raw notes and links:
[PASTE NOTES]

Group them into themes, remove duplicates, summarise each theme in 2 to 3 sentences, list contradictions or gaps, and suggest 5 next questions to research. Present it as a structured outline I can paste into my notes app.$p$),
  ($p$Improve a repeated workflow$p$, $p$Productivity$p$, $p$Find steps to remove or automate.$p$, $p$Here is how I currently do [REPEATED TASK], step by step:
[DESCRIBE STEPS AND TIME EACH TAKES]

Find steps that can be removed, combined, templated or automated with free tools. Give a new, shorter workflow, estimate the time saved, and list a checklist to follow the first week so the new habit sticks.$p$),
  ($p$Break a big project into tasks$p$, $p$Productivity$p$, $p$Make a large goal doable.$p$, $p$Break the project "[PROJECT]" into milestones and small tasks that each take under 2 hours. Mark dependencies, give a realistic order, estimate total time, and highlight the first three tasks to start today. Deadline: [DATE].$p$),
  ($p$Decision helper$p$, $p$Productivity$p$, $p$Compare options clearly.$p$, $p$Help me decide between [OPTION A] and [OPTION B]. My priorities in order: [PRIORITIES]. Constraints: [BUDGET / TIME].

Compare them in a table against my priorities, explain the risks of each, tell me what extra information would change your answer, and suggest a low-risk way to test the choice first.$p$),
  ($p$Beat procrastination$p$, $p$Productivity$p$, $p$A tiny first step and a plan.$p$, $p$I keep delaying [TASK]. The reasons I think I am avoiding it: [REASONS]. Give me a 5-minute starter step, a way to make the task less overwhelming, a focus session plan (e.g. 25 minutes work, 5 minutes break), and a reward system. Keep it kind and practical.$p$)
) as v(title, category, description, prompt_text)
where not exists (select 1 from public.prompts);
