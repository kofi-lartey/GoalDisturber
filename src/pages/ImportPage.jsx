import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../components/ui'
import { useNavigate } from 'react-router-dom'
import {
  Copy, Check, ChevronLeft, Sparkles, FileText, BookOpenCheck,
  Wand2, AlertCircle, Info, Loader2, Zap, ClipboardPaste, RefreshCw,
  ExternalLink, Eye, Keyboard, Rocket, CircleDot, ListChecks, Target,
  Trophy, Layers, Clock, ArrowRight, CheckCircle2, ChevronRight,
} from 'lucide-react'

/* ----------- CONSTANTS ----------- */
const PROMPT_VARIANTS = {
  career: {
    label: 'Career',
    icon: Rocket,
    build: (goal, months, level, context = '', outcome = '') => `Act as an expert career coach and mentor.

I want to become: ${goal}
Timeframe: ${months} months
My current level: ${level}
Starting point: ${context?.trim() || 'Not specified. Assume the conservative case for the stated level and pick mainstream beginner-friendly defaults for stack, tools, and session length.'}
Success looks like: ${outcome?.trim() || 'Not specified. Choose one concrete, publishable finish line that is realistic within the timeframe.'}

Create a ${months}-month step-by-step plan. For EACH month expand into a detailed weekly breakdown.

For EACH month use this EXACT structure:

MONTH X - Month Title
MONTH GOAL: One sentence stating the skill or outcome for the month
WEEK 1 - Week Title
LEARN: Specific video lesson or course (name the creator/platform) with time estimate
READ: Specific article, documentation, or book chapter (name the source) with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 2 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 3 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 4 - Week Title
LEARN: Specific video lesson or course with time estimate
READ: Specific article, documentation, or book chapter with time estimate
TASK: Checkable practice task with time estimate showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q4: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q5: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_A1: <letter>) <correct option text copied verbatim>
QUIZ_A2: <letter>) <correct option text copied verbatim>
QUIZ_A3: <letter>) <correct option text copied verbatim>
QUIZ_A4: <letter>) <correct option text copied verbatim>
QUIZ_A5: <letter>) <correct option text copied verbatim>
MONTHLY CLIMAX TASK: One larger real project I can publish that combines all 4 weeks
REWARD: One tangible reward I claim only after completing the climax task

Rules:
- Beginner to advanced, in order
- Every task must be checkable (done / not done) and doable in one sitting
- Name real, findable resources (channels, courses, docs, books)
- Exactly 4 WEEK blocks per month, each with 1 LEARN, 1 READ, 1 TASK, 1 PRACTICAL EXAMPLE, and 1 WEEKLY QUIZ (Q1-Q3 + A1-A3)
- Exactly 1 QUIZ, 1 MONTHLY CLIMAX TASK, 1 REWARD per month
- Exactly 5 QUIZ_Q questions and 5 QUIZ_A answers per month, 4 options (A-D) each; put all QUIZ_Q lines first, then all QUIZ_A lines; never put the answer inside a QUIZ_Q line; copy the correct option verbatim on its QUIZ_A line; multiple-choice only, no short-answer questions
- No vague advice, no markdown, no bold, no bullets
- Number months sequentially 1 to ${months}
- Include a direct canonical URL in parentheses after each named LEARN/READ item only when you know it confidently (official docs, course page, or well-known video page); never invent a URL, guess a video ID, or use a search-results link - omit the URL rather than fabricate one
- For every LEARN item name the exact lesson, section, chapter, or timestamp range to complete this week; for every READ item name the exact chapter or section (and page range for books/PDFs), so each time estimate is checkable
- Current year is 2026: prefer the most recent/up-to-date resources (published or updated 2024-2026) and avoid outdated videos; for fast-moving topics name the version/year and pick current official docs or recent reputable YouTube videos (include the year in the resource name when possible). Use an older resource only when it is still the canonical best source and no newer equivalent exists
- Do not claim links were HTTP-checked; links are validated after the answer is pasted back
- Start immediately with "MONTH 1 -". No preamble.`,
  },
  skill: {
    label: 'Skill',
    icon: Target,
    build: (goal, months, level, context = '', outcome = '') => `You are a senior technical mentor.

Skill I want to master: ${goal}
Timeframe: ${months} months
My current level: ${level}
Starting point: ${context?.trim() || 'Not specified. Assume the conservative case for the stated level and do not skip fundamentals.'}
Success looks like: ${outcome?.trim() || 'Not specified. Choose one concrete, demonstrable mastery finish line that fits the timeframe.'}

Design a ${months}-month mastery plan with weekly detail inside each month.

For EACH month output strictly:

MONTH X - Month Title
MONTH GOAL: One sentence stating the mastery outcome
WEEK 1 - Week Title
LEARN: Concrete video or course resource with time box
READ: Concrete written resource with time box
TASK: Concrete practice task with time box showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 2 - Week Title
LEARN: Concrete video or course resource with time box
READ: Concrete written resource with time box
TASK: Concrete practice task with time box showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 3 - Week Title
LEARN: Concrete video or course resource with time box
READ: Concrete written resource with time box
TASK: Concrete practice task with time box showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 4 - Week Title
LEARN: Concrete video or course resource with time box
READ: Concrete written resource with time box
TASK: Concrete practice task with time box showing a concrete mini-deliverable
PRACTICAL EXAMPLE: Input: <one concrete input>; Output: <expected output or finished mini-deliverable>
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/TASK lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q4: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q5: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_A1: <letter>) <correct option text copied verbatim>
QUIZ_A2: <letter>) <correct option text copied verbatim>
QUIZ_A3: <letter>) <correct option text copied verbatim>
QUIZ_A4: <letter>) <correct option text copied verbatim>
QUIZ_A5: <letter>) <correct option text copied verbatim>
MONTHLY CLIMAX TASK: A larger shippable artifact combining all 4 weeks
REWARD: A self-granted reward unlocked only by finishing the climax task

Rules:
- Progressive difficulty, never skipping fundamentals
- Every weekly task must be doable in one sitting
- Name real, findable resources
- Exactly 4 WEEK blocks per month, each with 1 LEARN, 1 READ, 1 TASK, 1 PRACTICAL EXAMPLE, and 1 WEEKLY QUIZ (Q1-Q3 + A1-A3)
- Exactly 1 QUIZ, 1 MONTHLY CLIMAX TASK, 1 REWARD per month
- Exactly 5 QUIZ_Q questions and 5 QUIZ_A answers per month, 4 options (A-D) each; put all QUIZ_Q lines first, then all QUIZ_A lines; never put the answer inside a QUIZ_Q line; copy the correct option verbatim on its QUIZ_A line; multiple-choice only, no short-answer questions
- Output raw lines only - no headers, no markdown, no bullet points
- Include a direct canonical URL in parentheses after each named LEARN/READ item only when you know it confidently (official docs, course page, or well-known video page); never invent a URL, guess a video ID, or use a search-results link - omit the URL rather than fabricate one
- For every LEARN item name the exact lesson, section, chapter, or timestamp range to complete this week; for every READ item name the exact chapter or section (and page range for books/PDFs), so each time estimate is checkable
- Current year is 2026: prefer the most recent/up-to-date resources (published or updated 2024-2026) and avoid outdated videos; for fast-moving topics name the version/year and pick current official docs or recent reputable YouTube videos (include the year in the resource name when possible). Use an older resource only when it is still the canonical best source and no newer equivalent exists
- Do not claim links were HTTP-checked; links are validated after the answer is pasted back
- Begin output with "MONTH 1 -"`,
  },
  habit: {
    label: 'Endurance',
    icon: Trophy,
    build: (goal, months, level, context = '', outcome = '') => `You are an experienced endurance coach.

My goal: ${goal}
Timeframe: ${months} months
Current fitness level: ${level}
Starting point: ${context?.trim() || 'Not specified. Assume the conservative case for the stated level, screen for common limitations, and progress gradually.'}
Success looks like: ${outcome?.trim() || 'Not specified. Choose one concrete, measurable finish line that is realistic within the timeframe.'}

Build a ${months}-month progressive training plan with weekly workouts inside each month.

For EACH month use this EXACT structure:

MONTH X - Month Title
MONTH GOAL: One measurable outcome for the month
WEEK 1 - Week Title
LEARN: Specific lesson or tutorial to watch with duration
READ: Specific guide or documentation to read with duration
DRILL: Specific measurable practice drill with duration
PRACTICAL EXAMPLE: One concrete rep or session with its expected performance or outcome
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/DRILL lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 2 - Week Title
LEARN: Specific lesson or tutorial to watch with duration
READ: Specific guide or documentation to read with duration
DRILL: Specific measurable practice drill with duration
PRACTICAL EXAMPLE: One concrete rep or session with its expected performance or outcome
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/DRILL lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 3 - Week Title
LEARN: Specific lesson or tutorial to watch with duration
READ: Specific guide or documentation to read with duration
DRILL: Specific measurable practice drill with duration
PRACTICAL EXAMPLE: One concrete rep or session with its expected performance or outcome
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/DRILL lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
WEEK 4 - Week Title
LEARN: Specific lesson or tutorial to watch with duration
READ: Specific guide or documentation to read with duration
DRILL: Specific measurable practice drill with duration
PRACTICAL EXAMPLE: One concrete rep or session with its expected performance or outcome
WEEKLY QUIZ: 3 multiple-choice questions based specifically on this week's LEARN/READ/DRILL lessons; questions must only cover material taught that week
Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
A1: <correct option copied verbatim>
A2: <correct option copied verbatim>
A3: <correct option copied verbatim>
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q2: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q3: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q4: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_Q5: <question> A) <option>; B) <option>; C) <option>; D) <option>
QUIZ_A1: <letter>) <correct option text copied verbatim>
QUIZ_A2: <letter>) <correct option text copied verbatim>
QUIZ_A3: <letter>) <correct option text copied verbatim>
QUIZ_A4: <letter>) <correct option text copied verbatim>
QUIZ_A5: <letter>) <correct option text copied verbatim>
MONTHLY CLIMAX TASK: A milestone project or test that proves the month's training paid off
REWARD: A recovery reward unlocked only after the climax task is complete

Rules:
- Safe progression, avoid burnout
- Every drill must be measurable (time, count, or output)
- Name real, findable resources
- Exactly 4 WEEK blocks per month, each with 1 LEARN, 1 READ, 1 DRILL, 1 PRACTICAL EXAMPLE, and 1 WEEKLY QUIZ (Q1-Q3 + A1-A3)
- Exactly 1 QUIZ, 1 MONTHLY CLIMAX TASK, 1 REWARD per month
- Exactly 5 QUIZ_Q questions and 5 QUIZ_A answers per month, 4 options (A-D) each; put all QUIZ_Q lines first, then all QUIZ_A lines; never put the answer inside a QUIZ_Q line; copy the correct option verbatim on its QUIZ_A line; multiple-choice only, no short-answer questions
- No markdown, no bold, no bullets
- Include a direct canonical URL in parentheses after each named LEARN/READ item only when you know it confidently (official docs, course page, or well-known video page); never invent a URL, guess a video ID, or use a search-results link - omit the URL rather than fabricate one
- For every LEARN item name the exact lesson, section, chapter, or timestamp range to complete this week; for every READ item name the exact chapter or section (and page range for books/PDFs), so each time estimate is checkable
- Current year is 2026: prefer the most recent/up-to-date resources (published or updated 2024-2026) and avoid outdated videos; for fast-moving topics name the version/year and pick current official docs or recent reputable YouTube videos (include the year in the resource name when possible). Use an older resource only when it is still the canonical best source and no newer equivalent exists
- Do not claim links were HTTP-checked; links are validated after the answer is pasted back
- Start with "MONTH 1 -"`,
  },
}

const FORMAT_EXAMPLE = `MONTH 1 - Python & Math Foundations
MONTH GOAL: Set up a solid Python and math base for AI work.
WEEK 1 - Environment Setup
LEARN: Corey Schafer "Python Tutorial for Beginners 1: Install and Setup" on YouTube (20m)
READ: Python docs "Using Python on Windows/macOS" getting started section (15m)
TASK: Install Python 3.11, create a virtual environment, and run a hello script (30m)
PRACTICAL EXAMPLE: Input: a fresh terminal; Output: python --version prints Python 3.11.x and the hello script prints Hello
WEEK 2 - Python Basics
LEARN: freeCodeCamp "Python for Beginners" first hour on YouTube (60m)
READ: Automate the Boring Stuff chapter 1 "Python Basics" (25m)
TASK: Write 5 small functions using variables, loops, and conditionals (45m)
PRACTICAL EXAMPLE: Input: add(2, 3); Output: the function returns 5
WEEK 3 - Data Structures
LEARN: Corey Schafer "Python Lists, Tuples, Sets" on YouTube (25m)
READ: Python docs "Data Structures" tutorial section (20m)
TASK: Solve 10 list/dict exercises on W3Schools Python Exercises (45m)
PRACTICAL EXAMPLE: Input: the list [1, 2, 2]; Output: the exercise checker confirms the length result is 3
WEEK 4 - Math for AI
LEARN: 3Blue1Brown "Essence of linear algebra" chapter 1 on YouTube (15m)
READ: Khan Academy "Vectors and spaces" intro article (20m)
TASK: Compute vector dot products and matrix multiply for 5 examples with NumPy (45m)
PRACTICAL EXAMPLE: Input: vectors [1, 2] and [3, 4]; Output: the dot product prints 11
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: Which collection allows duplicate values? A) set; B) list; C) dict keys; D) frozen set
QUIZ_Q2: What does a dot product of two equal-length vectors produce? A) A matrix; B) A scalar; C) A list; D) A string
QUIZ_Q3: Which is immutable? A) list; B) dict; C) tuple; D) set
QUIZ_Q4: What does len([1, 2, 2]) return? A) 1; B) 2; C) 3; D) Error
QUIZ_Q5: Which keyword creates a virtual environment folder in this plan's setup? A) pip; B) venv; C) import; D) def
QUIZ_A1: B) list
QUIZ_A2: B) A scalar
QUIZ_A3: C) tuple
QUIZ_A4: C) 3
QUIZ_A5: B) venv
MONTHLY CLIMAX TASK: Build and publish a CLI calculator that uses NumPy for vector operations
REWARD: Watch one favorite movie guilt-free after publishing the CLI project

MONTH 2 - Data & APIs
MONTH GOAL: Fetch, clean, and serve data through a simple API.
WEEK 1 - Working with Data
LEARN: Corey Schafer "Python Pandas Tutorial Part 1" on YouTube (30m)
READ: Pandas "10 minutes to pandas" documentation (20m)
TASK: Load a CSV and compute 5 summary stats with Pandas (45m)
PRACTICAL EXAMPLE: Input: sales.csv with a revenue column; Output: a printed table of 5 summary stats for revenue
WEEK 2 - HTTP & APIs
LEARN: Corey Schafer "Python Requests Tutorial" on YouTube (25m)
READ: MDN "HTTP overview" article (15m)
TASK: Fetch data from a public API and print 5 normalized fields (40m)
PRACTICAL EXAMPLE: Input: a GET request to a public JSON API; Output: 5 records with the same 5 normalized fields printed
WEEK 3 - Build an API
LEARN: FastAPI official "Tutorial - User Guide" first steps video by Bitfumes (30m)
READ: FastAPI docs "First Steps" page (15m)
TASK: Build a FastAPI endpoint that returns JSON from a local file (60m)
PRACTICAL EXAMPLE: Input: GET /items in the browser; Output: a JSON response with status 200
WEEK 4 - Testing & Errors
LEARN: Corey Schafer "Python Unit Testing" on YouTube (30m)
READ: FastAPI docs "Handling Errors" page (15m)
TASK: Add input validation and 3 tests to your FastAPI endpoint (60m)
PRACTICAL EXAMPLE: Input: a request missing a required field; Output: a 422 response and all 3 tests passing
QUIZ: Monthly comprehension check - choose the best answer for each question
QUIZ_Q1: What does a 200 status code mean? A) Created; B) Not found; C) OK; D) Server error
QUIZ_Q2: Which method is best for creating a resource? A) GET; B) POST; C) DELETE; D) HEAD
QUIZ_Q3: Where does a route handler usually live? A) In the CSS; B) In the route definition; C) In the CSV file; D) In requirements.txt
QUIZ_Q4: What does JSON stand for? A) Java Standard Output Network; B) JavaScript Object Notation; C) Joint System Object Node; D) Serialized Text Only
QUIZ_Q5: Which field type returns cleaned numeric stats best? A) Title string; B) Float; C) Boolean; D) URL
QUIZ_A1: C) OK
QUIZ_A2: B) POST
QUIZ_A3: B) In the route definition
QUIZ_A4: B) JavaScript Object Notation
QUIZ_A5: B) Float
MONTHLY CLIMAX TASK: Deploy a FastAPI app that serves cleaned public-API data
REWARD: Order your favorite meal after the deployed app passes your 3 tests`

const PROMPT_RULES = [
  { icon: Layers, text: 'Each week has LEARN, READ, TASK (or DRILL), and a PRACTICAL EXAMPLE line with concrete input/output.' },
  { icon: Zap, text: 'Each month ends with QUIZ (5 QUIZ_Q multiple-choice questions + 5 QUIZ_A answers), MONTHLY CLIMAX TASK, and REWARD.' },
  { icon: Target, text: 'MONTH GOAL states the measurable outcome for the month.' },
  { icon: Info, text: 'No markdown, no bold, no bullets - plain lines only.' },
  { icon: CircleDot, text: 'Month and week numbers are sequential, starting at 1.' },
  { icon: Clock, text: 'Every LEARN/READ/TASK/DRILL includes a time estimate.' },
]

const SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], action: 'Parse plan' },
  { keys: ['Ctrl', 'Shift', 'C'], action: 'Copy prompt' },
  { keys: ['Ctrl', 'L'], action: 'Load example' },
  { keys: ['Esc'], action: 'Clear textarea' },
]

const AI_LINKS = [
  { name: 'ChatGPT', href: 'https://chatgpt.com' },
  { name: 'Claude', href: 'https://claude.ai' },
  { name: 'Gemini', href: 'https://gemini.google.com' },
]

const spring = { type: 'spring', stiffness: 240, damping: 24 }

/* ----------- PARSER HELPERS ----------- */
function uid(p) { return `${p}-${Math.random().toString(36).slice(2, 8)}` }

const COUNT_LABELS = ['MONTH', 'WEEK', 'LEARN', 'READ', 'TASK', 'DRILL', 'PRACTICAL', 'QUIZ', 'QUIZ_Q', 'QUIZ_A', 'CLIMAX', 'REWARD']

function analyzePlan(text) {
  const lines = text.split('\n')
  const counts = { MONTH: 0, WEEK: 0, LEARN: 0, READ: 0, TASK: 0, DRILL: 0, PRACTICAL: 0, QUIZ: 0, QUIZ_Q: 0, QUIZ_A: 0, CLIMAX: 0, REWARD: 0 }
  const urlIssues = []
  const quizIssues = []
  const quizQuestions = []
  const quizAnswers = []
  for (const raw of lines) {
    const line = raw.trim()
    const upper = line.toUpperCase()
    if (!upper) continue
    const urls = line.match(/https?:\/\/[^\s)]+/g) || []
    urls.forEach((u) => { if (!/^https?:\/\/.+/i.test(u)) urlIssues.push(u) })
    if (upper.startsWith('MONTH GOAL')) continue
    if (upper.startsWith('PRACTICAL EXAMPLE') || upper.startsWith('EXAMPLE')) { counts.PRACTICAL++; continue }
    if (upper.startsWith('MONTHLY CLIMAX TASK') || upper.startsWith('CLIMAX TASK')) { counts.CLIMAX++; continue }
    if (upper.startsWith('MONTH ')) { counts.MONTH++; continue }
    if (upper.startsWith('WEEK ')) { counts.WEEK++; continue }
    if (upper.startsWith('LEARN')) { counts.LEARN++; continue }
    if (upper.startsWith('READ')) { counts.READ++; continue }
    if (upper.startsWith('DRILL')) { counts.DRILL++; continue }
    if (upper.startsWith('TASK')) { counts.TASK++; continue }
    if (upper.startsWith('QUIZ_Q')) {
      counts.QUIZ_Q++
      const m = line.match(/^QUIZ_Q\d*\s*[:-]\s*(.+)$/i)
      quizQuestions.push(m?.[1] ?? line)
      continue
    }
    if (upper.startsWith('QUIZ_A')) {
      counts.QUIZ_A++
      const m = line.match(/^QUIZ_A\d*\s*[:-]\s*(.+)$/i)
      quizAnswers.push(m?.[1] ?? line)
      continue
    }
    if (upper.startsWith('QUIZ')) { counts.QUIZ++; continue }
    if (upper.startsWith('REWARD')) { counts.REWARD++; continue }
  }
  quizAnswers.forEach((answer, i) => {
    const question = quizQuestions[i]
    const m = String(answer).match(/^\s*\(?([A-D])\)\s*(.+)$/i)
    if (!question || !m) { quizIssues.push(i + 1); return }
    const expected = `${m[1].toUpperCase()}) ${m[2].trim().replace(/;\s*$/, '')}`
    if (!question.includes(expected)) quizIssues.push(i + 1)
  })
  const months = counts.MONTH
  const actions = counts.TASK + counts.DRILL
  const expectedActions = months * 4
  const complete = months > 0 && counts.WEEK >= months * 4 && actions >= expectedActions && counts.PRACTICAL >= expectedActions && counts.QUIZ >= months && counts.QUIZ_Q >= months * 5 && counts.QUIZ_A >= months * 5 && quizIssues.length === 0 && counts.CLIMAX >= months && counts.REWARD >= months
  const expectedTotal = months > 0 ? months * (4 + 4 + 4 + 4 + 4 + 1 + 5 + 5 + 1 + 1) : 1 // weeks + learn + read + action + practical + quiz + quiz_q + quiz_a + climax + reward
  const actualTotal = counts.WEEK + counts.LEARN + counts.READ + actions + counts.PRACTICAL + counts.QUIZ + counts.QUIZ_Q + counts.QUIZ_A + counts.CLIMAX + counts.REWARD
  return {
    counts, months, complete,
    actions,
    urlIssues,
    quizIssues,
    charCount: text.length,
    lineCount: lines.filter((l) => l.trim()).length,
    canParse: text.length >= 50 && months > 0,
    progress: months > 0 ? Math.min(100, Math.round((actualTotal / expectedTotal) * 100)) : 0,
  }
}

function parsePreview(text) {
  const months = []
  let current = null
  let currentWeek = null
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const mMonth = line.match(/^MONTH\s+(\d+)\s*[--:]\s*(.+)$/i)
    if (mMonth) {
      current = { monthNumber: +mMonth[1], title: mMonth[2], goal: '', weeks: [], quizzes: [], climaxes: [], rewards: [] }
      months.push(current)
      currentWeek = null
      continue
    }
    if (!current) continue
    const mGoal = line.match(/^MONTH\s+GOAL\s*[:-]\s*(.+)$/i)
    const mWeek = line.match(/^WEEK\s+(\d+)\s*[--:]\s*(.+)$/i)
    const mLearn = line.match(/^LEARN\s*[:-]\s*(.+)$/i)
    const mRead = line.match(/^READ\s*[:-]\s*(.+)$/i)
    const mTask = line.match(/^(?:TASK|DRILL)\s*[:-]\s*(.+)$/i)
    const mPractical = line.match(/^(?:PRACTICAL\s+EXAMPLE|EXAMPLE)\s*[:-]\s*(.+)$/i)
    const mQuiz = line.match(/^QUIZ\s*[:-]\s*(.+)$/i)
    const mQuizQ = line.match(/^QUIZ_Q\d*\s*[:-]\s*(.+)$/i)
    const mQuizA = line.match(/^QUIZ_A\d*\s*[:-]\s*(.+)$/i)
    const mClimax = line.match(/^(?:MONTHLY\s+CLIMAX\s+TASK|CLIMAX\s+TASK|PROJECT)\s*[:-]\s*(.+)$/i)
    const mReward = line.match(/^REWARD\s*[:-]\s*(.+)$/i)
    if (mGoal) { current.goal = mGoal[1]; continue }
    if (mWeek) { currentWeek = { number: +mWeek[1], title: mWeek[2], learn: '', read: '', task: '', practicalExample: '' }; current.weeks.push(currentWeek); continue }
    if (mLearn) { if (currentWeek) currentWeek.learn = mLearn[1]; continue }
    if (mRead) { if (currentWeek) currentWeek.read = mRead[1]; continue }
    if (mTask) { if (currentWeek) currentWeek.task = mTask[1]; continue }
    if (mPractical) { if (currentWeek) currentWeek.practicalExample = mPractical[1]; continue }
    if (mQuiz) { current.quizzes.push({ id: uid('q'), text: mQuiz[1], questions: [], answers: [] }); continue }
    if (mQuizQ) { const q = current.quizzes[current.quizzes.length - 1]; if (q) q.questions.push(mQuizQ[1]); continue }
    if (mQuizA) { const q = current.quizzes[current.quizzes.length - 1]; if (q) q.answers.push(mQuizA[1]); continue }
    if (mClimax) { current.climaxes.push(mClimax[1]); continue }
    if (mReward) { current.rewards.push(mReward[1]); continue }
  }
  return months
}

function loadDraft() {
  try {
    const raw = sessionStorage.getItem('goal-disturber-description')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

/* ----------- SUBCOMPONENTS ----------- */
function StepIndicator() {
  const steps = ['Describe', 'Prompt', 'Preview']
  const current = 2
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, i) => {
        const num = i + 1
        const active = num === current
        const done = num < current
        return (
          <div key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
            <div className={`flex items-center gap-2 ${active || done ? 'text-electric-indigo' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                active ? 'bg-electric-indigo text-white shadow-[0_4px_12px_-4px_rgba(91,75,255,.6)]'
                : done ? 'bg-electric-indigo/15 text-electric-indigo'
                : 'border border-hairline dark:border-dark-outline'
              }`}>
                {done ? <Check className="h-3 w-3" /> : num}
              </span>
              <span className="hidden font-headline text-label-sm sm:inline">{label}</span>
            </div>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${done ? 'bg-electric-indigo/40' : 'bg-hairline dark:bg-dark-outline'}`} />}
          </div>
        )
      })}
    </div>
  )
}

function StatusChip({ stats }) {
  if (!stats.canParse) return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-label-xs font-medium text-amber-700">
      <Info className="h-3 w-3" /> Add a MONTH line to continue
    </span>
  )
  if (stats.complete) return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-label-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-3 w-3" /> Ready to parse
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-label-xs font-medium text-amber-700">
      <AlertCircle className="h-3 w-3" /> Incomplete - parse anyway?
    </span>
  )
}

/* ----------- MAIN PAGE ----------- */
export default function ImportPage() {
  const draft = loadDraft()
  const navigate = useNavigate()
  const goalTitle = draft?.goalTitle ?? 'Become an AI Engineer'
  const months = draft?.duration ?? 6
  const level = draft?.level ?? 'Beginner'
  const category = draft?.category ?? 'Tech'
  const context = draft?.context ?? ''
  const outcome = draft?.outcome ?? ''
  const startMonth = typeof draft?.startMonth === 'number' ? draft.startMonth : null
  const startDay = typeof draft?.startDay === 'number' ? draft.startDay : null
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const startLabel = startMonth !== null && startDay !== null ? `${MONTHS[startMonth]} ${startDay}` : null

  const [variant, setVariant] = useState('career')
  const [aiAnswer, setAiAnswer] = useState('')
  const [copied, setCopied] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const textareaRef = useRef(null)

  const promptText = useMemo(
    () => PROMPT_VARIANTS[variant].build(goalTitle, months, level, context, outcome),
    [variant, goalTitle, months, level, context, outcome]
  )
  const stats = useMemo(() => analyzePlan(aiAnswer), [aiAnswer])
  const preview = useMemo(() => parsePreview(aiAnswer), [aiAnswer])

  const copyPrompt = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(promptText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }, [promptText])

  const loadExample = useCallback(() => {
    setAiAnswer(FORMAT_EXAMPLE)
    requestAnimationFrame(() => textareaRef.current?.focus())
  }, [])

  const clearAnswer = () => {
    setAiAnswer('')
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  const handleParse = useCallback(async () => {
    if (!stats.canParse || isParsing) return
    setIsParsing(true)
    sessionStorage.setItem('goal-disturber-ai-answer', aiAnswer)
    sessionStorage.removeItem('goal-disturber-parse-draft')
    await new Promise((r) => setTimeout(r, 350))
    navigate('/parse')
    setIsParsing(false)
  }, [stats.canParse, isParsing, aiAnswer])

  useEffect(() => {
    const onKey = (e) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === 'Enter') { e.preventDefault(); handleParse() }
      if (meta && e.shiftKey && e.key.toLowerCase() === 'c') { e.preventDefault(); copyPrompt() }
      if (meta && e.key.toLowerCase() === 'l') { e.preventDefault(); loadExample() }
      if (e.key === 'Escape' && document.activeElement === textareaRef.current) clearAnswer()
      if (e.key === '?' && e.shiftKey) setShowShortcuts((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [copyPrompt, handleParse, loadExample])

  return (
    <div className="min-h-screen w-full bg-[#f5f6fb] dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12">

        {/* --- Header --- */}
        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Goals</span><span>/</span><span className="text-electric-indigo">New goal</span>
          </div>
          <h1 className="font-headline text-2xl font-semibold lg:text-3xl">Copy the AI prompt, paste the result</h1>
          <p className="mt-2 max-w-2xl text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Send the structured prompt to any AI. Paste its monthly breakdown below - we will parse it into your plan.
          </p>
        </motion.header>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="mb-8">
          <StepIndicator />
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

          {/* --- Workspace --- */}
          <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">

            {/* Prompt block */}
            <div className="overflow-hidden rounded-2xl border border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface">
              {/* Variant tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 dark:border-dark-outline">
                <div className="flex items-center gap-2">
                  <Wand2 className="h-4 w-4 text-electric-indigo" />
                  <span className="font-headline text-label-sm">Prompt style</span>
                </div>
                <div role="tablist" className="flex items-center gap-1 rounded-full bg-shell-surface p-1 dark:bg-dark-surface-variant">
                  {Object.entries(PROMPT_VARIANTS).map(([key, v]) => {
                    const active = variant === key
                    const Icon = v.icon
                    return (
                      <button
                        key={key} role="tab" aria-selected={active}
                        onClick={() => setVariant(key)}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-label-xs font-headline transition ${
                          active ? 'text-white' : 'text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {active && <motion.span layoutId="variant-pill" className="absolute inset-0 rounded-full bg-electric-indigo" transition={spring} />}
                        <Icon className="relative h-3 w-3" />
                        <span className="relative">{v.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Prompt code */}
              <div className="relative bg-slate-navy">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                  <span className="text-label-xs uppercase tracking-wider text-white/60">
                    {PROMPT_VARIANTS[variant].label} - {months} months - {level}
                  </span>
                  <button onClick={copyPrompt} className="inline-flex items-center gap-1.5 rounded-full bg-electric-indigo px-3 py-1 text-label-xs font-headline text-white transition hover:bg-electric-indigo-hover">
                    {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                  </button>
                </div>
                <div className="max-h-[280px] overflow-auto p-4">
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-white/85">{promptText}</pre>
                </div>
              </div>

              {/* AI links */}
              <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-4 py-3 dark:border-dark-outline">
                <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Open in:</span>
                {AI_LINKS.map((ai) => (
                  <a key={ai.name} href={ai.href} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-label-xs transition hover:border-electric-indigo hover:text-electric-indigo dark:border-dark-outline">
                    {ai.name} <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                  </a>
                ))}
              </div>
            </div>

            {/* Paste answer */}
            <div className="rounded-2xl border border-hairline bg-light-surface dark:border-dark-outline dark:bg-dark-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
                <div className="flex items-center gap-2">
                  <ClipboardPaste className="h-4 w-4 text-electric-indigo" />
                  <label htmlFor="ai-answer" className="font-headline text-label-sm">Paste the AI's answer</label>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={loadExample} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-xs font-headline text-electric-indigo hover:bg-electric-indigo/10">
                    <Wand2 className="h-3 w-3" /> Load example
                  </button>
                  {aiAnswer && (
                    <button onClick={clearAnswer} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-xs font-headline text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5">
                      <RefreshCw className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="p-4 pt-3">
                <div className="relative rounded-lg border-[1.5px] border-dashed border-hairline bg-shell-surface transition focus-within:border-electric-indigo focus-within:ring-4 focus-within:ring-electric-indigo/10 dark:border-dark-outline dark:bg-dark-surface-variant">
                  <textarea
                    id="ai-answer"
                    ref={textareaRef}
                    value={aiAnswer}
                    onChange={(e) => setAiAnswer(e.target.value)}
                    spellCheck={false}
                    rows={12}
                    placeholder={'MONTH 1 - Foundations\nMONTH GOAL: ...\nWEEK 1 - ...\nLEARN: ...\nREAD: ...\nTASK: ...\n...\nQUIZ: ...\nMONTHLY CLIMAX TASK: ...\nREWARD: ...'}
                    className="h-full w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-charcoal outline-none placeholder:text-light-on-surface-variant/60 dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant/60"
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <kbd className="rounded bg-black/5 px-1.5 py-0.5 font-mono dark:bg-white/10">Ctrl+Enter</kbd>
                    <span>parse</span>
                    <span>-</span>
                    <kbd className="rounded bg-black/5 px-1.5 py-0.5 font-mono dark:bg-white/10">Esc</kbd>
                    <span>clear</span>
                  </p>
                  <span className="font-mono text-label-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {stats.charCount.toLocaleString()} chars - {stats.lineCount} lines
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse items-stretch gap-3 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-dark-outline">
              <Button variant="secondary" onClick={() => { navigate('/describe') }} className="gap-1.5">
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <div className="flex items-center gap-3">
                <StatusChip stats={stats} />
                <Button variant="primary" onClick={handleParse} disabled={!stats.canParse || isParsing} className="min-w-[140px] gap-1.5 disabled:cursor-not-allowed disabled:opacity-50">
                  {isParsing ? <><Loader2 className="h-4 w-4 animate-spin" /> Parsing...</> : <>Parse <ArrowRight className="h-4 w-4" /></>}
                </Button>
              </div>
            </div>
          </motion.section>

          {/* --- Sidebar --- */}
          <aside className="flex flex-col gap-5">

            {/* Live summary */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="overflow-hidden rounded-2xl bg-slate-navy text-white">
              <div className="relative p-5">
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-electric-indigo/40 blur-3xl" />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-label-xs">
                  <Sparkles className="h-3 w-3" /> Your plan
                </span>
                <h2 className="relative mt-3 font-headline text-lg leading-tight">{goalTitle}</h2>
                <p className="relative mt-1 text-label-sm text-white/70">{category} - {months} months - {level}</p>
                {startLabel && <p className="relative mt-1 text-label-xs text-white/60">Starts {startLabel}</p>}
              </div>
              <div className="grid grid-cols-3 border-t border-white/10">
                <div className="p-3 text-center">
                  <span className="block font-headline text-title-md tabular-nums">{stats.months}</span>
                  <span className="text-label-xs text-white/60">Months</span>
                </div>
                <div className="border-l border-white/10 p-3 text-center">
                  <span className="block font-headline text-title-md tabular-nums">{stats.counts.WEEK}</span>
                  <span className="text-label-xs text-white/60">Weeks</span>
                </div>
                <div className="border-l border-white/10 p-3 text-center">
                  <span className="block font-headline text-title-md tabular-nums">{stats.actions}</span>
                  <span className="text-label-xs text-white/60">Tasks</span>
                </div>
              </div>
              <div className="px-5 pb-5">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div animate={{ width: `${stats.progress}%` }} transition={spring} className="h-full rounded-full bg-electric-indigo" />
                </div>
                <p className="mt-2 text-label-xs text-white/60">{stats.progress}% of expected structure</p>
              </div>
            </motion.div>

            {/* Format rules */}
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 }} className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
              <div className="mb-3 flex items-center gap-2">
                <Info className="h-4 w-4 text-amber-500" />
                <h3 className="font-headline text-label-sm">Format rules</h3>
              </div>
              <ul className="flex flex-col gap-2">
                {PROMPT_RULES.map((rule) => (
                  <li key={rule.text} className="flex items-start gap-2 text-label-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <rule.icon className="mt-0.5 h-3 w-3 shrink-0 text-electric-indigo" />
                    <span>{rule.text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

          {stats.urlIssues?.length > 0 && <p className="text-[11px] text-amber-700 mt-1">Check links: {stats.urlIssues.length} possible malformed URL(s) detected.</p>}
          {stats.quizIssues?.length > 0 && <p className="text-[11px] text-amber-700 mt-1">Check quiz answers: question(s) {stats.quizIssues.join(', ')} do not match their options verbatim.</p>}

            {/* Detected months */}
            {preview.length > 0 && (
              <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="rounded-2xl border border-hairline bg-light-surface p-5 dark:border-dark-outline dark:bg-dark-surface">
                <div className="mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4 text-electric-indigo" />
                  <h3 className="font-headline text-label-sm">Detected months</h3>
                </div>
                <ul className="flex flex-col gap-2">
                  {preview.map((m) => (
                    <li key={m.monthNumber} className="text-label-xs">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 font-headline text-electric-indigo">M{m.monthNumber}</span>
                        <span className="truncate font-medium">{m.title}</span>
                      </div>
                      <p className="mt-0.5 pl-9 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {m.weeks.length} weeks - {m.climaxes.length} climax - {m.rewards.length ? 'reward set' : 'no reward'}
                      </p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Shortcuts */}
            <div className="hidden rounded-2xl border border-hairline bg-light-surface p-5 lg:block dark:border-dark-outline dark:bg-dark-surface">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-headline text-label-sm">Shortcuts</h3>
                <button onClick={() => setShowShortcuts(true)} className="text-label-xs text-electric-indigo hover:underline">?</button>
              </div>
              <ul className="flex flex-col gap-1.5">
                {SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between text-label-xs">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.action}</span>
                    <span className="flex gap-0.5">
                      {s.keys.map((k) => (
                        <kbd key={k} className="rounded border border-hairline bg-shell-surface px-1.5 py-0.5 font-mono text-[10px] dark:border-dark-outline dark:bg-dark-surface-variant">{k}</kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      {/* Shortcuts modal */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => setShowShortcuts(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }}
              transition={spring}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-light-surface p-6 shadow-2xl dark:bg-dark-surface"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-headline text-title-md">Keyboard shortcuts</h3>
                <button onClick={() => setShowShortcuts(false)} className="rounded-md p-1.5 hover:bg-black/5 dark:hover:bg-white/5" aria-label="Close">x</button>
              </div>
              <ul className="flex flex-col gap-2">
                {SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between text-label-sm">
                    <span>{s.action}</span>
                    <span className="flex gap-1">
                      {s.keys.map((k) => (
                        <kbd key={k} className="rounded border border-hairline bg-shell-surface px-2 py-1 font-mono text-label-xs dark:border-dark-outline dark:bg-dark-surface-variant">{k}</kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
