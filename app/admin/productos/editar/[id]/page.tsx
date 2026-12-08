'use client'
import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [form, setForm] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    // Cargamos el producto y las categorías al mismo tiempo
    Promise.all([
      fetch(`/api/productos/${id}`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json())
    ]).then(([productData, categoriesData]) => {
      setForm({ ...productData, price: Number(productData.price), cost: Number(productData.cost), unit: productData.unit || 'unidad' })
      setCategories(categoriesData)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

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
      setForm({ ...form, images: [data.url] })
    } else {
      alert('Error subiendo la imagen')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        stock: Number(form.stock), 
        price: Number(form.price), 
        cost: Number(form.cost), 
        name: form.name,
        unit: form.unit,
        categoryId: form.categoryId, // <-- ENVIAMOS LA CATEGORÍA
        imageUrl: form.images[0] 
      }),
    })
    if (res.ok) {
      alert('Producto actualizado correctamente')
      router.push('/admin/productos')
    } else {
      alert('Error al actualizar el producto')
    }
  }

  if (loading || !form) return <div className="p-10 text-center animate-pulse">Cargando producto...</div>

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/admin/productos" className="text-amber-700 underline text-sm mb-6 block">← Volver a productos</Link>
      <h1 className="font-serif text-3xl mb-6">Editar Producto</h1>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl border border-stone-200">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre del producto</label>
          <input 
            value={form.name} 
            onChange={e => setForm({...form, name: e.target.value})} 
            className="w-full border rounded-lg p-3" 
          />
        </div>

        {/* SELECTOR DE CATEGORÍA */}
        <div>
          <label className="block text-sm font-medium mb-1">Categoría</label>
          <select 
            value={form.categoryId || ''} 
            onChange={e => setForm({...form, categoryId: e.target.value})}
            className="w-full border rounded-lg p-3"
            required
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Unidad de Medida</label>
          <input 
            value={form.unit} 
            onChange={e => setForm({...form, unit: e.target.value})} 
            className="w-full border rounded-lg p-3" 
            placeholder="Ej. 500g, 1L, caja"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Precio Venta ($)</label>
            <input 
              type="number" 
              step="0.01" 
              value={form.price} 
              onChange={e => setForm({...form, price: e.target.value})} 
              className="w-full border rounded-lg p-3" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Costo ($)</label>
            <input 
              type="number" 
              step="0.01" 
              value={form.cost} 
              onChange={e => setForm({...form, cost: e.target.value})} 
              className="w-full border rounded-lg p-3" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock</label>
            <input 
              type="number" 
              value={form.stock} 
              onChange={e => setForm({...form, stock: e.target.value})} 
              className="w-full border rounded-lg p-3" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Foto del producto</label>
          
          {form.images && form.images[0] && (
            <img src={form.images[0]} alt="Actual" className="w-20 h-20 object-cover rounded-lg border mb-2" />
          )}
          
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="block w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
          />
          
          {uploading && <p className="text-xs text-stone-500 mt-2">Subiendo nueva imagen...</p>}
        </div>

        <button disabled={uploading} className="w-full bg-amber-700 hover:bg-amber-800 text-white py-3 rounded-lg font-medium transition-colors disabled:bg-stone-400">
          Guardar Cambios
        </button>
      </form>
    </div>
  )
}