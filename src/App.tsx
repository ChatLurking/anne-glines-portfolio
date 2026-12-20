import headshot from './assets/headshot.jpg'
import type { ReactNode } from 'react'
import { StitchedName } from './StitchedName'
import { StreamerCard } from './StreamerCard'
import { CardStack } from './CardStack'

const projects: {
  title: string
  body: string
  details?: string[]
  result?: string
  demo?: ReactNode
}[] = [
  {
    title: 'Tour Collection, Teamfight Tactics Set 19',
    body: `I was tech lead for the Tour Collection: a customizable room that fills with
      collectibles as players progress through the set. I led it from first idea to launch with
      3 engineers, a visual designer, a UX designer, 2 game designers and a motion graphics
      artist. I owned the architecture, planning, breaking up the work and code reviews, and
      worked with teams across Riot, including central services, branding and comms.`,
    details: [
      `Kept the screen within its memory budget despite hundreds of illustrations and a full
        soundtrack, by optimizing art before it reached the engine and building on what Unreal
        optimizes for us.`,
      `Tested on minimum-spec mobile devices throughout development to catch problems early.`,
      `Worked with motion graphics and visual design so animated and static items can fill the
        same customizable room slot.`,
      `Rewrote the in-game mission tracking system to load orders of magnitude more missions
        per player in a game, to support the missions that feed the progression track.`,
    ],
    result: `It shipped on time with no launch issues, players responded well, and much of the
      work is being reused in later sets.`,
  },
  {
    title: 'Battle pass and progression migration to Unreal Engine, Teamfight Tactics',
    body: `I was tech lead for moving Teamfight Tactics' battle passes and progression into
      Unreal Engine. With 2 engineers, 2 visual designers and a motion graphics artist, we
      brought every existing battle pass feature over from the Hextech Engine into Unreal.`,
    details: [
      `Planned the engineering work and helped plan the visual design and motion graphics
        work.`,
      `Onboarded engineers, visual designers and our motion graphics artist to Unreal and the
        new TFT codebase.`,
      `Taught the team when something belongs in code and when in Blueprints, to keep the UI
        running smoothly.`,
      `Built custom Unreal widgets, including a more robust virtualized list that supports
        multiple view models and renders a different widget for each.`,
    ],
  },
  {
    title: 'Animated streamer card',
    demo: <StreamerCard />,
    body: `A rebuild of a card animation I made at Popdog. The original showed a streamer's
      avatar, live status, viewer count and game, with buttons for their profile and a menu.
      Hovering slid in a stream thumbnail; opening the menu pushed it away, and closing the menu
      let the thumbnail push it back down. Hover over or tap the card, then open its menu.`,
  },
  {
    title: 'Card stack',
    demo: <CardStack />,
    body: `A prototype I built at Dapper Labs for flipping through a stack of cards one at a
      time. Next flings the top card up and out of the way, and it rejoins the back of the
      stack. Press Next to try it.`,
  },
]

export default function App() {
  return (
    <>
      <header className='hero'>
        <h1>
          <StitchedName lines={['ANNE', 'GLINES']} />
        </h1>
        <p className='lede'>
          Senior Software Engineer at Riot Games in Los Angeles, working on Teamfight Tactics. I
          make game UI run fast and build the services behind player progression.
        </p>
      </header>

      <main>
        <section aria-labelledby='about'>
          <h2 id='about'>About</h2>
          <div className='about'>
            <img src={headshot} alt='Anne Glines' width={160} height={160} />
            <div>
              <p>
                I started out as a full stack web engineer and found my way into game development,
                and I'm now on Teamfight Tactics at Riot Games. I've worked in both custom game
                engines and Unreal Engine, focused on UI performance and on the services that power
                progression features. My backend work is in Go and Java.
              </p>
              <p>
                My web background is React and TypeScript on the frontend, and Node.js on the
                backend in Express or AWS Lambda APIs. I've also shipped C#, Rails and Elixir.
              </p>
              <p>
                Away from the keyboard I play video games with friends, and I cross-stitch, crochet
                and knit.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby='work'>
          <h2 id='work'>Work</h2>
          {projects.map((p) => (
            <article key={p.title} className='project'>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              {p.details && (
                <ul>
                  {p.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
              {p.result && <p>{p.result}</p>}
              {p.demo && <div className='demo'>{p.demo}</div>}
            </article>
          ))}
        </section>

        <section aria-labelledby='contact'>
          <h2 id='contact'>Contact</h2>
          <p>
            The quickest way to reach me is{' '}
            <a href='mailto:anneglines@gmail.com'>anneglines@gmail.com</a>. I'm also on{' '}
            <a href='https://www.linkedin.com/in/anne-glines-874064aa/'>LinkedIn</a>.
          </p>
        </section>
      </main>

      <footer>© {new Date().getFullYear()} Anne Glines</footer>
    </>
  )
}
