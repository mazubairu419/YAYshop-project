import prisma from '../lib/prisma.js'

export const getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      success: true,
      count: products.length,
      data: products,
    })
  } catch (error) {
    console.error('getProducts error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
    })
  }
}

export const getProductById = async (req, res) => {
  try {
    const id = parseInt(req.params.id)

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    const product = await prisma.product.findUnique({
      where: { id },
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    res.json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error('getProductById error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
    })
  }
}

export const createProduct = async (req, res) => {
  try {
    const { name, price, description, image, category, stock } = req.body

    if (!name || price === undefined || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, description and category are required.',
      })
    }

    const product = await prisma.product.create({
      data: {
        name,
        price: parseInt(price),
        description,
        image: image || null,
        category,
        stock: stock !== undefined ? parseInt(stock) : 0,
      },
    })

    res.status(201).json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error('createProduct error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
    })
  }
}

export const updateProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id)

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    const { name, price, description, image, category, stock } = req.body

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(price !== undefined && { price: parseInt(price) }),
        ...(description !== undefined && { description }),
        ...(image !== undefined && { image: image || null }),
        ...(category !== undefined && { category }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
      },
    })

    res.json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error('updateProduct error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
    })
  }
}

export const deleteProduct = async (req, res) => {
  try {
    const id = parseInt(req.params.id)

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      })
    }

    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    await prisma.product.delete({ where: { id } })

    res.json({
      success: true,
      message: 'Product deleted',
    })
  } catch (error) {
    console.error('deleteProduct error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
    })
  }
}
