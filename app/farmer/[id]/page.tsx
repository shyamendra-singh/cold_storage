'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import * as XLSX from 'xlsx'
import { FaChevronLeft, FaFileExcel, FaPrint, FaCalendarAlt, FaWallet, FaCoins, FaTrash, FaEdit } from 'react-icons/fa'

interface Transaction {
    id: string
    type: 'deposit' | 'withdrawal' | 'payment'
    bags?: number
    payment?: number
    amount?: number
    date: string
    note?: string
}

interface Season {
    id: string
    seasonName: string
    rentPerBag: number
    transactions: Transaction[]
}

interface Farmer {
    id: string
    name: string
    phone?: string
    village?: string
    seasons: Season[]
}

export default function FarmerLedger() {
    const params = useParams() as { id: string }
    const router = useRouter()
    const [farmer, setFarmer] = useState<Farmer | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [seasonName, setSeasonName] = useState('')
    const [rentPerBag, setRentPerBag] = useState(150)
    const [txnType, setTxnType] = useState<'deposit' | 'withdrawal' | 'payment'>('deposit')
    const [bags, setBags] = useState(0)
    const [payment, setPayment] = useState(0)
    const [note, setNote] = useState('')
    const [activeSeasonId, setActiveSeasonId] = useState<string>('')
    const [editingTxn, setEditingTxn] = useState<Transaction | null>(null)
    const [editTxnType, setEditTxnType] = useState<'deposit' | 'withdrawal' | 'payment'>('deposit')
    const [editBags, setEditBags] = useState(0)
    const [editPayment, setEditPayment] = useState(0)
    const [editNote, setEditNote] = useState('')

    useEffect(() => {
        if (!params?.id) return
        fetchFarmer()
    }, [params?.id])

    const fetchFarmer = async () => {
        setLoading(true)
        setError('')
        try {
            const res = await fetch(`/api/farmers/${params.id}`)
            if (!res.ok) throw new Error('Farmer not found')
            const data = await res.json()
            setFarmer(data)
            if (data?.seasons?.[0]?.id) setActiveSeasonId(data.seasons[0].id)
        } catch (err) {
            setError('Unable to load farmer ledger')
        } finally {
            setLoading(false)
        }
    }

    const summary = useMemo(() => {
        if (!farmer) return null

        let totalDeposit = 0
        let totalWithdrawal = 0
        let totalRent = 0
        let totalPaid = 0

        farmer.seasons.forEach(s => {
            const seasonDeposit = s.transactions.reduce((agg, txn) => agg + (txn.type === 'deposit' ? (txn.bags || 0) : 0), 0)
            const seasonWithdrawal = s.transactions.reduce((agg, txn) => agg + (txn.type === 'withdrawal' ? (txn.bags || 0) : 0), 0)
            const seasonPaid = s.transactions.reduce((agg, txn) => {
                let amount = 0
                if (txn.type === 'payment') amount += txn.amount || 0
                if (txn.type === 'withdrawal') amount += txn.payment || 0
                return agg + amount
            }, 0)
            totalDeposit += seasonDeposit
            totalWithdrawal += seasonWithdrawal
            totalRent += seasonDeposit * s.rentPerBag
            totalPaid += seasonPaid
        })

        return {
            totalDeposit,
            totalWithdrawal,
            remaining: totalDeposit - totalWithdrawal,
            totalRent,
            totalPaid,
            pending: totalRent - totalPaid
        }
    }, [farmer])

    const activeSeason = useMemo(() => {
        if (!farmer) return null
        return farmer.seasons.find(c => c.id === activeSeasonId) || farmer.seasons[0] || null
    }, [farmer, activeSeasonId])

    const addSeason = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!farmer) return

        try {
            const res = await fetch(`/api/farmers/${farmer.id}/seasons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ seasonName, rentPerBag: Number(rentPerBag) })
            })
            if (!res.ok) throw new Error('Failed')
            setSeasonName('')
            setRentPerBag(10)
            await fetchFarmer()
        } catch (err) {
            console.error(err)
        }
    }

    const addTransaction = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!farmer || !activeSeason) return

        const payload: any = { type: txnType, note, date: new Date().toISOString() }
        if (txnType === 'deposit' || txnType === 'withdrawal') payload.bags = Number(bags)
        if (txnType === 'withdrawal') payload.payment = Number(payment)
        if (txnType === 'payment') payload.amount = Number(payment)

        try {
            const res = await fetch(`/api/farmers/${farmer.id}/seasons/${activeSeason.id}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            if (!res.ok) throw new Error('Failed to add transaction')
            setBags(0)
            setPayment(0)
            setNote('')
            await fetchFarmer()
        } catch (err) {
            console.error(err)
        }
    }

    const deleteTransaction = async (txnId: string) => {
        if (!confirm('Are you sure you want to delete this transaction?') || !farmer) return
        try {
            // Assuming we add a DELETE endpoint for transactions
            const res = await fetch(`/api/farmers/${farmer.id}/seasons/${activeSeasonId}/transactions/${txnId}`, { method: 'DELETE' })
            if (res.ok) await fetchFarmer()
        } catch (err) {
            console.error(err)
        }
    }

    const editTransaction = (txn: Transaction) => {
        setEditingTxn(txn)
        setEditTxnType(txn.type as any)
        setEditBags(txn.bags || 0)
        setEditPayment(txn.type === 'payment' ? txn.amount || 0 : txn.payment || 0)
        setEditNote(txn.note || '')
    }

    const saveEditTransaction = async () => {
        if (!editingTxn || !farmer || !activeSeason) return

        const payload: any = { type: editTxnType, note: editNote }
        if (editTxnType === 'deposit' || editTxnType === 'withdrawal') payload.bags = Number(editBags)
        if (editTxnType === 'withdrawal') payload.payment = Number(editPayment)
        if (editTxnType === 'payment') payload.amount = Number(editPayment)

        try {
            // Assuming we add a PUT endpoint for transactions
            const res = await fetch(`/api/farmers/${farmer.id}/seasons/${activeSeason.id}/transactions/${editingTxn.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            if (res.ok) {
                setEditingTxn(null)
                await fetchFarmer()
            }
        } catch (err) {
            console.error(err)
        }
    }

    const deleteSeason = async (seasonId: string) => {
        if (!confirm('Are you sure you want to delete this season?') || !farmer) return
        try {
            // Assuming we add a DELETE endpoint for seasons
            const res = await fetch(`/api/farmers/${farmer.id}/seasons/${seasonId}`, { method: 'DELETE' })
            if (res.ok) await fetchFarmer()
        } catch (err) {
            console.error(err)
        }
    }

    const exportExcel = () => {
        if (!farmer || !activeSeason) return
        const sheetData = activeSeason.transactions.map(txn => ({
            Date: new Date(txn.date).toLocaleString(),
            Type: txn.type,
            Bags: txn.bags || '',
            Payment: txn.type === 'payment' ? txn.amount : txn.payment || '',
            Note: txn.note || ''
        }))

        const wb = XLSX.utils.book_new()
        const ws = XLSX.utils.json_to_sheet(sheetData)
        XLSX.utils.book_append_sheet(wb, ws, 'Ledger')
        XLSX.writeFile(wb, `${farmer.name}-${activeSeason.seasonName}-ledger.xlsx`)
    }

    const printLedger = () => window.print()

    if (loading) return <div className="p-4">Loading...</div>
    if (error) return <div className="p-4 text-red-500">{error}</div>
    if (!farmer) return <div className="p-4">No farmer data</div>

    return (
        <main className="min-h-screen p-4 bg-gradient-to-br from-slate-100 to-cyan-100 dark:from-slate-900 dark:to-slate-800 text-slate-800 dark:text-slate-100">
            <button onClick={() => router.push('/')} className="mb-4 px-3 py-1 rounded btn-purple inline-flex items-center gap-1"><FaChevronLeft /> Back</button>
            <h1 className="text-2xl font-bold mb-2 text-indigo-700 dark:text-indigo-300">Ledger - {farmer.name}</h1>
            <p className="text-indigo-600 dark:text-indigo-200">Phone: {farmer.phone || 'N/A'} | Village: {farmer.village || 'N/A'}</p>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-blue-500">📥</span> Total Deposited</h3>
                    <p className="text-2xl font-bold text-green-600">{summary?.totalDeposit}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-red-500">📤</span> Withdrawn</h3>
                    <p className="text-2xl font-bold text-red-600">{summary?.totalWithdrawal}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-purple-500">⚖️</span> Remaining</h3>
                    <p className={`text-2xl font-bold ${summary?.remaining && summary.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>{summary?.remaining || 0}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-yellow-500">💰</span> Total Rent</h3>
                    <p className="text-2xl font-bold text-yellow-600">₹{summary?.totalRent}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-green-500">✅</span> Paid</h3>
                    <p className="text-2xl font-bold text-green-600">₹{summary?.totalPaid}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"><span className="text-red-500">⏳</span> Pending</h3>
                    <p className={`text-2xl font-bold ${summary?.pending && summary.pending > 0 ? 'text-red-600' : 'text-green-600'}`}>₹{summary?.pending || 0}</p>
                </div>
            </section>

            <section className="mt-4 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Seasons</h2>
                <form onSubmit={addSeason} className="space-y-3 mb-4 p-3 bg-slate-50 dark:bg-slate-700 rounded">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input value={seasonName} onChange={e => setSeasonName(e.target.value)} placeholder="Season name" required className="form-input p-2 border rounded" />
                        <input value={rentPerBag} onChange={e => setRentPerBag(Number(e.target.value))} type="number" min={0} placeholder="Rent per bag" required className="form-input p-2 border rounded" />
                        <p className="text-xs text-slate-500">Season name</p>
                        <p className="text-xs text-slate-500">Rent per bag</p>
                    </div>
                    <button type="submit" className="btn-primary px-4 py-2 rounded">Add Season</button>
                </form>
                <div className="flex gap-2 flex-wrap">
                    {farmer.seasons.map(s => (
                        <div key={s.id} className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 p-2 rounded">
                            <button onClick={() => setActiveSeasonId(s.id)} className="text-blue-700 dark:text-blue-300 font-medium">{s.seasonName}</button>
                            <button onClick={() => deleteSeason(s.id)} className="text-red-500 hover:text-red-700"><FaTrash size={14} /></button>
                        </div>
                    ))}
                </div>
            </section>

            {activeSeason && (
                <section className="mt-4 bg-white p-4 rounded shadow">
                    <h2 className="text-lg font-semibold">Active Season: {activeSeason.seasonName}</h2>
                    <p>Rent per bag: ₹{activeSeason.rentPerBag}</p>

                    <form onSubmit={addTransaction} className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-2">
                        <div className="space-y-1">
                            <select value={txnType} onChange={e => setTxnType(e.target.value as any)} className="p-2 border rounded">
                                <option value="deposit">Deposit</option>
                                <option value="withdrawal">Withdrawal</option>
                                <option value="payment">Payment</option>
                            </select>
                            <p className="text-xs text-slate-500">Transaction category</p>
                        </div>
                        <div className="space-y-1">
                            <input value={bags} onChange={e => setBags(Number(e.target.value))} type="number" min={0} placeholder="Bags" className="p-2 border rounded" disabled={txnType === 'payment'} />
                            <p className="text-xs text-slate-500">No. of bags</p>
                        </div>
                        <div className="space-y-1">
                            <input value={payment} onChange={e => setPayment(Number(e.target.value))} type="number" min={0} placeholder="Payment amount" className="p-2 border rounded" />
                            <p className="text-xs text-slate-500">Amount</p>
                        </div>
                        <div className="space-y-1">
                            <input value={note} onChange={e => setNote(e.target.value)} placeholder="Note" className="p-2 border rounded" />
                            <p className="text-xs text-slate-500">Remarks</p>
                        </div>
                        <button type="submit" className="col-span-1 md:col-span-4 bg-green-500 text-white px-3 py-1 rounded">Add Transaction</button>
                    </form>

                    <div className="overflow-x-auto mt-4">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-slate-700">
                                    <th className="p-2 border">Date</th>
                                    <th className="p-2 border">Type</th>
                                    <th className="p-2 border">Bags</th>
                                    <th className="p-2 border">Payment</th>
                                    <th className="p-2 border">Note</th>
                                    <th className="p-2 border">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeSeason.transactions.map(txn => (
                                    <tr key={txn.id} className="hover:bg-gray-50 dark:hover:bg-slate-600">
                                        <td className="p-2 border">{new Date(txn.date).toLocaleString()}</td>
                                        <td className="p-2 border">{txn.type}</td>
                                        <td className="p-2 border">{txn.bags ?? '-'}</td>
                                        <td className="p-2 border">
                                            {txn.type === 'payment'
                                                ? `₹${txn.amount ?? 0}`
                                                : txn.payment != null
                                                    ? `₹${txn.payment}`
                                                    : '-'}
                                        </td>
                                        <td className="p-2 border">{txn.note || '-'}</td>
                                        <td className="p-2 border flex gap-1">
                                            <button onClick={() => editTransaction(txn)} className="text-blue-500 hover:text-blue-700"><FaEdit size={14} /></button>
                                            <button onClick={() => deleteTransaction(txn.id)} className="text-red-500 hover:text-red-700"><FaTrash size={14} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-3 flex gap-2 no-print">
                        <button onClick={exportExcel} className="px-3 py-1 bg-green-500 text-white rounded inline-flex items-center gap-2"><FaFileExcel /> Export Excel</button>
                        <button onClick={printLedger} className="px-3 py-1 bg-blue-600 text-white rounded inline-flex items-center gap-2"><FaPrint /> Print Ledger</button>
                    </div>
                </section>
            )}

            {editingTxn && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-200">Edit Transaction</h3>
                        <form onSubmit={(e) => { e.preventDefault(); saveEditTransaction(); }} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Type</label>
                                <select value={editTxnType} onChange={e => setEditTxnType(e.target.value as any)} className="w-full p-2 border rounded">
                                    <option value="deposit">Deposit</option>
                                    <option value="withdrawal">Withdrawal</option>
                                    <option value="payment">Payment</option>
                                </select>
                            </div>
                            {(editTxnType === 'deposit' || editTxnType === 'withdrawal') && (
                                <div>
                                    <label className="block text-sm font-medium mb-1">Bags</label>
                                    <input value={editBags} onChange={e => setEditBags(Number(e.target.value))} type="number" min={0} className="w-full p-2 border rounded" />
                                </div>
                            )}
                            {(editTxnType === 'withdrawal' || editTxnType === 'payment') && (
                                <div>
                                    <label className="block text-sm font-medium mb-1">Payment Amount</label>
                                    <input value={editPayment} onChange={e => setEditPayment(Number(e.target.value))} type="number" min={0} className="w-full p-2 border rounded" />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium mb-1">Note</label>
                                <input value={editNote} onChange={e => setEditNote(e.target.value)} className="w-full p-2 border rounded" />
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="btn-primary px-4 py-2 rounded">Save</button>
                                <button type="button" onClick={() => setEditingTxn(null)} className="btn-secondary px-4 py-2 rounded">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    )
}
