'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/store/cart'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, clear } = useCart()
  
  // Calculamos el subtotal de los productos
  const sub = subtotal()
  
  // Lógica del envío:
  // Si el subtotal es mayor o igual a $20, el envío es gratis ($0)
  // Si es menor a $20, el envío cuesta $2.50
  const shippingCost = sub >= 20 ? 0 : 2.50
  const finalTotal = sub + shippingCost

  const [dates, setDates] = useState<{ date: string, slots: string[] }[]>([])
  const [selectedDate, setSelectedDate] = useState('')
  const [slot, setSlot] = useState<'MAÑANA' | 'TARDE'>('MAÑANA')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH')
  const [reference, setReference] = useState('')
  
  const [proofUrl, setProofUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [bankAccounts, setBankAccounts] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/delivery-dates').then((r) => r.json()).then(setDates)
    fetch('/api/admin/bank-accounts').then((r) => r.json()).then(setBankAccounts)
  }, [])

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    setUploading(false)
    if (res.ok) {
      const data = await res.json()
      setProofUrl(data.url)
    } else {
      alert('Error subiendo la imagen')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!selectedDate) return setError('Selecciona una fecha de entrega')
    if (address.length < 10) return setError('Ingresa una dirección válida')
    if (paymentMethod === 'TRANSFER' && !reference) return setError('Ingresa el número de referencia')
    if (paymentMethod === 'TRANSFER' && !proofUrl) return setError('Sube la foto del comprobante')

    setSubmitting(true)
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deliveryAddress: address,
        deliveryDate: new Date(selectedDate + 'T12:00:00').toISOString(),
        deliveryTimeSlot: slot,
        paymentMethod,
        referenceNumber: paymentMethod === 'TRANSFER' ? reference : undefined,
        proofUrl: paymentMethod === 'TRANSFER' ? proofUrl : undefined,
        shippingCost: shippingCost, // Enviamos el costo calculado
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    })
    setSubmitting(false)
    
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      return setError(data.error ?? 'Error al crear pedido')
    }
    
    const order = await res.json()
    clear()
    router.push(`/pedido/${order.id}/confirmacion`)
  }

  if (items.length === 0) return <div className="max-w-3xl mx-auto p-10 text-center">Carrito vacío</div>

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <h1 className="font-serif text-3xl">Checkout</h1>

      <section>
        <label className="block font-medium mb-2">Dirección de entrega</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          rows={2}
          placeholder="Calle, número, referencia, ciudad"
          className="w-full border border-stone-300 rounded-lg p-3"
        />
      </section>

      <section>
        <p className="font-medium mb-2">Fecha de entrega (mínimo 2 días después)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
          {dates.map((d) => (
            <button
              type="button"
              key={d.date}
              onClick={() => setSelectedDate(d.date)}
              className={`p-3 border rounded-lg text-sm ${
                selectedDate === d.date ? 'bg-amber-700 text-white border-amber-700' : 'border-stone-300'
              }`}
            >
              {new Date(d.date + 'T12:00:00').toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric', month: 'short' })}
            </button>
          ))}
        </div>
        {selectedDate && (
          <div className="mt-3 flex gap-2">
            {(['MAÑANA', 'TARDE'] as const).map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setSlot(s)}
                className={`px-4 py-2 rounded-lg border text-sm ${
                  slot === s ? 'bg-amber-700 text-white border-amber-700' : 'border-stone-300'
                }`}
              >
                {s === 'MAÑANA' ? 'Mañana (8h–12h)' : 'Tarde (14h–18h)'}
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <p className="font-medium mb-2">Método de pago</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className={`p-4 border rounded-lg cursor-pointer ${paymentMethod === 'CASH' ? 'border-amber-700 bg-amber-50' : 'border-stone-300'}`}>
            <input type="radio" name="pm" checked={paymentMethod === 'CASH'} onChange={() => setPaymentMethod('CASH')} className="mr-2" />
            Efectivo contra entrega
          </label>
          <label className={`p-4 border rounded-lg cursor-pointer ${paymentMethod === 'TRANSFER' ? 'border-amber-700 bg-amber-50' : 'border-stone-300'}`}>
            <input type="radio" name="pm" checked={paymentMethod === 'TRANSFER'} onChange={() => setPaymentMethod('TRANSFER')} className="mr-2" />
            Transferencia bancaria
          </label>
        </div>
        
        {paymentMethod === 'TRANSFER' && (
          <div className="mt-4 space-y-4 bg-stone-50 p-4 rounded-lg border border-stone-200">
            <div>
              <h3 className="font-medium text-stone-800 mb-2">Datos para la Transferencia</h3>
              {bankAccounts.length === 0 ? (
                <p className="text-sm text-red-600">No hay cuentas bancarias configuradas.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  {bankAccounts.map((bank) => (
                    <div key={bank.id} className="bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
                      <p className="font-bold text-amber-800 mb-1">{bank.bankName}</p>
                      <p><span className="text-stone-500">Tipo:</span> {bank.accountType}</p>
                      <p><span className="text-stone-500">Cuenta:</span> {bank.accountNumber}</p>
                      <p><span className="text-stone-500">Titular:</span> {bank.holderName}</p>
                      <p><span className="text-stone-500">C.I/RUC:</span> {bank.cedula}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <hr className="border-stone-200" />
            <div>
              <label className="block text-sm font-medium mb-1">Número de referencia</label>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Ej. 12345678"
                className="w-full border border-stone-300 rounded-lg p-3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Foto del comprobante</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload} 
                className="block w-full text-sm text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
              />
              {uploading && <p className="text-xs text-stone-500 mt-2">Subiendo imagen...</p>}
              {proofUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-green-700 font-medium">✅ Comprobante listo</span>
                  <a href={proofUrl} target="_blank" className="text-xs text-amber-700 underline">Ver imagen</a>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* RESUMEN CON ENVÍO DINÁMICO */}
      <section className="bg-stone-50 p-4 rounded-lg">
        <div className="flex justify-between"><span>Subtotal</span><span>${sub.toFixed(2)}</span></div>
        
        {shippingCost === 0 ? (
          <div className="flex justify-between text-green-600 font-medium mt-1">
            <span>Envío Express</span>
            <span>¡GRATIS! 🎁</span>
          </div>
        ) : (
          <div className="flex justify-between mt-1">
            <span>Envío Express</span>
            <span>${shippingCost.toFixed(2)}</span>
          </div>
        )}
        
        <div className="flex justify-between font-semibold border-t border-stone-200 mt-2 pt-2 text-lg">
          <span>Total</span><span>${finalTotal.toFixed(2)}</span>
        </div>
        
        {shippingCost > 0 && (
          <p className="text-xs text-amber-600 mt-2 font-medium">
            💡 Agrega ${(20 - sub).toFixed(2)} más para obtener envío gratis.
          </p>
        )}
        
        <p className="text-xs text-stone-500 mt-2">Ganarás ~{Math.floor(sub)} puntos al completar el pedido.</p>
      </section>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="w-full bg-amber-700 hover:bg-amber-800 disabled:bg-stone-400 text-white py-3 rounded-full font-medium transition-colors"
      >
        {submitting ? 'Procesando…' : 'Confirmar pedido'}
      </button>
    </form>
  )
}