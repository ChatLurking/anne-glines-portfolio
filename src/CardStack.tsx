import { useState } from 'react'

const CARDS = [
  { name: 'Dapp One', color: '#127c6e' },
  { name: 'Dapp Two', color: '#d4436b' },
  { name: 'Dapp Three', color: '#3d5a99' },
  { name: 'Dapp Four', color: '#c9861a' },
]

// Next flings the top card up and away; when its animation ends it rejoins the back of the deck.
export function CardStack() {
  const [order, setOrder] = useState(CARDS.map((_, i) => i))
  const [flying, setFlying] = useState<number | null>(null)

  function landAtBack() {
    setOrder((o) => [...o.slice(1), o[0]])
    setFlying(null)
  }

  return (
    <div className='card-stack'>
      <div className='cs-deck'>
        {order.map((id, depth) => (
          <div
            key={id}
            className={id === flying ? 'cs-card cs-fly' : 'cs-card'}
            style={{
              zIndex: CARDS.length - depth,
              transform: `translate(${depth * 10}px, ${depth * -6}px)`,
              background: `repeating-linear-gradient(-45deg, ${CARDS[id].color} 0 16px, color-mix(in srgb, ${CARDS[id].color} 85%, white) 16px 32px)`,
            }}
            aria-hidden={depth !== 0}
            onAnimationEnd={landAtBack}
          >
            <span className='cs-name'>{CARDS[id].name}</span>
          </div>
        ))}
      </div>
      <button type='button' onClick={() => flying === null && setFlying(order[0])}>
        Next
      </button>
    </div>
  )
}
