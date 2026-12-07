import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

export async function GET() {
  // Listar TODOS los usuarios (Clientes, Repartidores, Admins)
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(users)
}

const resetSchema = z.object({
  userId: z.string(),
  newPassword: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, newPassword } = resetSchema.parse(body)

    const passwordHash = await bcrypt.hash(newPassword, 12)

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: 'Error al resetear la contraseña' }, { status: 500 })
  }
}