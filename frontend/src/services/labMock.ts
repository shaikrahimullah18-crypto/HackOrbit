// Mock responses for the AI Project Lab. Nothing here calls a model.
import type { LabPlan } from '../types'

export function planFor(idea: string): LabPlan {
  const subject = idea.trim().replace(/[.?!]+$/, '')
  const step = (n: number, title: string, detail: string, tasks: string[]) => ({
    title,
    detail,
    tasks: tasks.map((label, i) => ({ id: `s${n}-t${i}`, label })),
  })
  return {
    reply: `Here is a four-stage plan for “${subject}”. Start by proving that the problem is real, then build the smallest version you can demo. These are recommendations from a mock assistant, so check them against your event’s rules.`,
    roadmap: [
      step(1, 'Understand the problem', 'Decide who has this problem and how you will know it is solved.', ['Write the problem in two sentences', 'Talk to one likely user', 'List the event’s judging criteria']),
      step(2, 'Scope the MVP', 'Choose one journey that works end to end.', ['Write the demo script', 'Sketch three screens', 'Cut anything outside the script']),
      step(3, 'Build', 'Get a thin slice running early, then improve it.', ['Set up the repository and deploy', 'Build the core flow with sample data', 'Handle empty and error states']),
      step(4, 'Demo and submit', 'Make the result easy to judge.', ['Test on a phone', 'Record a backup demo video', 'Write the submission summary']),
    ],
    sources: [
      { title: 'Official event rulebook', note: 'Not attached. Add your event’s rules before relying on constraints.', verified: false },
      { title: 'Problem statement', note: `Your own words: “${subject}”.`, verified: true },
      { title: 'Prior work search', note: 'Not performed in this demo. No papers or links have been checked.', verified: false },
    ],
  }
}

export function answerFor(question: string): string {
  const q = question.toLowerCase()
  if (/(stack|tech|framework|language)/.test(q)) return 'Pick what your team already knows. Learning a new framework during the event costs more than it earns. React with a simple REST API is a safe default for a web demo.'
  if (/(pitch|demo|present)/.test(q)) return 'Open with the person who has the problem, show the working flow within 30 seconds, then explain one technical decision you are proud of.'
  if (/(team|role)/.test(q)) return 'Cover three jobs: someone who owns the demo, someone who owns data and APIs, and someone who owns the story and testing.'
  if (/(test|bug|error)/.test(q)) return 'Test the demo path on a clean browser and a phone. Fix anything on that path first and note other bugs for later.'
  return 'Break that into the smallest thing you can check in an hour. Tell me what you tried and what happened, and I can suggest the next step. This is a mock response.'
}
