// Demo data: 282 made-up companies, written as a CSV and sent through the same import as a real file.
// The counts per signal are fixed. Only the order of the rows and the dates are shuffled,
// always the same way (the "random" numbers start from a fixed seed).

import { config } from '../config'
import { FIELD_ORDER } from './mapping'

// signal, accounts, replies, meetings, wins
const PLAN: [string, number, number, number, number][] = [
  ['Hiring for a key role', 52, 24, 18, 5],
  ['New regulation', 48, 17, 11, 3],
  ['Recent funding round', 60, 14, 7, 1],
  ['New office opened', 40, 10, 6, 1],
  ['Generic industry list', 70, 6, 2, 0],
  ['Competitor contract ending', 12, 5, 4, 1],
]

const FIRST = ['Aldervane', 'Briskwell', 'Coltmere', 'Dunmarrow', 'Emberlyn', 'Fathomby', 'Gablewick', 'Harrowden', 'Isletra', 'Junovar', 'Kestrow', 'Lumenark', 'Marrowby', 'Nettlecombe', 'Orchala', 'Pylonis', 'Quarrow', 'Rivetta', 'Sablecourt', 'Tallowmere', 'Umbrey', 'Vespera', 'Wrenfold', 'Yarrowick']
const SECOND = ['Freight', 'Labs', 'Health', 'Robotics', 'Analytics', 'Foods', 'Energy', 'Payments', 'Logistics', 'Studio', 'Systems', 'Biotech']

// A tiny random number generator that always gives the same sequence.
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export const DEMO_FILE_NAME = 'demo-data.csv'

export function demoCsv(): string {
  const random = seeded(282)

  const outcomes: string[][] = []
  for (const [signal, accounts, replies, meetings, wins] of PLAN) {
    for (let i = 0; i < accounts; i++) {
      outcomes.push([signal, i < replies ? '1' : '0', i < meetings ? '1' : '0', i < wins ? '1' : '0'])
    }
  }

  const names = shuffle(FIRST.flatMap((a) => SECOND.map((b) => `${a} ${b}`)), random)
  const start = Date.UTC(2026, 8, 1) // 1 September 2026
  const lines = shuffle(outcomes, random).map(([signal, replied, meeting, won], i) => {
    const day = new Date(start + Math.floor(random() * 91) * 86_400_000).toISOString().slice(0, 10)
    return [names[i], signal, day, replied, meeting, won].join(',')
  })

  const header = FIELD_ORDER.map((field) => config.fields[field].name).join(',')
  return [header, ...lines].join('\n')
}
