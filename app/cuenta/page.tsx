'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function AccountPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/me')
      .then(r => r.json())
      .then(res => {
        setData(res)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando tu cuenta...</div>
  if (!data || data.error) return <div className="p-10 text-center">Debes iniciar sesión para ver esta página.</div>

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl text-stone-800 mb-8">Mi Cuenta</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm">
          <p className="text-sm text-stone-500 mb-1">Nombre</p>
          <p className="font-medium text-lg">{data.user.name}</p>
        </div>
        <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm">
          <p className="text-sm text-stone-500 mb-1">Email</p>
          <p className="font-medium break-all">{data.user.email}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl shadow-sm">
          <p className="text-sm text-amber-700 mb-1">Mis Puntos</p>
          <p className="font-bold text-3xl text-amber-800">{data.totalPoints} pts</p>
          <p className="text-xs text-amber-600 mt-1">¡Sigue comprando para ganar más!</p>
        </div>
      </div>

      <h2 className="font-serif text-2xl text-stone-800 mb-4">Mis Pedidos Recientes</h2>
      
      {data.orders.length === 0 ? (
        <p className="text-stone-500">Aún no tienes pedidos registrados.</p>
      ) : (
        <div className="space-y-4">
          {data.orders.map((o: any) => (
            <div key={o.id} className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <p className="font-medium text-lg">Pedido #{o.id.slice(0, 8)}</p>
                <p className="text-sm text-stone-500">Realizado el: {new Date(o.createdAt).toLocaleDateString('es-EC')}</p>
                <p className="text-xs text-stone-400 mt-1">Entrega programada: {new Date(o.deliveryDate).toLocaleDateString('es-EC')}</p>
              </div>
              <div className="text-left sm:text-right w-full sm:w-auto">
                <p className="font-bold text-lg">${Number(o.total).toFixed(2)}</p>
                <span className={`text-xs font-medium px-3 py-1 rounded-full mt-1 inline-block ${
                  o.status === 'COMPLETADO' ? 'bg-green-100 text-green-800' : 
                  o.status === 'CANCELADO' ? 'bg-red-100 text-red-800' : 
                  'bg-amber-100 text-amber-800'
                }`}>
                  {o.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link href="/productos" className="inline-block bg-amber-700 text-white px-8 py-3 rounded-full font-medium hover:bg-amber-800 transition-colors">
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}