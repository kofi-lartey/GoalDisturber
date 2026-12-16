// Normalizes quiz questions/answers from the AI-prompt text format into the
// structured shape QuizCard renders: { question, options: string[], answer }.
//
// Raw parser format (one question per line):
//   QUIZ_Q1: Which HTML element is best? A) nav; B) main; C) aside; D) footer
//   QUIZ_A1: B) main
// Already-structured questions (demo curricula) pass through with their
// answer matched back to the exact option string.

function answerTextOf(raw) {
  if (raw == null) return ''
  if (typeof raw === 'object') return String(raw.answer ?? raw.text ?? '').trim()
  return String(raw).trim()
}

export function matchAnswer(rawAnswer, options = []) {
  const a = answerTextOf(rawAnswer)
  if (!a) return ''
  if (options.includes(a)) return a
  const byLetter = a.match(/^\(?([A-D])\b[).\s:-]*/i)
  if (byLetter) {
    const letter = byLetter[1].toUpperCase()
    const hit = options.find((o) => o.trim().toUpperCase().startsWith(`${letter})`) || o.trim().toUpperCase().startsWith(`${letter}.`) || o.trim().toUpperCase().startsWith(`${letter}:`))
    if (hit) return hit
  }
  const key = a.replace(/^[A-D][).\s:-]*/i, '').trim().toLowerCase()
  if (!key) return options.find((o) => o.trim().toUpperCase().startsWith(`${(byLetter?.[1] || '').toUpperCase()})`)) || ''
  const byText = options.find((o) => o.replace(/^[A-D][).\s:-]*/i, '').trim().toLowerCase() === key)
  if (byText) return byText
  const byIncludes = options.find((o) => o.toLowerCase().includes(key) || key.includes(o.replace(/^[A-D][).\s:-]*/i, '').trim().toLowerCase()))
  if (byIncludes) return byIncludes
  // If options exist, only accept a confident match; otherwise keep raw answer.
  return options.length ? '' : a
}

function parseRawQuestion(raw) {
  const text = String(raw || '').trim()
  const markers = [...text.matchAll(/(?:^|[\s;])([A-D])[).:]\s*/g)]
  const sequential = []
  for (const m of markers) {
    const expected = String.fromCharCode(65 + sequential.length)
    if (m[1].toUpperCase() === expected) sequential.push(m)
    if (sequential.length === 4) break
  }
  if (sequential.length < 2) return { question: text, options: [] }
  const stem = text.slice(0, sequential[0].index).trim().replace(/[:\-\s]+$/, '')
  const options = sequential.map((m, i) => {
    const start = m.index + m[0].length
    const end = i + 1 < sequential.length ? sequential[i + 1].index : text.length
    return `${m[1].toUpperCase()}) ${text.slice(start, end).replace(/[;\s]+$/, '').trim()}`
  }).filter((o) => o.replace(/^[A-D]\)\s*/,'').trim().length > 0)
  return { question: stem || text, options }
}

export function normalizeQuizQuestions(questions = [], answers = []) {
  const list = Array.isArray(questions) ? questions : []
  const answerList = Array.isArray(answers) ? answers : []
  return list.map((q, i) => {
    if (q && typeof q === 'object') {
      const options = Array.isArray(q.options) ? q.options.map((o) => String(o)) : []
      const answer = matchAnswer(q.answer ?? answerList[i], options)
      return {
        question: String(q.question || q.text || ''),
        options,
        answer,
      }
    }
    const parsed = parseRawQuestion(q)
    return {
      question: parsed.question,
      options: parsed.options,
      answer: matchAnswer(answerList[i], parsed.options),
    }
  }).filter((q) => q.question)
}
