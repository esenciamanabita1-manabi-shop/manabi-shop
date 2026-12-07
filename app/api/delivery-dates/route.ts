import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const blocked = await prisma.blockedDate.findMany({
    where: { date: { gte: new Date() } },
    select: { date: true },
  })
  const blockedSet = new Set(blocked.map((b) => b.date.toISOString().slice(0, 10)))

  const result = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Mínimo 2 días de anticipación, máximo 30 días
  for (let i = 2; i <= 30; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    const iso = d.toISOString().slice(0, 10)

    // Saltar domingos (0) y fechas bloqueadas
    if (d.getDay() === 0) continue
    if (blockedSet.has(iso)) continue

    result.push({ date: iso, slots: ['MAÑANA', 'TARDE'] })
  }
  return NextResponse.json(result)
}