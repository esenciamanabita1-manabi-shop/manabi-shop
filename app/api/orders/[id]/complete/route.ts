import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const order = await prisma.order.findUnique({ where: { id } })
    if (!order) return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })

    // Verificamos si ya tiene puntos para no duplicar
    const alreadyCredited = await prisma.pointTransaction.findFirst({
      where: { orderId: id, type: 'EARNED' }
    })
    if (alreadyCredited) return NextResponse.json({ error: 'Este pedido ya fue completado' }, { status: 400 })

    // Calculamos el saldo actual del usuario
    const user = await prisma.user.findUnique({
      where: { id: order.userId },
      include: { pointTransactions: { where: { type: 'EARNED' } } }
    })
    const currentBalance = user?.pointTransactions.reduce((acc, tx) => acc + tx.amount, 0) || 0
    const pointsToAdd = order.pointsToEarn || 0

    // Guardamos la transacción y actualizamos el estado
    await prisma.$transaction([
      prisma.pointTransaction.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          type: 'EARNED',
          amount: pointsToAdd,
          balanceAfter: currentBalance + pointsToAdd,
          reason: `Puntos acreditados por pedido #${order.id.slice(0, 8)}`,
        }
      }),
      prisma.order.update({
        where: { id },
        data: { status: 'COMPLETADO' }
      })
    ])

    return NextResponse.json({ ok: true, points: pointsToAdd })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}