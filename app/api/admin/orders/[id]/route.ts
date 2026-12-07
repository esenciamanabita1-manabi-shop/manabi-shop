import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  status: z.enum(['CONFIRMADO', 'EN_PREPARACION', 'LISTO_PARA_ENTREGAR']),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json().catch(() => null)
  
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })

  try {
    const order = await prisma.order.update({
      where: { id },
      data: { status: parsed.data.status },
    })
    return NextResponse.json(order)
  } catch (e) {
    return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })
  }
}