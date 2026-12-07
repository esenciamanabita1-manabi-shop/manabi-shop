'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useParams } from 'next/navigation'

function DeliveryDetailContent() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  
  const [order, setOrder] = useState<any>(null)
  const [photo, setPhoto] = useState('')
  const [code, setCode] = useState('')
  const [geo, setGeo] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => setGeo(`${p.coords.latitude},${p.coords.longitude}`),
        () => setGeo('-0.1234,-78.5678')
      )
    }
    
    fetch('/api/delivery').then(r => r.json()).then(data => {
      const found = data.find((o: any) => o.id === id)
      setOrder(found)
    })
  }, [id])

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    setUploading(false)
    if (res.ok) {
      const { url } = await res.json()
      setPhoto(url)
    } else {
      alert('Error subiendo foto')
    }
  }

  async function handleSubmit() {
    setError('')
    if (!photo) return setError('La foto es obligatoria')
    if (code.length !== 4) return setError('El código debe tener 4 dígitos')
    
    setSubmitting(true)
    try {
      const res = await fetch(`/api/delivery/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, photoUrl: photo, geoLocation: geo }),
      })
      
      // Intentamos leer el JSON de la respuesta de forma segura
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        throw new Error(data.error || 'Error en el servidor (Código: ' + res.status + ')')
      }
      
      alert('¡Entrega registrada con éxito!')
      router.push('/repartidor')
    } catch (err: any) {
      setError(err.message || 'Error de conexión')
    } finally {
      setSubmitting(false)
    }
  }

  if (!order) return <div className="p-10 text-center animate-pulse">Cargando pedido...</div>

  return (
    <div className="max-w-md mx-auto px-6 py-12 space-y-6">
      <h1 className="font-serif text-2xl">Registrar Entrega</h1>
      
      <div className="bg-stone-100 p-4 rounded-lg">
        <p className="text-sm text-stone-600">Pedido #{order.id.slice(0, 8)}</p>
        <p className="font-medium">{order.user?.name}</p>
        <p className="text-sm">{order.deliveryAddress}</p>
        <p className="font-bold mt-2">Cobrar: ${Number(order.total).toFixed(2)}</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">1. Foto del producto entregado</label>
        <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="block w-full text-sm" />
        {uploading && <p className="text-xs text-stone-500">Subiendo...</p>}
        {photo && <p className="text-xs text-green-700">✅ Foto subida</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">2. Código del cliente (4 dígitos)</label>
        <input 
          type="text" 
          maxLength={4}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          placeholder="Ej. 1234"
          className="w-full border border-stone-300 rounded-lg p-3 text-center text-2xl tracking-[0.5em] font-mono"
        />
      </div>

      {error && <p className="text-red-600 text-sm text-center">{error}</p>}

      <button 
        onClick={handleSubmit} 
        disabled={submitting || code.length !== 4 || !photo}
        className="w-full bg-amber-700 text-white py-3 rounded-lg font-medium disabled:bg-stone-400"
      >
        {submitting ? 'Validando...' : 'Confirmar Entrega'}
      </button>
    </div>
  )
}

export default function DeliveryDetailPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 animate-pulse">Cargando formulario...</div>}>
      <DeliveryDetailContent />
    </Suspense>
  )
}