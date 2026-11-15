import { Router } from 'express';
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deactivateProduct
} from '../controllers/product.controller.js';

import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// All product routes require authentication.
router.use(authenticateToken);

// Create a new product.
router.post('/', createProduct);

// Get all products belonging to the authenticated business.
router.get('/', getProducts);

// Get a single product.
router.get('/:id', getProductById);

// Update an existing product.
router.patch('/:id', updateProduct);

// Deactivate a product.
router.patch('/:id/deactivate', deactivateProduct);

export default router;
