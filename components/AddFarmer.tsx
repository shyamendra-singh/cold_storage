'use client'

import { useState } from 'react'

export default function AddFarmer({ onAdd }: { onAdd: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [village, setVillage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/farmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, village })
      })
      if (res.ok) {
        setName('')
        setPhone('')
        setVillage('')
        onAdd()
      } else {
        const body = await res.json()
        setError(body?.error || 'Unable to add farmer')
      }
    } catch (err) {
      console.error('Failed to add farmer:', err)
      setError('Failed to add farmer. Please check server status.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 text-purple-700 font-semibold">
        <span className="text-xl"><i className="opacity-90">+</i></span>
        <span>Add New Farmer</span>
      </div>
      <div className="space-y-1">
        <input
          type="text"
          placeholder="Farmer Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="form-input w-full p-2 border rounded focus:ring-indigo-500"
        />
        <p className="text-xs text-slate-500">Name is required.</p>
      </div>
      <div className="space-y-1">
        <input
          type="text"
          placeholder="Phone (1234567890)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <p className="text-xs text-slate-500">Optional.</p>
      </div>
      <div className="space-y-1">
        <input
          type="text"
          placeholder="Village/City"
          value={village}
          onChange={(e) => setVillage(e.target.value)}
          className="w-full p-2 border rounded"
        />
        <p className="text-xs text-slate-500">Optional.</p>
      </div>
      <button type="submit" disabled={loading} className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50">
        {loading ? 'Adding...' : 'Add Farmer'}
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </form>
  )
}