import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  code: z.string().length(4),
  photoUrl: z.string(),
  geoLocation: z.string(),
})

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json().catch(() => null)
    const parsed = schema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos en el formulario' }, { status: 400 })
    }

    // 1. Buscamos el pedido con sus items para calcular los puntos
    const order = await prisma.order.findUnique({ 
      where: { id },
      include: { items: true }
    })
    
    if (!order) return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })

    // 2. Validamos el PIN
    if (order.deliveryCode && order.deliveryCode !== parsed.data.code) {
      return NextResponse.json({ error: 'El código de entrega es incorrecto' }, { status: 400 })
    }

    // 3. Asignamos un repartidor si no tiene
    let driverId = order.assignedDriverId
    if (!driverId) {
      const defaultDriver = await prisma.user.findFirst({ where: { role: 'DELIVERY' } })
      if (defaultDriver) driverId = defaultDriver.id
      else return NextResponse.json({ error: 'No hay repartidores' }, { status: 400 })
    }

    // 4. Calculamos los puntos a sumar
    const pointsToAdd = order.pointsToEarn || 0
    
    // 5. Obtenemos el saldo actual del usuario
    const user = await prisma.user.findUnique({
      where: { id: order.userId },
      include: { pointTransactions: { where: { type: 'EARNED' } } }
    })
    const currentBalance = user?.pointTransactions.reduce((acc, tx) => acc + tx.amount, 0) || 0

    // 6. Ejecutamos TODO en una sola transacción (Pedido -> COMPLETADO + Entrega + Puntos)
    await prisma.$transaction([
      // Actualizamos el pedido a COMPLETADO directamente
      prisma.order.update({
        where: { id },
        data: { status: 'COMPLETADO', assignedDriverId: driverId },
      }),
      // Guardamos la prueba de entrega
      prisma.delivery.create({
        data: {
          orderId: id,
          driverId: driverId,
          status: 'DELIVERED',
          proofPhotoUrl: parsed.data.photoUrl,
          geoLocation: parsed.data.geoLocation,
          deliveredAt: new Date(),
        },
      }),
      // SUMAMOS LOS PUNTOS AUTOMÁTICAMENTE
      prisma.pointTransaction.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          type: 'EARNED',
          amount: pointsToAdd,
          balanceAfter: currentBalance + pointsToAdd,
          reason: `Puntos automáticos por entrega del pedido #${order.id.slice(0, 8)}`,
        }
      })
    ])

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error("ERROR DETALLADO EN ENTREGA:", error)
    return NextResponse.json({ error: error.message || 'Error interno al guardar la entrega' }, { status: 500 })
  }
}