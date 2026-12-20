import { useState } from 'react'

// Rebuild of the Popdog card: hovering slides a stream thumbnail down; the menu slides up
// and pushes the thumbnail away, and closing the menu lets the thumbnail push it back down.
export function StreamerCard() {
  const [hovered, setHovered] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div
      className='streamer-card'
      data-thumb={hovered && !menuOpen ? 'shown' : 'hidden'}
      data-menu={menuOpen ? 'open' : 'closed'}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      // touch has no hover, so a tap on the card (not a button) toggles the thumbnail
      onPointerUp={(e) => {
        if (e.pointerType !== 'mouse' && !(e.target as Element).closest('button'))
          setHovered((h) => !h)
      }}
    >
      <div className='sc-thumb' aria-hidden='true'>
        <span className='sc-live'>Live</span>
      </div>

      <div className='sc-body'>
        <div className='sc-avatar' aria-hidden='true'>
          FS
        </div>
        <p className='sc-name'>FakeStreamerName</p>
        <p className='sc-meta'>
          <span className='sc-dot' /> 1,284 watching
        </p>
        <p className='sc-game'>Cozy Farm Sim</p>
      </div>

      <div className='sc-actions'>
        <button type='button'>Profile</button>
        <button type='button' aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          Menu
        </button>
      </div>

      <div className='sc-menu' inert={!menuOpen}>
        <button type='button'>Follow</button>
        <button type='button'>Share</button>
        <button type='button'>Hide channel</button>
        <button type='button' onClick={() => setMenuOpen(false)}>
          Close
        </button>
      </div>
    </div>
  )
}
