import prisma from '../lib/prisma.js'

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

// ─── Paystack ───────────────────────────────────────────────

export const initPaystack = async (req, res) => {
  try {
    const { orderId } = req.body

    const order = await prisma.order.findUnique({
      where: { id: parseInt(orderId) },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Order is already processed',
      })
    }

    if (!process.env.PAYSTACK_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: 'Paystack is not configured. Add PAYSTACK_SECRET_KEY to .env',
      })
    }

    // Amount in kobo (Paystack expects lowest currency unit)
    const amountInKobo = order.totalAmount * 100

    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: order.customerEmail,
        amount: amountInKobo,
        reference: order.paymentRef,
        callback_url: `${FRONTEND_URL}/checkout/success?ref=${order.paymentRef}&method=paystack`,
        metadata: {
          orderId: order.id,
          custom_fields: [
            {
              display_name: 'Order ID',
              variable_name: 'order_id',
              value: String(order.id),
            },
          ],
        },
      }),
    })

    const data = await response.json()

    if (!data.status) {
      return res.status(400).json({
        success: false,
        message: data.message || 'Paystack initialization failed',
      })
    }

    res.json({
      success: true,
      data: {
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        reference: data.data.reference,
      },
    })
  } catch (error) {
    console.error('initPaystack error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to initialize Paystack payment',
    })
  }
}

export const verifyPaystack = async (req, res) => {
  try {
    const { reference } = req.query

    if (!reference) {
      return res.status(400).json({
        success: false,
        message: 'Reference is required',
      })
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    )

    const data = await response.json()

    if (!data.status || data.data.status !== 'success') {
      return res.status(400).json({
        success: false,
        message: 'Payment not successful',
        data: data.data,
      })
    }

    const order = await prisma.order.findFirst({
      where: { paymentRef: reference },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found for this reference',
      })
    }

    if (order.status === 'paid') {
      return res.json({
        success: true,
        message: 'Order already paid',
        data: order,
      })
    }

    // Mark paid + reduce stock
    const updated = await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: 'paid' },
        include: { items: true },
      })
    })

    res.json({
      success: true,
      message: 'Payment verified',
      data: updated,
    })
  } catch (error) {
    console.error('verifyPaystack error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to verify Paystack payment',
    })
  }
}

// ─── Monnify ─────────────────────────────────────────────────

async function getMonnifyToken() {
  const credentials = Buffer.from(
    `${process.env.MONNIFY_API_KEY}:${process.env.MONNIFY_SECRET_KEY}`
  ).toString('base64')

  const response = await fetch(
    `${process.env.MONNIFY_BASE_URL || 'https://sandbox.monnify.com'}/api/v1/auth/login`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  )

  const data = await response.json()
  if (!data.requestSuccessful) {
    throw new Error(data.responseMessage || 'Monnify auth failed')
  }

  return data.responseBody.accessToken
}

export const initMonnify = async (req, res) => {
  try {
    const { orderId } = req.body

    const order = await prisma.order.findUnique({
      where: { id: parseInt(orderId) },
    })

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' })
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Order is already processed',
      })
    }

    if (
      !process.env.MONNIFY_API_KEY ||
      !process.env.MONNIFY_SECRET_KEY ||
      !process.env.MONNIFY_CONTRACT_CODE
    ) {
      return res.status(500).json({
        success: false,
        message:
          'Monnify is not configured. Add MONNIFY_API_KEY, MONNIFY_SECRET_KEY and MONNIFY_CONTRACT_CODE to .env',
      })
    }

    const token = await getMonnifyToken()
    const baseUrl = process.env.MONNIFY_BASE_URL || 'https://sandbox.monnify.com'

    const response = await fetch(`${baseUrl}/api/v1/merchant/transactions/init-transaction`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: order.totalAmount,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        paymentReference: order.paymentRef,
        paymentDescription: `YAYshop Order #${order.id}`,
        currencyCode: 'NGN',
        contractCode: process.env.MONNIFY_CONTRACT_CODE,
        redirectUrl: `${FRONTEND_URL}/checkout/success?ref=${order.paymentRef}&method=monnify`,
        paymentMethods: ['CARD', 'ACCOUNT_TRANSFER'],
      }),
    })

    const data = await response.json()

    if (!data.requestSuccessful) {
      return res.status(400).json({
        success: false,
        message: data.responseMessage || 'Monnify initialization failed',
      })
    }

    res.json({
      success: true,
      data: {
        checkoutUrl: data.responseBody.checkoutUrl,
        transactionReference: data.responseBody.transactionReference,
        paymentReference: data.responseBody.paymentReference,
      },
    })
  } catch (error) {
    console.error('initMonnify error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to initialize Monnify payment',
    })
  }
}

export const verifyMonnify = async (req, res) => {
  try {
    const { reference } = req.query

    if (!reference) {
      return res.status(400).json({
        success: false,
        message: 'Reference is required',
      })
    }

    const token = await getMonnifyToken()
    const baseUrl = process.env.MONNIFY_BASE_URL || 'https://sandbox.monnify.com'

    const response = await fetch(
      `${baseUrl}/api/v2/transactions/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!data.requestSuccessful) {
      return res.status(400).json({
        success: false,
        message: data.responseMessage || 'Verification failed',
      })
    }

    const body = data.responseBody
    const isPaid =
      body.paymentStatus === 'PAID' || body.paymentStatus === 'OVERPAID'

    if (!isPaid) {
      return res.status(400).json({
        success: false,
        message: `Payment status: ${body.paymentStatus}`,
      })
    }

    const paymentRef = body.paymentReference || reference

    const order = await prisma.order.findFirst({
      where: { paymentRef },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found for this reference',
      })
    }

    if (order.status === 'paid') {
      return res.json({
        success: true,
        message: 'Order already paid',
        data: order,
      })
    }

    const updated = await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: 'paid' },
        include: { items: true },
      })
    })

    res.json({
      success: true,
      message: 'Payment verified',
      data: updated,
    })
  } catch (error) {
    console.error('verifyMonnify error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to verify Monnify payment',
    })
  }
}
