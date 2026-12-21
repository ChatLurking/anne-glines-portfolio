import { useEffect, useState } from 'react'
import { StitchedName } from './StitchedName'
import { projects } from './projects'

export default function App() {
  // Filled in after load so the address never appears in the prerendered HTML, where
  // scrapers that don't run JavaScript would find it. Base64 because the minifier folds plain
  // string joins (even String.fromCharCode) back into the full address in the bundle.
  const [email, setEmail] = useState<string | null>(null)
  useEffect(() => setEmail(atob('YW5uZWdsaW5lc0BnbWFpbC5jb20=')), [])

  return (
    <>
      <header className='hero'>
        <h1>
          <span className='visually-hidden'>Anne Glines</span>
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
          <p>
            I started out as a full stack web engineer and found my way into game development, and
            I'm now on Teamfight Tactics at Riot Games. I've worked in both custom game engines and
            Unreal Engine, focused on UI performance and on the services that power progression
            features. My backend work is in Go and Java.
          </p>
          <p>
            My web background is React and TypeScript on the frontend, and Node.js on the backend in
            Express or AWS Lambda APIs. I've also shipped C#, Rails and Elixir.
          </p>
          <p>
            Away from the keyboard I play video games with friends, and I cross-stitch, crochet and
            knit.
          </p>
        </section>

        <section aria-labelledby='work'>
          <h2 id='work'>Work</h2>
          {/* index keys are safe: these lists are static and never reorder */}
          {projects.map((p, i) => (
            <article key={`project-name-${i}`} className='project'>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              {p.details?.length ? (
                <ul>
                  {p.details.map((d, j) => (
                    <li key={`detail-${i}-${j}`}>{d}</li>
                  ))}
                </ul>
              ) : null}
              {p.result && <p>{p.result}</p>}
              {p.demo && <div className='demo'>{p.demo}</div>}
            </article>
          ))}
        </section>

        <section aria-labelledby='contact'>
          <h2 id='contact'>Contact</h2>
          <p>
            The quickest way to reach me is{' '}
            {email ? <a href={`mailto:${email}`}>{email}</a> : 'by email'}. I'm also on{' '}
            <a href='https://www.linkedin.com/in/anne-glines-874064aa/'>LinkedIn</a>.
          </p>
        </section>
      </main>

      {/* the year is baked in at build time and may be a year behind until the next deploy */}
      <footer suppressHydrationWarning>© {new Date().getFullYear()} Anne Glines</footer>
    </>
  )
}
