'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const ALL_STATUSES = [
  { id: 'COMPLETADO', label: 'Completados' },
  { id: 'ENTREGADO', label: 'Entregados' },
  { id: 'PAGO_VERIFICADO', label: 'Pago Verificado' },
  { id: 'PENDIENTE_CONFIRMACION', label: 'Pendientes' },
  { id: 'CANCELADO', label: 'Cancelados' },
]

export default function ReportsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Filtros
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  // Por defecto seleccionamos los que generan dinero
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(['COMPLETADO', 'ENTREGADO', 'PAGO_VERIFICADO'])

  async function loadReport() {
    setLoading(true)
    const qs = new URLSearchParams()
    if (from) qs.append('from', from)
    if (to) qs.append('to', to)
    if (selectedStatuses.length > 0) qs.append('statuses', selectedStatuses.join(','))
    
    const res = await fetch(`/api/admin/reports?${qs.toString()}`)
    if (res.ok) {
      setData(await res.json())
    }
    setLoading(false)
  }

  useEffect(() => {
    loadReport()
  }, []) 

  function toggleStatus(statusId: string) {
    if (selectedStatuses.includes(statusId)) {
      setSelectedStatuses(selectedStatuses.filter(s => s !== statusId))
    } else {
      setSelectedStatuses([...selectedStatuses, statusId])
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link href="/admin" className="text-amber-700 underline text-sm mb-2 block">← Volver al panel</Link>
        <h1 className="font-serif text-3xl text-stone-800">Reportes Financieros</h1>
        <p className="text-stone-500 mt-1">Filtra por estados y fechas para ver el rendimiento real de tu negocio.</p>
      </div>

      {/* PANEL DE FILTROS */}
      <div className="bg-white p-5 rounded-xl border border-stone-200 mb-8 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-stone-700">Estados a incluir:</label>
          <div className="flex flex-wrap gap-3">
            {ALL_STATUSES.map(s => (
              <label key={s.id} className="flex items-center gap-2 text-sm bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200 cursor-pointer hover:bg-stone-100 transition-colors">
                <input 
                  type="checkbox" 
                  checked={selectedStatuses.includes(s.id)} 
                  onChange={() => toggleStatus(s.id)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                {s.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4 pt-2 border-t border-stone-100">
          <div>
            <label className="block text-sm font-medium mb-1">Desde</label>
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="border rounded-lg p-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Hasta</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} className="border rounded-lg p-2 text-sm" />
          </div>
          <button 
            onClick={loadReport}
            className="bg-stone-800 hover:bg-stone-900 text-white px-6 py-2 rounded-lg font-medium transition-colors text-sm"
          >
            Aplicar Filtros
          </button>
          <button 
            onClick={() => {
              setFrom(''); setTo(''); setSelectedStatuses(['COMPLETADO', 'ENTREGADO', 'PAGO_VERIFICADO']); 
              setTimeout(loadReport, 100);
            }}
            className="text-stone-500 text-sm hover:underline ml-auto"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center animate-pulse">Calculando reportes...</div>
      ) : data && (
        <>
          {/* TARJETAS PRINCIPALES CON INVENTARIO */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-10">
            <div className="bg-white border border-stone-200 p-6 rounded-2xl">
              <p className="text-sm text-stone-500 mb-1 font-medium">Ventas Totales</p>
              <p className="text-3xl font-bold text-stone-800">${data.totalSales.toFixed(2)}</p>
            </div>
            <div className="bg-red-50 border border-red-200 p-6 rounded-2xl">
              <p className="text-sm text-red-700 mb-1 font-medium">Costo de Ventas</p>
              <p className="text-3xl font-bold text-red-900">-${data.totalCost.toFixed(2)}</p>
            </div>
            <div className="bg-green-50 border border-green-200 p-6 rounded-2xl">
              <p className="text-sm text-green-700 mb-1 font-medium">Ganancia Neta</p>
              <p className="text-3xl font-bold text-green-900">${data.totalProfit.toFixed(2)}</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl">
              <p className="text-sm text-blue-700 mb-1 font-medium">Valor Inventario (Costo)</p>
              <p className="text-3xl font-bold text-blue-900">${data.totalInventoryValue.toFixed(2)}</p>
              <p className="text-xs text-blue-600 mt-1">{data.totalInventoryItems} unidades en stock</p>
            </div>
            <div className="bg-white border border-stone-200 p-6 rounded-2xl">
              <p className="text-sm text-stone-500 mb-1 font-medium">Pedidos Filtrados</p>
              <p className="text-3xl font-bold text-stone-800">{data.totalOrders}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* TOP PRODUCTOS CON COSTO Y GANANCIA */}
            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-stone-200 bg-stone-50">
                <h2 className="font-medium text-stone-800">Top 5 Productos (por Ganancia)</h2>
              </div>
              <div className="p-5">
                {data.topProducts.length === 0 ? (
                  <p className="text-stone-500 text-sm">No hay ventas con estos filtros.</p>
                ) : (
                  <ul className="space-y-4">
                    {data.topProducts.map((p: any, index: number) => (
                      <li key={index} className="flex items-center justify-between border-b border-stone-100 pb-2 last:border-0">
                        <div>
                          <span className="font-medium text-stone-700">{p.name}</span>
                          <p className="text-xs text-stone-500">{p.quantity} vendidos — ${p.revenue.toFixed(2)} en ventas</p>
                          <p className="text-xs text-red-400">Costo: ${p.cost.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-700">+${p.profit.toFixed(2)}</p>
                          <p className="text-xs text-stone-400">ganancia</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* TOP CLIENTES */}
            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-stone-200 bg-stone-50">
                <h2 className="font-medium text-stone-800">Top 5 Mejores Clientes</h2>
              </div>
              <div className="p-5">
                {data.topCustomers.length === 0 ? (
                  <p className="text-stone-500 text-sm">No hay clientes con estos filtros.</p>
                ) : (
                  <ul className="space-y-4">
                    {data.topCustomers.map((c: any, index: number) => (
                      <li key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </span>
                          <span className="font-medium text-stone-700">{c.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-stone-800">${c.totalSpent.toFixed(2)}</p>
                          <p className="text-xs text-stone-500">{c.orderCount} pedidos</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}