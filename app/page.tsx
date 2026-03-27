'use client'

import { useState, useEffect } from 'react'
import FarmerList from '@/components/FarmerList'
import Stats from '@/components/Stats'
import { FaHome, FaChartBar } from 'react-icons/fa'

interface Farmer {
  id: string
  name: string
  phone?: string
  village?: string
  seasons: Season[]
}

interface Season {
  transactions: Transaction[]
}

interface Transaction {
  type: string
  bags?: number
  payment?: number
  amount?: number
}

export default function Home() {
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFarmers()
  }, [])

  const fetchFarmers = async () => {
    try {
      const res = await fetch('/api/farmers')
      const data = await res.json()
      setFarmers(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to fetch farmers:', error)
      setFarmers([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 to-cyan-100 dark:from-slate-900 dark:to-cyan-950 p-4">
      <div className="flex items-center gap-2 mb-4 text-indigo-700 dark:text-indigo-200 text-2xl font-bold"><FaHome /> Cold Storage Management System</div>
      <Stats farmers={farmers} />
      <FarmerList farmers={farmers} onUpdate={fetchFarmers} />
    </main>
  )
}