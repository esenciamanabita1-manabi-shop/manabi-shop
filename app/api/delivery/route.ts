import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const orders = await prisma.order.findMany({
    where: {
      // Ahora incluimos también los que ya se entregaron y completaron
      status: { in: ['LISTO_PARA_ENTREGAR', 'ASIGNADO', 'EN_CAMINO', 'ENTREGADO', 'COMPLETADO'] },
    },
    // Ordenamos del más reciente al más antiguo para que el historial sea útil
    orderBy: { deliveryDate: 'desc' },
    include: {
      user: { select: { name: true, phone: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  })
  return NextResponse.json(orders)
}