'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function BanksPage() {
  const [accounts, setAccounts] = useState<any[]>([])
  const [form, setForm] = useState({ bankName: '', accountType: 'Ahorros', accountNumber: '', holderName: '', cedula: '' })
  const [loading, setLoading] = useState(false)

  async function load() {
    const res = await fetch('/api/admin/bank-accounts')
    if (res.ok) setAccounts(await res.json())
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/admin/bank-accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (res.ok) {
      setForm({ bankName: '', accountType: 'Ahorros', accountNumber: '', holderName: '', cedula: '' })
      load()
    } else {
      alert('Error al crear cuenta')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta cuenta bancaria?')) return
    await fetch(`/api/admin/bank-accounts/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link href="/admin" className="text-amber-700 underline text-sm mb-6 block">← Volver al panel</Link>
      <h1 className="font-serif text-3xl mb-8">Cuentas Bancarias</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-medium text-lg mb-4">Agregar Cuenta</h2>
          <form onSubmit={handleSubmit} className="space-y-3 bg-white p-6 rounded-xl border">
            <input required placeholder="Banco (Ej. Banco Pichincha)" value={form.bankName} onChange={e => setForm({...form, bankName: e.target.value})} className="w-full border rounded p-2" />
            <select value={form.accountType} onChange={e => setForm({...form, accountType: e.target.value})} className="w-full border rounded p-2">
              <option value="Ahorros">Ahorros</option>
              <option value="Corriente">Corriente</option>
            </select>
            <input required placeholder="Número de cuenta" value={form.accountNumber} onChange={e => setForm({...form, accountNumber: e.target.value})} className="w-full border rounded p-2" />
            <input required placeholder="Nombre del titular" value={form.holderName} onChange={e => setForm({...form, holderName: e.target.value})} className="w-full border rounded p-2" />
            <input required placeholder="Cédula o RUC" value={form.cedula} onChange={e => setForm({...form, cedula: e.target.value})} className="w-full border rounded p-2" />
            <button disabled={loading} className="w-full bg-amber-700 text-white py-2 rounded-lg font-medium disabled:bg-stone-400">
              {loading ? 'Guardando...' : 'Guardar Cuenta'}
            </button>
          </form>
        </div>

        <div>
          <h2 className="font-medium text-lg mb-4">Cuentas Activas</h2>
          <div className="space-y-3">
            {accounts.map(a => (
              <div key={a.id} className="bg-white p-4 rounded-xl border flex justify-between items-start">
                <div>
                  <p className="font-bold text-amber-800">{a.bankName}</p>
                  <p className="text-sm">{a.accountType} - {a.accountNumber}</p>
                  <p className="text-sm text-stone-600">{a.holderName}</p>
                  <p className="text-xs text-stone-500">C.I/RUC: {a.cedula}</p>
                </div>
                <button onClick={() => handleDelete(a.id)} className="text-red-500 text-sm hover:underline">Eliminar</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}