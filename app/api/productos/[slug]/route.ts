import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  
  // Buscamos el producto por Slug o por ID
  const product = await prisma.product.findFirst({
    where: {
      OR: [
        { slug: slug },
        { id: slug }
      ]
    },
    include: { category: true },
  })
  
  if (!product) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }

  // Si el producto está inactivo, solo lo mostramos si es para el admin (buscando por ID)
  // Pero por ahora, para no romper la edición, lo devolvemos siempre.
  
  return NextResponse.json({
    ...product,
    // Forzamos que el categoryId vaya en la respuesta principal
    categoryId: product.categoryId
  })
}