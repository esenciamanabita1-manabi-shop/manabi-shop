import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  phone: z.string().min(9),
  cedula: z.string().length(10, 'La cédula debe tener 10 dígitos'), // Validación de cédula
  password: z.string().min(6),
})

// Listar todos los repartidores
export async function GET() {
  const drivers = await prisma.user.findMany({
    where: { role: 'DELIVERY' },
    select: { id: true, name: true, email: true, phone: true, cedula: true, createdAt: true },
  })
  return NextResponse.json(drivers)
}

// Crear un nuevo repartidor
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    
    const existing = await prisma.user.findUnique({ where: { email: data.email } })
    if (existing) return NextResponse.json({ error: 'Email ya registrado' }, { status: 400 })

    const passwordHash = await bcrypt.hash(data.password, 12)

    const driver = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        cedula: data.cedula, // <-- Guardamos la cédula
        passwordHash,
        role: 'DELIVERY',
        phoneVerified: true,
      },
      select: { id: true, name: true, email: true, cedula: true }
    })
    
    return NextResponse.json(driver)
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Datos inválidos' }, { status: 400 })
  }
}