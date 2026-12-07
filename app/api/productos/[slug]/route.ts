import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  
  // Buscamos por Slug (para la tienda) o por ID (para el admin)
  const product = await prisma.product.findFirst({
    where: {
      OR: [
        { slug: slug },
        { id: slug }
      ]
    },
    include: { category: true },
  })
  
  // Si no existe o está inactivo (solo en la tienda), damos error
  if (!product || !product.active) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }
  
  return NextResponse.json(product)
}