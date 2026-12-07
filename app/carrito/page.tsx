'use client'
import Link from 'next/link'
import { useCart } from '@/store/cart'

export default function CartPage() {
  const { items, remove, setQty, subtotal } = useCart()
  const total = subtotal()

  if (items.length === 0)
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-stone-600 mb-4">Tu alforja está vacía</p>
        <Link href="/productos" className="text-amber-700 underline">
          Ver productos
        </Link>
      </div>
    )

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl mb-8">Tu carrito</h1>
      <div className="space-y-4">
        {items.map((i) => (
          <div key={i.productId} className="flex items-center gap-4 border-b border-stone-200 pb-4">
            <div className="flex-1">
              <p className="font-medium">{i.name}</p>
              <p className="text-sm text-stone-500">${i.price.toFixed(2)} c/u</p>
            </div>
            <input
              type="number"
              min={1}
              max={i.stock}
              value={i.quantity}
              onChange={(e) => setQty(i.productId, Number(e.target.value))}
              className="w-16 border rounded px-2 py-1 text-center"
            />
            <p className="w-20 text-right font-medium">${(i.price * i.quantity).toFixed(2)}</p>
            <button onClick={() => remove(i.productId)} className="text-red-600 text-sm hover:underline">
              Quitar
            </button>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-between items-center">
        <p className="text-xl">Subtotal: <strong>${total.toFixed(2)}</strong></p>
        <Link
          href="/checkout"
          className="bg-amber-700 hover:bg-amber-800 text-white px-8 py-3 rounded-full font-medium transition-colors"
        >
          Ir a checkout
        </Link>
      </div>
    </div>
  )
}