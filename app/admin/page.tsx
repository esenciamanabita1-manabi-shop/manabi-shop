'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const STATUS_LABEL: Record<string, string> = {
  PENDIENTE_CONFIRMACION: 'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_PREPARACION: 'Preparando',
  LISTO_PARA_ENTREGAR: 'Listo',
  ASIGNADO: 'Asignado',
  EN_CAMINO: 'En camino',
  ENTREGADO: 'Entregado',
  PAGO_VERIFICADO: 'Pago OK',
  COMPLETADO: 'Completado',
  CANCELADO: 'Cancelado',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await fetch('/api/admin/orders')
    if (res.ok) {
      const data = await res.json()
      
      // LÓGICA DE ORDENAMIENTO POR PRIORIDAD
      const statusPriority: Record<string, number> = {
        'PENDIENTE_CONFIRMACION': 1,
        'CONFIRMADO': 2,
        'EN_PREPARACION': 3,
        'LISTO_PARA_ENTREGAR': 4,
        'ASIGNADO': 5,
        'EN_CAMINO': 6,
        'ENTREGADO': 7,
        'PAGO_VERIFICADO': 8,
        'COMPLETADO': 9,
        'CANCELADO': 10,
      }

      const sortedOrders = data.sort((a: any, b: any) => {
        const priorityA = statusPriority[a.status] || 99
        const priorityB = statusPriority[b.status] || 99
        
        // Si tienen la misma prioridad, el más antiguo va primero
        if (priorityA === priorityB) {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        }
        
        // Si no, se ordena por prioridad (los pendientes arriba)
        return priorityA - priorityB
      })

      setOrders(sortedOrders)
    }
    setLoading(false)
  }

  async function updateStatus(id: string, newStatus: string) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      load() 
    } else {
      alert('Error al actualizar el pedido')
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando pedidos...</div>

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* CABECERA CON BOTONES DE ACCIÓN */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="font-serif text-3xl text-stone-800">Panel de Pedidos</h1>
        <div className="flex flex-wrap gap-2">
          <Link 
            href="/admin/productos" 
            className="bg-amber-700 hover:bg-amber-800 text-white px-5 py-2.5 rounded-full font-medium transition-colors"
          >
            Productos
          </Link>
          <Link 
            href="/admin/repartidores" 
            className="bg-stone-800 hover:bg-stone-900 text-white px-5 py-2.5 rounded-full font-medium transition-colors"
          >
            Repartidores
          </Link>
          <Link 
            href="/admin/reportes" 
            className="bg-stone-800 hover:bg-stone-900 text-white px-5 py-2.5 rounded-full font-medium transition-colors"
          >
            Reportes
          </Link>
          <Link 
            href="/admin/clientes" 
            className="bg-stone-800 hover:bg-stone-900 text-white px-5 py-2.5 rounded-full font-medium transition-colors"
          >
            Usuarios
          </Link>
          <Link 
            href="/admin/categorias" 
            className="bg-stone-800 hover:bg-stone-900 text-white px-5 py-2.5 rounded-full font-medium transition-colors"
          >
            Categorías
          </Link>
        </div>
      </div>
      
      {orders.length === 0 ? (
        <p className="text-stone-500">Aún no hay pedidos.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-medium text-lg">Pedido #{o.id.slice(0, 8)}</p>
                  <p className="text-sm text-stone-500">{new Date(o.createdAt).toLocaleString('es-EC')}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full font-medium">
                    {STATUS_LABEL[o.status]}
                  </span>
                  <p className="font-bold text-lg mt-1">${Number(o.total).toFixed(2)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-stone-500">Cliente</p>
                  <p className="font-medium">{o.user.name}</p>
                  <p>{o.user.phone || o.user.email}</p>
                </div>
                <div>
                  <p className="text-stone-500">Entrega</p>
                  <p className="font-medium">{new Date(o.deliveryDate).toLocaleDateString('es-EC')}</p>
                  <p>{o.deliveryTimeSlot}</p>
                </div>
                <div>
                  <p className="text-stone-500">Pago</p>
                  <p className="font-medium">{o.paymentMethod === 'CASH' ? 'Efectivo' : 'Transferencia'}</p>
                  <p>{o.payment?.status === 'VERIFIED' ? '✅ Verificado' : '⏳ Pendiente'}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-stone-100 text-sm">
                <p className="text-stone-500 mb-1">Dirección de entrega:</p>
                <p>{o.deliveryAddress}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-stone-200 flex gap-2">
                {o.status === 'PENDIENTE_CONFIRMACION' && (
                  <button 
                    onClick={() => updateStatus(o.id, 'CONFIRMADO')}
                    className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Confirmar Pedido
                  </button>
                )}
                
                {o.status === 'CONFIRMADO' && (
                  <button 
                    onClick={() => updateStatus(o.id, 'EN_PREPARACION')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Pasar a Preparación
                  </button>
                )}

                {o.status === 'EN_PREPARACION' && (
                  <button 
                    onClick={() => updateStatus(o.id, 'LISTO_PARA_ENTREGAR')}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Marcar como Listo
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}