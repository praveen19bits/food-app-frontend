import { useEffect, useState } from 'react'

const COLORS = ['#7d1c3d', '#c9872b', '#2f6f62', '#4a5d8a', '#a4502f', '#6b4a7d']
// The last slice is next to the first, so it must not have the same color.
const sliceColor = (index, count) =>
  index > 0 && index === count - 1 && index % COLORS.length === 0
    ? COLORS[1]
    : COLORS[index % COLORS.length]

const TURNS = 5
const SPIN_MS = 4500

const point = (degrees, radius) => {
  const radians = ((degrees - 90) * Math.PI) / 180
  return [100 + radius * Math.cos(radians), 100 + radius * Math.sin(radians)]
}

function slice(from, to) {
  const [x1, y1] = point(from, 96)
  const [x2, y2] = point(to, 96)
  return `M100 100 L${x1} ${y1} A96 96 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2} Z`
}

// Spins between the tied restaurants and stops at the winner (UC-015). The server has
// already drawn the winner; the wheel only shows it.
export default function Wheel({ names, winnerIndex, onDone }) {
  const [spinning, setSpinning] = useState(false)
  const size = 360 / names.length
  // Turns the middle of the winner's slice up to the pointer.
  const target = TURNS * 360 - (winnerIndex + 0.5) * size

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = requestAnimationFrame(() => setSpinning(true))
    const done = setTimeout(onDone, reducedMotion ? 0 : SPIN_MS + 400)
    return () => {
      cancelAnimationFrame(start)
      clearTimeout(done)
    }
  }, [onDone])

  return (
    <div className="wheel" role="img" aria-label={`The wheel is spinning between ${names.join(', ')}`}>
      <div className="wheel-pointer" aria-hidden="true"></div>
      <svg
        viewBox="0 0 200 200"
        style={{
          transform: `rotate(${spinning ? target : 0}deg)`,
          transition: `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.1, 1)`
        }}
      >
        {names.map((name, index) => (
          <g key={index}>
            <path
              d={slice(index * size, (index + 1) * size)}
              fill={sliceColor(index, names.length)}
              stroke="white"
            />
            <text
              x="100"
              y="26"
              textAnchor="middle"
              fill="white"
              fontSize={names.length > 5 ? 7 : 10}
              fontWeight="600"
              transform={`rotate(${(index + 0.5) * size} 100 100)`}
            >
              {name.length > 16 ? `${name.slice(0, 15)}…` : name}
            </text>
          </g>
        ))}
        <circle cx="100" cy="100" r="12" fill="white" />
      </svg>
    </div>
  )
}
