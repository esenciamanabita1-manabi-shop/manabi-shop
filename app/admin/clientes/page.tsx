'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function AdminClientsPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [newPassword, setNewPassword] = useState('')

  async function loadData() {
    const res = await fetch('/api/admin/users')
    if (res.ok) setUsers(await res.json())
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedUser || newPassword.length < 6) return

    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: selectedUser.id, newPassword }),
    })

    if (res.ok) {
      alert(`Contraseña de ${selectedUser.name} cambiada a: ${newPassword}`)
      setSelectedUser(null)
      setNewPassword('')
    } else {
      alert('Error al cambiar la contraseña')
    }
  }

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando clientes...</div>

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link href="/admin" className="text-amber-700 underline text-sm mb-6 block">← Volver al panel</Link>
      <h1 className="font-serif text-3xl mb-6">Gestión de Clientes</h1>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="p-4 font-medium text-stone-600">Nombre</th>
              <th className="p-4 font-medium text-stone-600">Correo</th>
              <th className="p-4 font-medium text-stone-600">Teléfono</th>
              <th className="p-4 font-medium text-stone-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                <td className="p-4 font-medium text-stone-800">{u.name}</td>
                <td className="p-4">{u.email}</td>
                <td className="p-4">{u.phone || '—'}</td>
                <td className="p-4">
                  <button 
                    onClick={() => setSelectedUser(u)}
                    className="text-amber-700 hover:underline font-medium"
                  >
                    Resetear Contraseña
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL PARA RESETEAR CONTRASEÑA */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-serif text-2xl mb-4">Resetear contraseña</h2>
            <p className="text-sm text-stone-600 mb-4">
              Cliente: <strong>{selectedUser.name}</strong> ({selectedUser.email})
            </p>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nueva contraseña</label>
                <input 
                  type="text" 
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full border rounded-lg p-3"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-amber-700 text-white py-2 rounded-lg font-medium">
                  Guardar
                </button>
                <button 
                  type="button" 
                  onClick={() => { setSelectedUser(null); setNewPassword('') }}
                  className="flex-1 bg-stone-200 text-stone-700 py-2 rounded-lg font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}