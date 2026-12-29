'use client'

import { useState } from 'react'
import { contacts } from '@/lib/site-data'

export default function CoverageRequest() {
  const [location, setLocation] = useState('')
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        const message = 'Please check service availability at ' + location.trim()
        window.location.assign(
          contacts.installations.whatsapp.href + '?text=' + encodeURIComponent(message),
        )
      }}
    >
      <label className="block font-serif text-2xl font-bold" htmlFor="location">
        Where do you need service?
      </label>
      <input
        required
        id="location"
        maxLength={180}
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        placeholder="Street, neighbourhood or town"
        className="field"
      />
      <p className="text-body text-sm">
        Send your enquiry in WhatsApp so our team can confirm availability.
      </p>
      <button className="action" disabled={!location.trim()}>
        Continue to WhatsApp
      </button>
    </form>
  )
}
