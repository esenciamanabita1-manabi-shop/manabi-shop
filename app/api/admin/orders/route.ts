import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'asc' }, // <-- AQUÍ EL CAMBIO
    include: {
      user: { select: { name: true, phone: true, email: true } },
      payment: true,
    },
  })
  return NextResponse.json(orders)
}