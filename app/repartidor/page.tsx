'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DeliveryPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING')
  
  // Filtros para el historial
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  async function load() {
    const res = await fetch('/api/delivery')
    if (res.ok) {
      setOrders(await res.json())
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  // Separamos los pedidos según su estado
  const pendingOrders = orders.filter(o => ['LISTO_PARA_ENTREGAR', 'ASIGNADO', 'EN_CAMINO'].includes(o.status))
  
  const historyOrders = orders.filter(o => {
    const isCompleted = ['ENTREGADO', 'COMPLETADO'].includes(o.status)
    if (!isCompleted) return false

    // Filtro de fechas
    if (from && new Date(o.deliveryDate) < new Date(from + 'T00:00:00')) return false
    if (to && new Date(o.deliveryDate) > new Date(to + 'T23:59:59')) return false

    return true
  })

  // CÁLCULOS DEL RESUMEN PARA EL HISTORIAL FILTRADO
  const totalOrders = historyOrders.length
  const totalCash = historyOrders
    .filter(o => o.paymentMethod === 'CASH')
    .reduce((acc, o) => acc + Number(o.total), 0)
  const totalTransfer = historyOrders
    .filter(o => o.paymentMethod === 'TRANSFER')
    .reduce((acc, o) => acc + Number(o.total), 0)

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando entregas...</div>

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl text-stone-800 mb-6">Mis Entregas</h1>

      {/* PESTAÑAS */}
      <div className="flex border-b border-stone-200 mb-6">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'PENDING' 
              ? 'border-amber-700 text-amber-700' 
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Pendientes ({pendingOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${
            activeTab === 'HISTORY' 
              ? 'border-amber-700 text-amber-700' 
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          Historial de Entregas
        </button>
      </div>

      {/* CONTENIDO DE PENDIENTES */}
      {activeTab === 'PENDING' && (
        <div className="space-y-4">
          {pendingOrders.length === 0 ? (
            <p className="text-stone-500">No tienes entregas pendientes por ahora.</p>
          ) : (
            pendingOrders.map((o) => (
              <div key={o.id} className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-medium text-lg">Pedido #{o.id.slice(0, 8)}</p>
                    <p className="text-sm text-stone-500">Entrega: {new Date(o.deliveryDate).toLocaleDateString('es-EC')} - {o.deliveryTimeSlot}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-medium">
                      {o.status === 'EN_CAMINO' ? 'En camino' : 'Pendiente'}
                    </span>
                  </div>
                </div>

                <div className="text-sm mb-4">
                  <p className="text-stone-500">Cliente</p>
                  <p className="font-medium">{o.user?.name} - {o.user?.phone}</p>
                  <p className="mt-2 text-stone-500">Dirección</p>
                  <p>{o.deliveryAddress}</p>
                </div>

                <div className="mb-4">
                  <p className="text-stone-500 text-sm">Productos a entregar:</p>
                  <ul className="list-disc list-inside text-sm">
                    {o.items.map((item: any) => (
                      <li key={item.id}>{item.quantity}x {item.product.name}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-stone-200">
                  <p className="font-semibold mb-3">Cobrar: ${Number(o.total).toFixed(2)} ({o.paymentMethod === 'CASH' ? 'Efectivo' : 'Transferencia'})</p>
                  <Link 
                    href={`/repartidor/${o.id}`}
                    className="block text-center w-full bg-amber-700 hover:bg-amber-800 text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    Registrar Entrega (Foto + PIN)
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CONTENIDO DEL HISTORIAL */}
      {activeTab === 'HISTORY' && (
        <div>
          {/* Filtro de fechas */}
          <div className="bg-stone-50 p-4 rounded-xl mb-6 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Desde</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="border rounded-lg p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Hasta</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)} className="border rounded-lg p-2 text-sm" />
            </div>
            {(from || to) && (
              <button onClick={() => { setFrom(''); setTo('') }} className="text-sm text-red-600 hover:underline mb-2">
                Limpiar filtros
              </button>
            )}
          </div>

          {/* RESUMEN DEL REPARTIDOR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
              <p className="text-xs text-amber-700 font-medium mb-1">Pedidos Entregados</p>
              <p className="text-2xl font-bold text-amber-900">{totalOrders}</p>
            </div>
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl">
              <p className="text-xs text-green-700 font-medium mb-1">Cobrado en Efectivo</p>
              <p className="text-2xl font-bold text-green-900">${totalCash.toFixed(2)}</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
              <p className="text-xs text-blue-700 font-medium mb-1">Cobrado por Transferencia</p>
              <p className="text-2xl font-bold text-blue-900">${totalTransfer.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-3">
            {historyOrders.length === 0 ? (
              <p className="text-stone-500">No hay entregas registradas en este período.</p>
            ) : (
              historyOrders.map((o) => (
                <div key={o.id} className="bg-white border border-stone-200 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium">Pedido #{o.id.slice(0, 8)}</p>
                    <p className="text-sm text-stone-500">{o.user?.name}</p>
                    <p className="text-xs text-stone-400">Entregado: {new Date(o.deliveryDate).toLocaleDateString('es-EC')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${Number(o.total).toFixed(2)}</p>
                    <span className="text-xs font-medium bg-green-100 text-green-800 px-2 py-1 rounded-full mt-1 inline-block">
                      {o.status === 'COMPLETADO' ? 'Completado' : 'Entregado'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}