import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string().min(3),
  unit: z.string().default('unidad'), // <-- NUEVO CAMPO VALIDADO
  description: z.string().min(10),
  price: z.number().positive(),
  cost: z.number().min(0).default(0),
  stock: z.number().int().min(0),
  categoryId: z.string(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  procesoArtesanal: z.string().optional(),
})

// --- FUNCIÓN PARA LISTAR PRODUCTOS ---
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(products)
  } catch (error) {
    return NextResponse.json({ error: 'Error al cargar productos' }, { status: 500 })
  }
}

// --- FUNCIÓN PARA CREAR PRODUCTO ---
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = productSchema.parse(body)
    
    // Generar un slug a partir del nombre
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

    const product = await prisma.product.create({
      data: {
        name: data.name,
        unit: data.unit, // <-- GUARDAMOS LA UNIDAD
        slug,
        description: data.description,
        price: data.price,
        cost: data.cost,
        stock: data.stock,
        categoryId: data.categoryId,
        procesoArtesanal: data.procesoArtesanal,
        images: data.imageUrl ? [data.imageUrl] : [],
        active: true,
      },
    })
    return NextResponse.json(product)
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al crear' }, { status: 400 })
  }
}