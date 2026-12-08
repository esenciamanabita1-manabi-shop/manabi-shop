import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  })
  return NextResponse.json(categories)
}

const schema = z.object({
  name: z.string().min(3),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)
    
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
      },
    })
    return NextResponse.json(category)
  } catch (error: any) {
    return NextResponse.json({ error: 'Error al crear categoría' }, { status: 400 })
  }
}