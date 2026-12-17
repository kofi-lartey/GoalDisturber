// A start date more than 30 days in the past means the user meant next year.
export function resolveStartDate(startMonth, startDay, now = new Date()) {
  const month = typeof startMonth === 'number' ? startMonth : now.getMonth()
  const day = typeof startDay === 'number' ? startDay : now.getDate()
  const date = new Date(now.getFullYear(), month, day)
  if (now - date > 30 * 24 * 60 * 60 * 1000) date.setFullYear(date.getFullYear() + 1)
  return date
}

export function buildPrompt({
  goalTitle = '',
  category = '',
  duration = 6,
  level = 'Beginner',
  context = '',
  outcome = '',
  startMonth,
  startDay,
  fromMonth,
  toMonth,
}) {
  const effectiveFrom = fromMonth ?? 1
  const effectiveTo = toMonth ?? duration
  const from = effectiveFrom
  const to = effectiveTo
  const now = new Date()
  const year = now.getFullYear()
  const start = resolveStartDate(startMonth, startDay, now)
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const scope = from === 1 && to === duration
    ? `Produce the complete plan from start to finish: write ALL ${duration} months in full, every month's four weeks, weekly quiz, monthly quiz, climax task, and reward, with no month left as a stub.`
    : `This is part of a ${duration}-month plan. First list the goal and the MONTH GOAL for ALL ${duration} months as a roadmap, then detail ONLY ${from === to ? `month ${from}` : `months ${from} to ${to}`} in full (its four weeks and quizzes). Do not write the full weeks for the other months yet; they will be requested one at a time.`

  return `You are an expert coach and curriculum designer in the field of this goal. Build a practical learning plan that takes me from my starting point to my finish line.

MY PROFILE
Goal: ${goalTitle.trim() || 'your goal'}
Category: ${category || 'Not specified'}
Current level: ${level}
Starting point and available time: ${context.trim() || 'Not specified. Assume the stated level, about 5 hours per week, and free beginner-friendly tools.'}
Success looks like: ${outcome.trim() || 'Not specified. Choose one concrete, demonstrable finish line that is realistic in this timeframe.'}
Start date: ${start}
Duration: ${duration} months

ADAPT TO THE GOAL
Before planning, work out what kind of goal this is (it may be a mix) and practise it the way people really get good at it:
- Knowledge or exam: study, recall and timed practice questions.
- Professional or technical skill: small projects and a portfolio.
- Physical or fitness: gradual training, technique checks, rest days and a measurable test.
- Language, music, art or performance: short frequent practice, recording yourself and getting feedback.
- Business or money: talking to real people, small low-cost tests and tracked numbers.
- Habit or personal growth: small repeatable actions, a simple tracker and weekly reflection.
Use the category as a hint only; the goal itself decides.

SAFETY AND LIMITS
- For health, fitness, diet, money or legal goals, start conservatively, state warning signs or risks in the relevant TASK, and say when to see a qualified professional. Never suggest crash diets, extreme training or guaranteed returns.
- If an outcome depends on other people or luck (getting hired, winning, earning a set amount), plan around actions I control and do not promise the result.
- If the goal is harmful or illegal, do not write the plan; say why in one sentence.

HOW TO DESIGN THE PLAN
1. Work backwards from the finish line. Each month builds one capability the next month depends on, and the final month produces the finish line itself.
2. Fit my level: skip what I already know and define new terms the first time they appear.
3. Keep each week's LEARN, READ and TASK within my available time. Spend about 60% of it on doing, not watching or reading.
4. Every TASK must be reasonable for my level and time: 1 to 3 hours, using free or low-cost tools and materials I can realistically get, using only what has been taught so far. Split it into 3 to 5 short steps and give a clear "done when" condition. It must produce something I can show.
   The MONTHLY CLIMAX TASK should take 4 to 8 hours in total and fit within week 4 or the weekend after it; reduce week 4's TASK to make room.
5. From week 2 onward, reuse an earlier skill inside the TASK so it is not forgotten.
6. If the goal cannot realistically be reached in this time, say so in the first MONTH GOAL and plan the closest achievable result.

RESOURCES
- Recommend only resources you are sure exist. Prefer free ones and sources respected in this field.
- If you can search the web, search for each resource and use the URL you actually found. If you cannot, include a URL only when you are certain of it.
- Never invent a URL, video ID, title, page number or timestamp. If you are unsure of the exact section, name the topic to search for inside the resource.
- Prefer material published or updated in ${year - 2} to ${year}. Use an older source only when it is still the standard one.
- ALWAYS put a real URL at the end of every LEARN and READ line, after the time estimate, in the form (https://...). A week with a LEARN or READ but no URL is incomplete. Only omit a URL when you genuinely cannot be certain of one; when you omit it, name the exact resource to search for inside the line instead.
- Do not hardcode any specific URL in this prompt. Instead, instruct yourself: search the web for the actual best video, course, article, or docs page for each week's topic, then paste the real URL you found at the end of that LEARN or READ line. Prefer a video link (youtube.com or youtu.be) or a course/lesson page when a video is the best fit, and an article or docs page when reading is the best fit. If you cannot find a real URL, name the exact resource and search query inside the line instead of inventing one. Never guess a video ID, video title, or deep timestamp; only link pages you actually found or are certain of.

QUIZZES
- Test understanding and application ("what would you do if..."), not trivia or resource titles.
- Every question has exactly one correct answer and three believable wrong ones.
- Spread correct answers across A, B, C and D.
- Every week has exactly 10 questions and every month has exactly 20.
- Weekly questions cover only that week. The monthly quiz covers all four weeks, 5 questions per week.
- Mix difficulty: weekly 4 easy, 4 medium, 2 hard; monthly 6 easy, 10 medium, 4 hard. Never repeat a question, and do not label the difficulty.

OUTPUT FORMAT
Plain text only: no markdown, bullets or commentary. Keep every label exactly as written. ${scope}

If the plan is being produced in full, start by listing the full roadmap as plain lines (one per month, no weeks), then expand EVERY month in full using the format below. If only a range was requested, list the roadmap for all months first, then expand only that range.
ALL MONTH GOALS
MONTH 1 - <Month Title 1>
MONTH GOAL: <one-sentence outcome for month 1>
MONTH 2 - <Month Title 2>
MONTH GOAL: <one-sentence outcome for month 2>
... continue through MONTH ${duration} ...
MONTH ${duration} - <Month Title ${duration}>
MONTH GOAL: <one-sentence outcome for month ${duration}>

Then expand each month in full (all months when the plan is complete, or just the requested range) using this format:
MONTH X - Month Title
MONTH GOAL: One sentence outcome
Then four week blocks (WEEK 1 to WEEK 4), each exactly like this:
WEEK N - Week Title
LEARN: Video, course, class or demonstration, creator or platform, exact lesson or topic, time estimate, (https://URL of the video, course, or docs page you are sure of)
READ: Article, guide or book chapter, source, exact section or topic, time estimate, (https://URL of the article or docs page you are sure of)
TASK: Practice task, steps numbered (1) (2) (3) on this one line, concrete mini-deliverable, done-when condition, time estimate
PRACTICAL EXAMPLE: Input: <a real situation or starting point from this goal>; Output: <what a good result looks like>
WEEKLY QUIZ: 10 questions on this week
Q1 to Q10, one per line: <question> A) <option>; B) <option>; C) <option>; D) <option>
Then A1 to A10, one per line: <correct option copied verbatim, e.g. B) ...>
After week 4:
QUIZ: Monthly comprehension check
QUIZ_Q1 to QUIZ_Q20, one per line: <question> A) <option>; B) <option>; C) <option>; D) <option>
Then QUIZ_A1 to QUIZ_A20, one per line: <letter>) <correct option copied verbatim>
MONTHLY CLIMAX TASK: One larger real-world challenge (project, performance, test or event) combining all 4 weeks, with a done-when condition
REWARD: One small tangible reward, claimed only after the climax task

Before replying, check silently that every week has 10 questions, the monthly quiz has 20, every task fits the time limit, every answer matches its option, and no URL was guessed. Produce all ${duration} months in one reply; if you run out of space, stop after a complete month and I will ask you to continue, but do not stop early just to save space.

Start with "MONTH ${from} -".`
}
