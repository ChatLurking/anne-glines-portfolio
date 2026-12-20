import headshot from './assets/headshot.jpg'
import type { ReactNode } from 'react'
import { StitchedName } from './StitchedName'
import { StreamerCard } from './StreamerCard'
import { CardStack } from './CardStack'
import tourRoom from './assets/tour-collection-room.webp'
import tourComplete from './assets/tour-collection-complete.webp'

const projects: { title: string; body: string; demo: ReactNode }[] = [
  {
    title: 'Tour Collection, Teamfight Tactics Set 19',
    demo: (
      <>
        <figure>
          <img
            src={tourRoom}
            alt='A cozy bedroom with a pegboard of keepsakes, a desk, posters and a guitar.'
            width={1080}
            height={579}
            loading='lazy'
          />
          <figcaption>The Tour Collection room.</figcaption>
        </figure>
        <figure>
          <img
            src={tourComplete}
            alt='The room filled with collectibles, a memory journal tracker and a reward track completed at 360 of 360.'
            width={1080}
            height={498}
            loading='lazy'
          />
          <figcaption>A completed collection, with every milestone reward claimed.</figcaption>
        </figure>
      </>
    ),
    body: `I was tech lead for the Tour Collection in Set 19 of Teamfight Tactics. As players
      progress through the set, their room fills with collectibles and they earn rewards at
      each milestone.`,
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
    body: `A prototype I built at Dapper Labs for flipping through a stack of cards one at a time. Next flings the top
      card up and out of the way, and it rejoins the back of the stack. Press Next to try it.`,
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
                backend in Express or AWS Lambda APIs. I've also shipped C#, Ruby on Rails and
                Elixir with Absinthe.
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
              <div className='demo'>{p.demo}</div>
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
