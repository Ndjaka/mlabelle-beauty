'use client'

import { useState } from 'react'

export function ReviewStarField() {
  const [rating, setRating] = useState(5)

  return (
    <fieldset>
      <legend className="label-caps text-foreground">Votre note *</legend>
      <div className="mt-3 flex gap-2" aria-label={`${rating} étoiles sur 5`}>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className="cursor-pointer">
            <input
              className="peer sr-only"
              checked={rating === value}
              name="rating"
              onChange={() => setRating(value)}
              required
              type="radio"
              value={value}
            />
            <span
              aria-hidden="true"
              className={`text-3xl transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-secondary ${
                value <= rating ? 'text-secondary' : 'text-outline-variant'
              }`}
            >
              ★
            </span>
            <span className="sr-only">{value} étoile{value > 1 ? 's' : ''}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
