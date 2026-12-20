import headshot from './assets/headshot.jpg'
import { StitchedName } from './StitchedName'

export default function App() {
  return (
    <>
      <header className='hero'>
        <h1>
          <StitchedName lines={['ANNE', 'GLINES']} />
        </h1>
        <p className='lede'>
          Game developer in Los Angeles. I make game UI run fast and build the services behind
          player progression.
        </p>      </header>

      <main>
        <section aria-labelledby='about'>
          <h2 id='about'>About</h2>
          <div className='about'>
            <img src={headshot} alt='Anne Glines' width={160} height={160} />
            <div>
              <p>
                I started out as a full stack web engineer and found my way into game development.
                Now I work in both custom game engines and Unreal Engine, focused on UI performance
                and on the services that power progression features. On the backend I ship in Go
                and Java.
              </p>
              <p>
                My web background is React and TypeScript on the frontend, and Node.js on the
                backend in Express or AWS Lambda APIs. I've also shipped C#, Ruby on Rails, and
                Elixir with Absinthe.
              </p>
              <p>
                Away from the keyboard I play video games with friends, and I cross-stitch, crochet
                and knit.
              </p>
            </div>
          </div>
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
