import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { z } from 'zod'

const schema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  unitCost: z.number().min(0),
  notes: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    const totalCost = data.quantity * data.unitCost

    await prisma.$transaction(async (tx) => {
      // 1. Buscamos el producto para validar que existe
      const product = await tx.product.findUnique({
        where: { id: data.productId }
      })
      if (!product) throw new Error('Producto no encontrado')

      // 2. Crear el nuevo lote de inventario
      await tx.inventoryEntry.create({
        data: {
          productId: data.productId,
          quantity: data.quantity,
          remainingQuantity: data.quantity, // Al inicio, el lote tiene toda su cantidad intacta
          unitCost: new Prisma.Decimal(data.unitCost),
          totalCost: new Prisma.Decimal(totalCost),
          notes: data.notes,
        }
      })

      // 3. Sumar al stock total del producto
      await tx.product.update({
        where: { id: data.productId },
        data: { stock: { increment: data.quantity } }
      })

      // 4. (Opcional) Actualizamos el campo 'cost' del producto al costo de este nuevo lote
      // Esto es solo para que en el panel se vea el último costo de compra, pero la ganancia
      // real se calculará con el costo exacto de cada lote en el momento de la venta.
      await tx.product.update({
        where: { id: data.productId },
        data: { cost: new Prisma.Decimal(data.unitCost) }
      })
    })

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al registrar ingreso' }, { status: 400 })
  }
}