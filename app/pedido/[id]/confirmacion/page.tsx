'use client'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

function ConfirmationContent() {
  const { id } = useParams()
  const [order, setOrder] = useState<any>(null)

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((data) => {
        console.log("Datos del pedido:", data) // Esto nos ayudará a ver si el PIN llega
        setOrder(data)
      })
      .catch((err) => console.error("Error:", err))
  }, [id])

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h1 className="font-serif text-3xl mb-4">¡Pedido recibido!</h1>
      <p className="text-stone-600 mb-6">
        Tu pedido <strong>#{String(id).slice(0, 8)}</strong> ha sido registrado con éxito.
      </p>
      
      {order && order.deliveryCode ? (
        <div className="bg-amber-100 border border-amber-300 rounded-2xl p-6 mb-8 inline-block mx-auto">
          <p className="text-sm font-medium text-amber-800 mb-2">Tu código de entrega es:</p>
          <p className="text-5xl font-bold tracking-widest text-amber-900">{order.deliveryCode}</p>
          <p className="text-xs text-amber-700 mt-2">Dáselo al repartidor cuando llegue.</p>
        </div>
      ) : (
        <div className="bg-stone-100 rounded-2xl p-6 mb-8 inline-block mx-auto">
          <p className="text-stone-500 text-sm">Cargando tu código de entrega...</p>
        </div>
      )}

      <br />
      <Link href="/productos" className="inline-block bg-amber-700 text-white px-6 py-2 rounded-full hover:bg-amber-800 transition-colors">
        Volver al catálogo
      </Link>
    </div>
  )
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 animate-pulse">Cargando...</div>}>
      <ConfirmationContent />
    </Suspense>
  )
}