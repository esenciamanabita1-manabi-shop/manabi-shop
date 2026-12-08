'use client'
import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function InventoryEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  const [quantity, setQuantity] = useState('')
  const [unitCost, setUnitCost] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/productos/${id}`)
      .then(r => r.json())
      .then(data => {
        setProduct(data)
        setUnitCost(Number(data.cost).toString()) // Sugerimos el costo actual
        setLoading(false)
      })
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch('/api/admin/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: id,
        quantity: Number(quantity),
        unitCost: Number(unitCost),
        notes
      }),
    })
    setSaving(false)
    if (res.ok) {
      alert('Inventario actualizado correctamente')
      router.push('/admin/productos')
    } else {
      alert('Error al actualizar el inventario')
    }
  }

  if (loading || !product) return <div className="p-10 text-center animate-pulse">Cargando producto...</div>

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/admin/productos" className="text-amber-700 underline text-sm mb-6 block">← Volver a productos</Link>
      <h1 className="font-serif text-3xl mb-2">Ingreso de Inventario</h1>
      <p className="text-stone-500 mb-6">Producto: <strong className="text-stone-800">{product.name}</strong></p>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl border border-stone-200">
        <div>
          <label className="block text-sm font-medium mb-1">Cantidad a ingresar</label>
          <input 
            type="number" 
            value={quantity} 
            onChange={e => setQuantity(e.target.value)} 
            className="w-full border rounded-lg p-3" 
            placeholder="Ej. 50"
            required 
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Costo unitario de esta compra ($)</label>
          <input 
            type="number" 
            step="0.01" 
            value={unitCost} 
            onChange={e => setUnitCost(e.target.value)} 
            className="w-full border rounded-lg p-3" 
            required 
          />
          <p className="text-xs text-stone-500 mt-1">El costo actual del producto es ${Number(product.cost).toFixed(2)}. Al guardar, se calculará el nuevo costo promedio.</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notas (Opcional)</label>
          <input 
            value={notes} 
            onChange={e => setNotes(e.target.value)} 
            className="w-full border rounded-lg p-3" 
            placeholder="Ej. Proveedor Juan Pérez"
          />
        </div>

        <button disabled={saving} className="w-full bg-amber-700 hover:bg-amber-800 text-white py-3 rounded-lg font-medium disabled:bg-stone-400">
          {saving ? 'Guardando...' : 'Registrar Ingreso'}
        </button>
      </form>
    </div>
  )
}