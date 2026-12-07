'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([])
  const [form, setForm] = useState({ name: '', email: '', phone: '', cedula: '', password: '' })
  const [loading, setLoading] = useState(false)

  async function load() {
    const res = await fetch('/api/admin/drivers')
    if (res.ok) setDrivers(await res.json())
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/admin/drivers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (res.ok) {
      setForm({ name: '', email: '', phone: '', cedula: '', password: '' })
      load()
    } else {
      const data = await res.json()
      alert(data.error || 'Error al crear repartidor')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link href="/admin" className="text-amber-700 underline text-sm mb-6 block">← Volver al panel</Link>
      <h1 className="font-serif text-3xl mb-8">Gestión de Repartidores</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Formulario */}
        <div>
          <h2 className="font-medium text-lg mb-4">Registrar Nuevo Repartidor</h2>
          <form onSubmit={handleSubmit} className="space-y-3 bg-white p-6 rounded-xl border">
            <input required placeholder="Nombre completo" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded p-2" />
            <input required placeholder="Cédula de Identidad (10 dígitos)" value={form.cedula} onChange={e => setForm({...form, cedula: e.target.value.replace(/\D/g, '').slice(0,10)})} className="w-full border rounded p-2" />
            <input required type="email" placeholder="Correo electrónico" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded p-2" />
            <input required placeholder="Teléfono" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded p-2" />
            <input required type="password" placeholder="Contraseña" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full border rounded p-2" />
            <button disabled={loading} className="w-full bg-amber-700 text-white py-2 rounded-lg font-medium disabled:bg-stone-400">
              {loading ? 'Guardando...' : 'Crear Repartidor'}
            </button>
          </form>
        </div>

        {/* Lista */}
        <div>
          <h2 className="font-medium text-lg mb-4">Repartidores Activos</h2>
          <div className="space-y-2">
            {drivers.map(d => (
              <div key={d.id} className="bg-white p-4 rounded-xl border">
                <p className="font-medium">{d.name}</p>
                <p className="text-sm text-stone-600">C.I: {d.cedula || 'No registrada'}</p>
                <p className="text-sm text-stone-500">{d.email}</p>
                <p className="text-sm text-stone-500">{d.phone}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}