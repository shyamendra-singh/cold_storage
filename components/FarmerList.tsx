'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FaSearch, FaUsers, FaClipboardList, FaEdit, FaTrash } from 'react-icons/fa'
import AddFarmer from './AddFarmer'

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

export default function FarmerList({ farmers, onUpdate }: { farmers: Farmer[], onUpdate: () => void }) {
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null)
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editVillage, setEditVillage] = useState('')

  const farmerList = Array.isArray(farmers) ? farmers : []

  const filteredFarmers = farmerList.filter(farmer =>
    farmer.name.toLowerCase().includes(search.toLowerCase())
  )

  const calculateStats = (farmer: Farmer) => {
    let totalDeposited = 0
    let totalWithdrawn = 0
    let totalPaid = 0

    farmer.seasons.forEach(season => {
      season.transactions.forEach(txn => {
        if (txn.type === 'deposit' && txn.bags) totalDeposited += txn.bags
        if (txn.type === 'withdrawal' && txn.bags) totalWithdrawn += txn.bags
        if (txn.type === 'payment' && txn.amount) totalPaid += txn.amount
        if (txn.type === 'withdrawal' && txn.payment) totalPaid += txn.payment
      })
    })

    return {
      deposited: totalDeposited,
      withdrawn: totalWithdrawn,
      remaining: totalDeposited - totalWithdrawn,
      paid: totalPaid
    }
  }

  const handleEdit = (farmer: Farmer) => {
    setEditingFarmer(farmer)
    setEditName(farmer.name)
    setEditPhone(farmer.phone || '')
    setEditVillage(farmer.village || '')
  }

  const saveEdit = async () => {
    if (!editingFarmer) return
    try {
      const res = await fetch(`/api/farmers/${editingFarmer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, phone: editPhone, village: editVillage })
      })
      if (res.ok) {
        setEditingFarmer(null)
        onUpdate()
      }
    } catch (error) {
      console.error('Failed to edit farmer:', error)
    }
  }

  const handleDelete = async (farmerId: string) => {
    if (!confirm('Are you sure you want to delete this farmer?')) return
    try {
      const res = await fetch(`/api/farmers/${farmerId}`, { method: 'DELETE' })
      if (res.ok) onUpdate()
    } catch (error) {
      console.error('Failed to delete farmer:', error)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <h2 className="text-xl font-semibold flex items-center gap-2"><FaUsers /> Farmers</h2>
        <button onClick={() => setShowAdd(true)} className="btn-secondary px-4 py-2 rounded flex items-center gap-2"><FaClipboardList /> Add Farmer</button>
      </div>
      <div className="relative">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search farmers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input w-full pl-10 p-3 border rounded-lg shadow-sm"
        />
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Add New Farmer</h3>
            <AddFarmer onAdd={() => { onUpdate(); setShowAdd(false) }} />
            <button onClick={() => setShowAdd(false)} className="mt-4 text-slate-500 hover:text-slate-700">Cancel</button>
          </div>
        </div>
      )}
      {editingFarmer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Edit Farmer</h3>
            <div className="space-y-3">
              <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Name" className="form-input w-full p-2 border rounded" />
              <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="Phone" className="form-input w-full p-2 border rounded" />
              <input value={editVillage} onChange={e => setEditVillage(e.target.value)} placeholder="Village" className="form-input w-full p-2 border rounded" />
              <div className="flex gap-2">
                <button onClick={saveEdit} className="btn-success px-4 py-2 rounded">Save</button>
                <button onClick={() => setEditingFarmer(null)} className="btn-danger px-4 py-2 rounded">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredFarmers.map(farmer => {
          const stats = calculateStats(farmer)
          return (
            <div key={farmer.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{farmer.name}</h3>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(farmer)} className="text-blue-500 hover:text-blue-700 p-1"><FaEdit /></button>
                  <button onClick={() => handleDelete(farmer.id)} className="text-red-500 hover:text-red-700 p-1"><FaTrash /></button>
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-400">Phone: {farmer.phone || 'N/A'}</p>
              <p className="text-slate-600 dark:text-slate-400">Village: {farmer.village || 'N/A'}</p>
              <p className={`font-semibold ${stats.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>Remaining Bags: {stats.remaining}</p>
              <Link href={`/farmer/${farmer.id}`} className="text-blue-600 hover:text-blue-800 font-medium mt-2 inline-block">View Ledger →</Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}