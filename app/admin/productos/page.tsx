'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminProductsPage() {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  // Estados del formulario (INCLUYENDO UNIT)
  const [form, setForm] = useState({
    name: '', unit: 'unidad', description: '', price: '', cost: '', stock: '', categoryId: '', imageUrl: '', procesoArtesanal: ''
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function loadData() {
    const [resProd, resCat] = await Promise.all([
      fetch('/api/admin/products'),
      fetch('/api/categories')
    ])
    if (resProd.ok) setProducts(await resProd.json())
    if (resCat.ok) setCategories(await resCat.json())
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        cost: Number(form.cost),
        stock: Number(form.stock),
      }),
    })
    setSaving(false)
    if (res.ok) {
      setForm({ name: '', unit: 'unidad', description: '', price: '', cost: '', stock: '', categoryId: '', imageUrl: '', procesoArtesanal: '' })
      setShowForm(false)
      loadData()
    } else {
      alert('Error al crear producto')
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    setUploading(false)
    
    if (res.ok) {
      const data = await res.json()
      setForm({ ...form, imageUrl: data.url })
    } else {
      alert('Error subiendo la imagen')
    }
  }

  async function handleDeactivate(id: string) {
    if (!confirm('¿Seguro que deseas desactivar este producto? Dejará de mostrarse en la tienda.')) return
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
    if (res.ok) loadData()
  }

  async function handleActivate(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: true }),
    })
    if (res.ok) loadData()
  }

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando productos...</div>

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/admin" className="text-amber-700 underline text-sm mb-2 block">← Volver al panel</Link>
          <h1 className="font-serif text-3xl">Gestión de Productos</h1>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-full font-medium transition-colors"
        >
          {showForm ? 'Cancelar' : '+ Nuevo Producto'}
        </button>
      </div>

      {/* FORMULARIO DE CREACIÓN */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-stone-200 mb-8 shadow-sm">
          <h2 className="font-medium text-xl mb-4">Crear Nuevo Producto</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input required placeholder="Nombre" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="border rounded p-2 w-full" />
              <input required placeholder="Unidad (Ej. 500g, 1L, caja)" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="border rounded p-2 w-full" />
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <input required type="number" step="0.01" placeholder="Precio de Venta ($)" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="border rounded p-2 w-full" />
              <input required type="number" step="0.01" placeholder="Costo del Producto ($)" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} className="border rounded p-2 w-full" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <input required type="number" placeholder="Stock" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="border rounded p-2 w-full" />
              <select required value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} className="border rounded p-2 w-full">
                <option value="">Selecciona categoría</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <textarea required placeholder="Descripción" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="border rounded p-2 w-full" rows={2} />
            
            <input placeholder="Proceso artesanal (opcional)" value={form.procesoArtesanal} onChange={e => setForm({...form, procesoArtesanal: e.target.value})} className="border rounded p-2 w-full" />

            {/* CAMPO DE SUBIDA DE IMAGEN */}
            <div>
              <label className="block text-sm font-medium mb-1">Foto del producto</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="block w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
              />
              {uploading && <p className="text-xs text-stone-500 mt-2">Subiendo imagen...</p>}
              {form.imageUrl && (
                <div className="mt-2">
                  <span className="text-xs text-green-700 font-medium">✅ Imagen subida correctamente</span>
                  <img src={form.imageUrl} alt="Vista previa" className="w-16 h-16 object-cover mt-2 rounded-lg border" />
                </div>
              )}
            </div>

            <button disabled={saving || uploading} className="bg-amber-700 text-white px-6 py-2 rounded font-medium disabled:bg-stone-400">
              {saving ? 'Guardando...' : 'Guardar Producto'}
            </button>
          </form>
        </div>
      )}

      {/* LISTA DE PRODUCTOS */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="p-4 font-medium text-stone-600">Producto</th>
              <th className="p-4 font-medium text-stone-600">Precio / Costo</th>
              <th className="p-4 font-medium text-stone-600">Stock</th>
              <th className="p-4 font-medium text-stone-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {p.images[0] && <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded object-cover border" />}
                    <div>
                      <span className={`font-medium ${p.active ? 'text-stone-800' : 'text-stone-400 line-through'}`}>
                        {p.name}
                      </span>
                      <p className="text-xs text-stone-500">Unidad: {p.unit}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <p className="font-semibold text-stone-800">${Number(p.price).toFixed(2)}</p>
                  <p className="text-xs text-stone-500">Costo: ${Number(p.cost).toFixed(2)}</p>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${p.stock > 5 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {p.stock} u.
                  </span>
                </td>
                <td className="p-4 flex gap-4 items-center">
                  <Link href={`/admin/productos/editar/${p.id}`} className="text-blue-600 hover:underline">
                    Editar
                  </Link>
                  <Link href={`/admin/productos/${p.id}/ingreso`} className="text-green-600 font-medium hover:underline">
                   + Stock
                  </Link>               
                  {p.active ? (
                    <button onClick={() => handleDeactivate(p.id)} className="text-red-600 hover:underline">
                      Desactivar
                    </button>
                  ) : (
                    <button onClick={() => handleActivate(p.id)} className="text-green-600 font-medium hover:underline">
                      Activar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}