import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const products = await prisma.product.findMany()
  
  for (const p of products) {
    if (p.stock > 0) {
      // Creamos un lote inicial con el stock y costo actual
      await prisma.inventoryEntry.create({
        data: {
          productId: p.id,
          quantity: p.stock,
          remainingQuantity: p.stock,
          unitCost: p.cost,
          totalCost: Number(p.cost) * p.stock,
          notes: 'Lote inicial (migración)',
        }
      })
    }
  }
  console.log('✅ Lotes iniciales creados')
}

main().finally(() => prisma.$disconnect())