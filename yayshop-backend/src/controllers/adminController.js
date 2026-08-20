import prisma from '../lib/prisma.js'

export const getStats = async (req, res) => {
  try {
    const [totalOrders, paidOrders, pendingOrders, productCount, userCount, paidAgg] =
      await Promise.all([
        prisma.order.count(),
        prisma.order.count({ where: { status: 'paid' } }),
        prisma.order.count({ where: { status: 'pending' } }),
        prisma.product.count(),
        prisma.user.count(),
        prisma.order.aggregate({
          where: { status: 'paid' },
          _sum: { totalAmount: true },
        }),
      ])

    res.json({
      success: true,
      data: {
        totalOrders,
        paidOrders,
        pendingOrders,
        productCount,
        userCount,
        totalRevenue: paidAgg._sum.totalAmount || 0,
      },
    })
  } catch (error) {
    console.error('getStats error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
    })
  }
}

export const getAllOrders = async (req, res) => {
  try {
    const status = req.query.status // optional filter

    const orders = await prisma.order.findMany({
      where: status ? { status } : undefined,
      include: {
        items: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    })
  } catch (error) {
    console.error('getAllOrders error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
    })
  }
}

export const updateOrderStatus = async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { status } = req.body

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID',
      })
    }

    const allowed = ['pending', 'paid', 'failed', 'cancelled', 'shipped', 'delivered']
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${allowed.join(', ')}`,
      })
    }

    const existing = await prisma.order.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      })
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true },
    })

    res.json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error('updateOrderStatus error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update order',
    })
  }
}
