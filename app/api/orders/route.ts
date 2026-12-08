import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { Prisma } from '@prisma/client'

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(10),
  deliveryDate: z.string(),
  deliveryTimeSlot: z.enum(['MAÑANA', 'TARDE']),
  paymentMethod: z.enum(['CASH', 'TRANSFER']),
  referenceNumber: z.string().optional(),
  proofUrl: z.string().optional(),
  shippingCost: z.number().min(0).default(0),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().min(1),
  })).min(1),
})

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  const data = parsed.data

  const user = await prisma.user.findFirst({ where: { email: 'cliente@manabi.com' } })
  if (!user) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })

  const ids = data.items.map((i) => i.productId)
  const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } })
  
  let subtotal = 0
  const orderItemsData: Prisma.OrderItemCreateWithoutOrderInput[] = []

  for (const item of data.items) {
    const p = products.find((prod) => prod.id === item.productId)
    if (!p) return NextResponse.json({ error: `Producto no disponible` }, { status: 400 })
    if (p.stock < item.quantity) return NextResponse.json({ error: `Stock insuficiente para ${p.name}` }, { status: 400 })
    
    const price = Number(p.price)
    subtotal += price * item.quantity

    // --- LÓGICA PEPS (FIFO) ---
    let quantityToFulfill = item.quantity
    let totalItemCost = 0
    
    // Buscamos los lotes del más antiguo al más nuevo
    const batches = await prisma.inventoryEntry.findMany({
      where: { 
        productId: p.id, 
        remainingQuantity: { gt: 0 } 
      },
      orderBy: { createdAt: 'asc' } // Primero los más antiguos
    })

    for (const batch of batches) {
      if (quantityToFulfill <= 0) break
      
      const takeFromBatch = Math.min(batch.remainingQuantity, quantityToFulfill)
      totalItemCost += takeFromBatch * Number(batch.unitCost)
      
      // Descontamos del lote
      await prisma.inventoryEntry.update({
        where: { id: batch.id },
        data: { remainingQuantity: { decrement: takeFromBatch } }
      })
      
      quantityToFulfill -= takeFromBatch
    }
    
    // Si por alguna razón no había lotes (ej. productos viejos), usamos el costo actual
    if (quantityToFulfill > 0) {
      totalItemCost += quantityToFulfill * Number(p.cost)
    }

    // El costo real de este item es el promedio de los lotes usados
    const averageCostForItem = totalItemCost / item.quantity

    orderItemsData.push({
      product: { connect: { id: p.id } },
      quantity: item.quantity,
      unitPrice: new Prisma.Decimal(price),
      costAtPurchase: new Prisma.Decimal(averageCostForItem), // <-- COSTO REAL EXACTO
      pointsEarned: p.pointsValue * item.quantity,
    })
  }

  const total = subtotal + data.shippingCost
  const pointsToEarn = Math.floor(subtotal)
  const deliveryCode = Math.floor(1000 + Math.random() * 9000).toString() 

  try {
    const order = await prisma.$transaction(async (tx) => {
      // Descontar el stock global del producto
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return await tx.order.create({
        data: {
          userId: user.id,
          subtotal: new Prisma.Decimal(subtotal),
          shippingCost: new Prisma.Decimal(data.shippingCost),
          total: new Prisma.Decimal(total),
          pointsToEarn,
          deliveryDate: new Date(data.deliveryDate),
          deliveryTimeSlot: data.deliveryTimeSlot,
          deliveryCode, 
          deliveryAddress: data.deliveryAddress,
          paymentMethod: data.paymentMethod,
          items: { create: orderItemsData },
          payment: {
            create: {
              method: data.paymentMethod,
              amount: new Prisma.Decimal(total),
              status: 'PENDING',
              referenceNumber: data.referenceNumber ?? null,
              proofUrl: data.proofUrl ?? null,
            },
          },
        },
      })
    })

    return NextResponse.json({ id: order.id }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: 'Error al crear el pedido' }, { status: 500 })
  }
}