'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function loadData() {
    const res = await fetch('/api/admin/categories')
    if (res.ok) setCategories(await res.json())
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || name.length < 3) return
    setSaving(true)

    const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories'
    const method = editingId ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })

    setSaving(false)
    if (res.ok) {
      setName('')
      setEditingId(null)
      loadData()
    } else {
      const data = await res.json()
      alert(data.error || 'Error al guardar')
    }
  }

  function handleEdit(cat: any) {
    setName(cat.name)
    setEditingId(cat.id)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Seguro que deseas eliminar esta categoría?')) return
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    if (res.ok) {
      loadData()
    } else {
      const data = await res.json()
      alert(data.error || 'Error al eliminar')
    }
  }

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando categorías...</div>

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link href="/admin" className="text-amber-700 underline text-sm mb-6 block">← Volver al panel</Link>
      <h1 className="font-serif text-3xl mb-8">Gestión de Categorías</h1>

      {/* FORMULARIO */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-stone-200 mb-8 flex gap-2">
        <input 
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Nombre de la categoría (ej. Bebidas)"
          className="flex-1 border rounded-lg p-3"
          required
        />
        <button disabled={saving} className="bg-amber-700 text-white px-6 rounded-lg font-medium disabled:bg-stone-400">
          {saving ? '...' : editingId ? 'Actualizar' : 'Agregar'}
        </button>
        {editingId && (
          <button 
            type="button" 
            onClick={() => { setEditingId(null); setName('') }}
            className="bg-stone-200 text-stone-700 px-4 rounded-lg font-medium"
          >
            Cancelar
          </button>
        )}
      </form>

      {/* LISTA */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="p-4 font-medium text-stone-600">Nombre</th>
              <th className="p-4 font-medium text-stone-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-b border-stone-100 last:border-0">
                <td className="p-4 font-medium text-stone-800">{c.name}</td>
                <td className="p-4 flex gap-4">
                  <button onClick={() => handleEdit(c)} className="text-blue-600 hover:underline">
                    Editar
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:underline">
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}