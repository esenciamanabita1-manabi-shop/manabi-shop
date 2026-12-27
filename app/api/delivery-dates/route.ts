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

  const todayDay = today.getDay() // 0 = domingo, 6 = sábado

  // Si hoy es sábado o domingo, empezamos a buscar desde el lunes siguiente
  // (así el próximo sábado/domingo disponible es el del siguiente fin de semana)
  let startOffset = 1
  if (todayDay === 6 || todayDay === 0) {
    // días hasta el próximo lunes
    startOffset = todayDay === 6 ? 2 : 1
  }

  for (let i = startOffset; i <= 30; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

    const day = d.getDay()

    // Solo sábados y domingos
    if (day !== 6 && day !== 0) continue

    // Saltar fechas bloqueadas
    if (blockedSet.has(iso)) continue

    result.push({ date: iso, slots: ['MAÑANA', 'TARDE'] })
  }
  return NextResponse.json(result)
}