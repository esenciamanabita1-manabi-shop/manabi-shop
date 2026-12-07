'use client'
import { useEffect, useState, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { useCart } from '@/store/cart'

function ProductDetailContent() {
  const { slug } = useParams<{ slug: string }>()
  const [p, setP] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const add = useCart((s) => s.add)

  useEffect(() => {
    fetch(`/api/productos/${slug}`)
      .then((r) => r.json())
      .then(setP)
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="max-w-4xl mx-auto p-10 animate-pulse">Cargando…</div>
  if (!p) return <div className="max-w-4xl mx-auto p-10">Producto no encontrado</div>

  const price = Number(p.price)
  
  // Lógica para el enlace de WhatsApp
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP || '593968675909'
  const whatsappMessage = encodeURIComponent(`Hola, estoy interesado en el producto: ${p.name} (${p.unit}). ¿Tienen disponibilidad?`)
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-10">
      <div className="aspect-square bg-stone-100 rounded-2xl relative overflow-hidden">
        {p.images && p.images.length > 0 ? (
          <img 
            src={p.images[0]} 
            alt={p.name} 
            className="w-full h-full object-cover" 
          />
        ) : (
          <div className="flex items-center justify-center h-full text-stone-400">Sin imagen</div>
        )}
      </div>
      <div>
        <p className="text-xs uppercase text-amber-700 tracking-wide">{p.category?.name}</p>
        <h1 className="font-serif text-4xl text-stone-800 mt-2">
          {p.name} <span className="text-xl text-stone-500 font-sans font-normal">({p.unit})</span>
        </h1>
        <p className="text-3xl font-semibold mt-4">${price.toFixed(2)}</p>
        <p className="text-stone-600 mt-6">{p.description}</p>
        {p.procesoArtesanal && (
          <div className="mt-6 p-4 bg-amber-50 rounded-xl">
            <p className="text-sm font-medium text-stone-800">Proceso artesanal</p>
            <p className="text-sm text-stone-600 mt-1">{p.procesoArtesanal}</p>
          </div>
        )}
        <p className="text-sm text-stone-500 mt-6">
          {p.stock > 0 ? `${p.stock} disponibles` : 'Agotado temporalmente'}
        </p>
        
        <div className="mt-6 space-y-3">
          <button
            onClick={() =>
              add({ productId: p.id, slug: p.slug, name: p.name, price, image: p.images[0], stock: p.stock })
            }
            disabled={p.stock === 0}
            className="w-full bg-amber-700 hover:bg-amber-800 disabled:bg-stone-300 text-white py-3 rounded-full font-medium transition-colors"
          >
            {p.stock === 0 ? 'Agotado' : 'Añadir al carrito'}
          </button>
          
          {/* BOTÓN DE WHATSAPP */}
          <a 
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-full font-medium transition-colors flex items-center justify-center gap-2"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto p-10 animate-pulse">Cargando…</div>}>
      <ProductDetailContent />
    </Suspense>
  )
}