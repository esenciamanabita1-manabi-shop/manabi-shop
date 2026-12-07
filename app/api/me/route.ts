import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const userId = (session.user as any).id

  // 1. Obtenemos los datos del usuario
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phone: true }
  })

  if (!user) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })

  // 2. Sumamos sus puntos (solo los ganados)
  const pointsAgg = await prisma.pointTransaction.aggregate({
    where: { userId, type: 'EARNED' },
    _sum: { amount: true }
  })
  const totalPoints = pointsAgg._sum.amount || 0

  // 3. Traemos sus pedidos, ordenados del más nuevo al más viejo
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }, // 'desc' pone los más nuevos primero
    select: {
      id: true,
      total: true,
      status: true,
      createdAt: true,
      deliveryDate: true,
    }
  })

  return NextResponse.json({ user, totalPoints, orders })
}