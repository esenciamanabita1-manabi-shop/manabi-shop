import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { OrderStatus } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const statuses = searchParams.get('statuses')

    let statusFilter: any = undefined
    if (statuses) {
      statusFilter = { in: statuses.split(',') as OrderStatus[] }
    } else {
      statusFilter = { in: ['COMPLETADO', 'ENTREGADO', 'PAGO_VERIFICADO'] as OrderStatus[] }
    }

    const dateFilter = from || to ? {
      createdAt: {
        gte: from ? new Date(from + 'T00:00:00') : undefined,
        lte: to ? new Date(to + 'T23:59:59') : undefined,
      }
    } : {}

    const orders = await prisma.order.findMany({
      where: { 
        status: statusFilter,
        ...dateFilter
      },
      include: {
        items: { include: { product: true } },
        user: true,
      },
    })

    let totalSales = 0
    let totalCost = 0
    let totalProfit = 0
    const totalOrders = orders.length

    const productSales: Record<string, { name: string, quantity: number, revenue: number, cost: number, profit: number }> = {}
    
    orders.forEach(order => {
      totalSales += Number(order.total)
      
      order.items.forEach(item => {
        const itemRevenue = Number(item.unitPrice) * item.quantity
        const itemCost = Number(item.costAtPurchase) * item.quantity
        const itemProfit = itemRevenue - itemCost
        
        totalCost += itemCost
        totalProfit += itemProfit

        if (!productSales[item.productId]) {
          productSales[item.productId] = { 
            name: item.product.name, 
            quantity: 0, 
            revenue: 0,
            cost: 0,
            profit: 0
          }
        }
        productSales[item.productId].quantity += item.quantity
        productSales[item.productId].revenue += itemRevenue
        productSales[item.productId].cost += itemCost
        productSales[item.productId].profit += itemProfit
      })
    })

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 5)

    const customerSales: Record<string, { name: string, totalSpent: number, orderCount: number }> = {}
    orders.forEach(order => {
      if (!customerSales[order.userId]) {
        customerSales[order.userId] = { name: order.user.name, totalSpent: 0, orderCount: 0 }
      }
      customerSales[order.userId].totalSpent += Number(order.total)
      customerSales[order.userId].orderCount += 1
    })
    const topCustomers = Object.values(customerSales)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5)

    // --- NUEVO: CÁLCULO DEL INVENTARIO ---
    const activeProducts = await prisma.product.findMany({
      where: { active: true }
    })
    
    // Calculamos el valor total del inventario (Costo * Stock)
    const totalInventoryValue = activeProducts.reduce((acc, p) => {
      return acc + (Number(p.cost) * p.stock)
    }, 0)

    // Calculamos cuántos productos hay en total
    const totalInventoryItems = activeProducts.reduce((acc, p) => acc + p.stock, 0)
    // -------------------------------------

    return NextResponse.json({
      totalSales,
      totalCost,
      totalProfit,
      totalOrders,
      topProducts,
      topCustomers,
      totalInventoryValue, // <-- ENVIAMOS EL VALOR DEL INVENTARIO
      totalInventoryItems, // <-- ENVIAMOS LA CANTIDAD
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al generar reportes' }, { status: 500 })
  }
}