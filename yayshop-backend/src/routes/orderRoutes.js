import { Router } from 'express'
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

// Optional auth: logged-in users get userId attached
router.post('/', (req, res, next) => {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    return protect(req, res, next)
  }
  next()
}, createOrder)

router.get('/mine', protect, getMyOrders)
router.get('/:id', protect, getOrderById)

export default router
