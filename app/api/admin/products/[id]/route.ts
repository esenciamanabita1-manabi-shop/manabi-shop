import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Actualizar un producto (PATCH)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  
  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        unit: body.unit, // <-- GUARDAMOS LA UNIDAD
        price: body.price,
        cost: body.cost,
        stock: body.stock,
        active: body.active,
        // Si viene una nueva imagen, la actualizamos
        ...(body.imageUrl && { images: [body.imageUrl] }) 
      },
    })
    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: 'Error al actualizar' }, { status: 500 })
  }
}

// En lugar de borrar (DELETE) permanentemente, lo desactivamos (soft delete)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    await prisma.product.update({ 
      where: { id },
      data: { active: false }
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: 'Error al desactivar el producto' }, { status: 500 })
  }
}