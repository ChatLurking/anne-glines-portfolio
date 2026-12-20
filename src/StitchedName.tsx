// 5x7 bitmap letters, stitched as cross-stitch X's on an aida-cloth grid.
const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  S: ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'],
}

if (import.meta.env.DEV) {
  for (const [k, rows] of Object.entries(GLYPHS))
    console.assert(rows.length === 7 && rows.every((r) => r.length === 5), `bad glyph ${k}`)
}

const CELL = 10
const PAD = 2 // empty cells of cloth around the stitching

function stitches(lines: string[]) {
  const out: { x: number; y: number }[] = []
  lines.forEach((word, li) =>
    [...word].forEach((ch, ci) =>
      GLYPHS[ch].forEach((row, ry) =>
        [...row].forEach((c, rx) => {
          if (c === '#') out.push({ x: PAD + ci * 6 + rx, y: PAD + li * 9 + ry })
        }),
      ),
    ),
  )
  return out
}

export function StitchedName({ lines }: { lines: string[] }) {
  const cols = PAD * 2 + Math.max(...lines.map((l) => l.length * 6 - 1))
  const rows = PAD * 2 + lines.length * 9 - 2
  const all = stitches(lines)
  const maxX = Math.max(...all.map((s) => s.x))

  return (
    <svg
      className='stitched'
      viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
      role='img'
      aria-label={lines.join(' ')}
    >
      <defs>
        <pattern id='aida' width={CELL} height={CELL} patternUnits='userSpaceOnUse'>
          <circle cx='0' cy='0' r='0.9' className='aida-hole' />
        </pattern>
      </defs>
      <rect width='100%' height='100%' fill='url(#aida)' />
      {all.map(({ x, y }) => {
        const x0 = x * CELL + 1.5
        const y0 = y * CELL + 1.5
        const x1 = x0 + CELL - 3
        const y1 = y0 + CELL - 3
        // stitch left to right, row by row of letters, like working across the cloth
        const delay = `${(x / maxX) * 1.2 + y * 0.01}s`
        return (
          <g key={`${x}-${y}`} style={{ animationDelay: delay }} className='stitch'>
            <line x1={x0} y1={y1} x2={x1} y2={y0} />
            <line x1={x0} y1={y0} x2={x1} y2={y1} />
          </g>
        )
      })}
    </svg>
  )
}
