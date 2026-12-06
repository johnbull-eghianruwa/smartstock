
import { Router } from 'express';

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    removeProductImage,
    deactivateProduct,
    reactivateProduct
} from '../controllers/product.controller.js';

import { authenticateToken } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = Router();

// All product routes require authentication.
router.use(authenticateToken);

// Create a new product with an optional image.
router.post('/', upload.single('image'), createProduct);

// Get all products belonging to the authenticated business.
router.get('/', getProducts);

// Remove a product image.
router.delete('/:id/image', removeProductImage);

// Get a single product.
router.get('/:id', getProductById);

// Update product details and optionally replace its image.
router.patch('/:id', upload.single('image'), updateProduct);

// Deactivate a product.
router.patch('/:id/deactivate', deactivateProduct);

// Reactivate a product.
router.patch('/:id/reactivate', reactivateProduct);

export default router;
