import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hash = await bcrypt.hash('Test1234!', 12)

  // Usuarios de prueba
  await prisma.user.upsert({
    where: { email: 'superadmin@manabi.com' },
    update: {},
    create: { name: 'Dueño', email: 'superadmin@manabi.com', passwordHash: hash, role: Role.SUPERADMIN, phoneVerified: true },
  })
  await prisma.user.upsert({
    where: { email: 'admin@manabi.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@manabi.com', passwordHash: hash, role: Role.ADMIN, phoneVerified: true },
  })
  await prisma.user.upsert({
    where: { email: 'repartidor@manabi.com' },
    update: {},
    create: { name: 'Repartidor', email: 'repartidor@manabi.com', passwordHash: hash, role: Role.DELIVERY, phoneVerified: true },
  })
  await prisma.user.upsert({
    where: { email: 'cliente@manabi.com' },
    update: {},
    create: { name: 'Cliente', email: 'cliente@manabi.com', passwordHash: hash, role: Role.CUSTOMER, phoneVerified: true, phone: '0999999999' },
  })

  // Config de puntos
  await prisma.rewardConfig.upsert({ where: { id: 'default' }, update: {}, create: { id: 'default' } })

  // Categorías y productos
  const cats = ['Frutas', 'Cacao', 'Artesanías', 'Dulces', 'Lacteos']
  const catMap: Record<string, string> = {}
  for (const name of cats) {
    const slug = name.toLowerCase()
    const c = await prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug } })
    catMap[name] = c.id
  }

  const products = [
    { 
      name: 'Café de altura Montecristi 500g', slug: 'cafe-altura-montecristi', price: 12.5, stock: 50, categoryId: catMap['Café'], pointsValue: 12,
      images: ['https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&q=80&w=600']
    },
    { 
      name: 'Cacao fino de aroma 250g', slug: 'cacao-fino-aroma', price: 9.0, stock: 40, categoryId: catMap['Cacao'], pointsValue: 9,
      images: ['https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&q=80&w=600']
    },
    { 
      name: 'Sombrero de paja toquilla', slug: 'sombrero-paja-toquilla', price: 45.0, stock: 15, categoryId: catMap['Artesanías'], pointsValue: 45,
      images: ['https://images.unsplash.com/photo-1533827432537-70133748f5c8?auto=format&fit=crop&q=80&w=600']
    },
    { 
      name: 'Cocadas manabitas x6', slug: 'cocadas-manabitas', price: 6.0, stock: 100, categoryId: catMap['Dulces'], pointsValue: 6,
      images: ['https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=600']
    },
    { 
      name: 'Miel de abeja pura 500ml', slug: 'miel-abeja-pura', price: 15.0, stock: 30, categoryId: catMap['Miel'], pointsValue: 15,
      images: ['https://images.unsplash.com/photo-1587049352847-8d4e894121bc?auto=format&fit=crop&q=80&w=600']
    },
  ]
  
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { images: p.images }, // Actualiza las imágenes si el producto ya existe
      create: { 
        ...p, 
        description: `Producto artesanal de Manabí: ${p.name}`, 
        origenManabi: true, 
        procesoArtesanal: 'Elaborado a mano por artesanos manabitas.' 
      },
    })
  }

  // Fechas bloqueadas
  const today = new Date()
  for (const days of [7, 14]) {
    const d = new Date(today); d.setDate(d.getDate() + days); d.setHours(0, 0, 0, 0)
    await prisma.blockedDate.upsert({ where: { date: d }, update: {}, create: { date: d, reason: 'Feriado de prueba' } })
  }

  console.log('✅ Seed completado')
}

main().finally(() => prisma.$disconnect())