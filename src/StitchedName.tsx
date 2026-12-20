// 5x7 bitmap letters, worked as a tapestry crochet swatch: every cell is a loop, the letters
// in teal yarn and the background in a pale one.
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
const PAD = 2 // background rows and columns around the letters
const BUILD_SECONDS = 1.4

function letterCells(lines: string[]) {
  const filled = new Set<string>()
  lines.forEach((word, li) =>
    [...word].forEach((ch, ci) =>
      GLYPHS[ch].forEach((row, ry) =>
        [...row].forEach((c, rx) => {
          if (c === '#') filled.add(`${PAD + ci * 6 + rx},${PAD + li * 9 + ry}`)
        }),
      ),
    ),
  )
  return filled
}

export function StitchedName({ lines }: { lines: string[] }) {
  const cols = PAD * 2 + Math.max(...lines.map((l) => l.length * 6 - 1))
  const rows = PAD * 2 + lines.length * 9 - 2
  const filled = letterCells(lines)
  const loops = []

  for (let y = 0; y < rows; y++) {
    const row = rows - 1 - y // crochet is worked from the bottom up
    for (let x = 0; x < cols; x++) {
      const pos = row % 2 === 0 ? x : cols - 1 - x // turning at the end of each row
      const delay = ((row * cols + pos) / (rows * cols)) * BUILD_SECONDS
      const cx = x * CELL + CELL / 2
      const cy = y * CELL + CELL / 2
      loops.push(
        <g
          key={`${x},${y}`}
          className={filled.has(`${x},${y}`) ? 'loop loop-letter' : 'loop'}
          style={{ animationDelay: `${delay}s` }}
        >
          {/* rows lean alternately, like stitches worked back and forth */}
          <g transform={`rotate(${y % 2 ? 14 : -14} ${cx} ${cy})`}>
            <ellipse className='yarn' cx={cx} cy={cy} rx={4.6} ry={5.8} />
            <ellipse className='hole' cx={cx} cy={cy + 0.4} rx={1.5} ry={2.6} />
          </g>
        </g>,
      )
    }
  }

  return (
    <svg
      className='stitched'
      viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
      aria-hidden='true' // the heading's real text sits beside it, visually hidden
    >
      {loops}
    </svg>
  )
}
