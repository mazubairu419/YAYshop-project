import { Router } from 'express'
import {
  initPaystack,
  verifyPaystack,
  initMonnify,
  verifyMonnify,
} from '../controllers/paymentController.js'

const router = Router()

router.post('/paystack/init', initPaystack)
router.get('/paystack/verify', verifyPaystack)

router.post('/monnify/init', initMonnify)
router.get('/monnify/verify', verifyMonnify)

export default router
