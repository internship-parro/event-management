import { useState } from 'react'

// Shows the event image, or a coloured block with the first letter if there is
// no image or it fails to load.
export default function Banner({ event, className = '' }) {
  const [broken, setBroken] = useState(false)

  if (event.banner_url && !broken) {
    return (
      <img
        className={className}
        src={event.banner_url}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
      />
    )
  }
  return (
    <div
      className={`${className} flex items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-600 text-3xl font-bold text-white`}
      aria-hidden="true"
    >
      {event.title.charAt(0).toUpperCase()}
    </div>
  )
}