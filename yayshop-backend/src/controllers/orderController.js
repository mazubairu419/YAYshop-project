import prisma from '../lib/prisma.js'

function generateRef(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export const createOrder = async (req, res) => {
  try {
    const { items, customerName, customerEmail, customerPhone, paymentMethod } =
      req.body

    if (!items?.length || !customerName || !customerEmail || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Items, customer details and payment method are required.',
      })
    }

    if (!['paystack', 'monnify'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Payment method must be paystack or monnify.',
      })
    }

    // Validate products and calculate total from DB prices
    let totalAmount = 0
    const orderItems = []

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      })

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ID ${item.productId} not found.`,
        })
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}.`,
        })
      }

      totalAmount += product.price * item.quantity
      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      })
    }

    const paymentRef = generateRef(paymentMethod === 'paystack' ? 'PSK' : 'MNF')

    const order = await prisma.order.create({
      data: {
        userId: req.user?.id || null,
        totalAmount,
        status: 'pending',
        paymentMethod,
        paymentRef,
        customerName,
        customerEmail,
        customerPhone: customerPhone || null,
        items: {
          create: orderItems,
        },
      },
      include: { items: true },
    })

    res.status(201).json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error('createOrder error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
    })
  }
}

export const getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    })
  } catch (error) {
    console.error('getMyOrders error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
    })
  }
}

export const getOrderById = async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID',
      })
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      })
    }

    // Only owner or admin
    if (
      order.userId &&
      order.userId !== req.user?.id &&
      req.user?.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      })
    }

    res.json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error('getOrderById error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
    })
  }
}
