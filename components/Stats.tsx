'use client'

import { useState, useEffect } from 'react'

interface Farmer {
  seasons: Season[]
}

interface Season {
  transactions: Transaction[]
}

interface Transaction {
  type: string
  bags?: number
}

export default function Stats({ farmers }: { farmers: Farmer[] | undefined }) {
  const [settings, setSettings] = useState({ totalCapacity: 1000, rentPerBag: 10 })

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings)
  }, [])

  const farmerList = Array.isArray(farmers) ? farmers : []

  const totalFarmers = farmerList.length

  const totalBags = farmerList.reduce((sum, farmer) => {
    const seasonTotal = (Array.isArray(farmer.seasons) ? farmer.seasons : []).reduce((s, season) => {
      const txnTotal = (Array.isArray(season.transactions) ? season.transactions : []).reduce((t, txn) => {
        if (txn.type === 'deposit' && txn.bags) return t + txn.bags
        if (txn.type === 'withdrawal' && txn.bags) return t - txn.bags
        return t
      }, 0)
      return s + txnTotal
    }, 0)
    return sum + seasonTotal
  }, 0)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-blue-500">👥</span> Total Farmers</h3>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalFarmers}</p>
      </div>
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-green-500">📦</span> Total Bags Stored</h3>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalBags}</p>
      </div>
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-orange-500">🏭</span> Remaining Capacity</h3>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{settings.totalCapacity - totalBags}</p>
      </div>
    </div>
  )
}