import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  bankName: z.string().min(3),
  accountType: z.string().min(3),
  accountNumber: z.string().min(5),
  holderName: z.string().min(3),
  cedula: z.string().min(10),
})

export async function GET() {
  const accounts = await prisma.bankAccount.findMany({
    where: { active: true },
    orderBy: { createdAt: 'asc' }
  })
  return NextResponse.json(accounts)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    const account = await prisma.bankAccount.create({ data })
    return NextResponse.json(account)
  } catch (error: any) {
    return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  }
}