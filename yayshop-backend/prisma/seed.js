import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const products = [
  {
    name: 'Wireless Headphones',
    price: 25000,
    description:
      'High-quality wireless headphones with noise cancellation and long battery life.',
    image: null,
    category: 'Electronics',
    stock: 15,
  },
  {
    name: 'Smart Watch',
    price: 45000,
    description:
      'Feature-rich smartwatch with heart rate monitor, GPS, and water resistance.',
    image: null,
    category: 'Electronics',
    stock: 8,
  },
  {
    name: 'Portable Charger',
    price: 12000,
    description:
      '10000mAh power bank with fast charging support for phones and tablets.',
    image: null,
    category: 'Accessories',
    stock: 30,
  },
  {
    name: 'Bluetooth Speaker',
    price: 18000,
    description:
      'Portable Bluetooth speaker with deep bass and 12-hour playtime.',
    image: null,
    category: 'Electronics',
    stock: 12,
  },
  {
    name: 'USB-C Cable (2m)',
    price: 3500,
    description: 'Durable braided USB-C cable with fast charging support.',
    image: null,
    category: 'Accessories',
    stock: 50,
  },
  {
    name: 'Laptop Stand',
    price: 15000,
    description: 'Adjustable aluminium laptop stand for better posture and cooling.',
    image: null,
    category: 'Accessories',
    stock: 20,
  },
]

async function main() {
  console.log('Seeding database...')

  // Seed admin user
  const adminEmail = 'admin@yayshop.com'
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } })

  if (!existingAdmin) {
    const hashed = await bcrypt.hash('admin123', 12)
    await prisma.user.create({
      data: {
        name: 'Admin',
        email: adminEmail,
        password: hashed,
        role: 'admin',
      },
    })
    console.log('Admin user created: admin@yayshop.com / admin123')
  } else {
    console.log('Admin user already exists')
  }

  // Seed products
  await prisma.product.deleteMany()

  for (const product of products) {
    await prisma.product.create({ data: product })
  }

  const count = await prisma.product.count()
  console.log(`Seeded ${count} products.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
