import { prisma } from '@/lib/prisma'

export async function creditPointsForOrder(orderId: string) {
  try {
    console.log(`🔍 [PUNTOS] Buscando pedido: ${orderId}`)
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    })

    if (!order) {
      console.log(`❌ [PUNTOS] Pedido no encontrado`)
      return
    }
    
    console.log(`🔍 [PUNTOS] Estado actual del pedido: ${order.status}`)

    // Quitamos temporalmente la validación estricta del estado para probar
    // if (order.status !== 'ENTREGADO') return

    const alreadyCredited = await prisma.pointTransaction.findFirst({
      where: { orderId: order.id, type: 'EARNED' }
    })
    
    if (alreadyCredited) {
      console.log(`❌ [PUNTOS] Los puntos de este pedido ya fueron sumados antes`)
      return
    }

    let totalPoints = 0
    for (const item of order.items) {
      totalPoints += Number(item.unitPrice) * item.quantity
    }
    totalPoints = Math.floor(totalPoints)

    console.log(`🔍 [PUNTOS] Puntos calculados a sumar: ${totalPoints}`)

    if (totalPoints <= 0) {
      console.log(`❌ [PUNTOS] Los puntos calculados son 0 o menos`)
      return
    }

    const user = await prisma.user.findUnique({
      where: { id: order.userId },
      include: {
        pointTransactions: { where: { type: 'EARNED' } }
      }
    })
    
    const currentBalance = user?.pointTransactions.reduce((acc, tx) => acc + tx.amount, 0) || 0
    console.log(`🔍 [PUNTOS] Saldo actual del usuario: ${currentBalance}`)

    await prisma.$transaction([
      prisma.pointTransaction.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          type: 'EARNED',
          amount: totalPoints,
          balanceAfter: currentBalance + totalPoints,
          reason: `Puntos ganados por el pedido #${order.id.slice(0, 8)}`,
        }
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { status: 'COMPLETADO' }
      })
    ])

    console.log(`✅ [PUNTOS] ¡ÉXITO! Se sumaron ${totalPoints} puntos.`)
  } catch (error) {
    console.error('❌ [PUNTOS] ERROR GRAVE:', error)
  }
}