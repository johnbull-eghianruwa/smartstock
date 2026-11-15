import { body, param, validationResult } from 'express-validator';
import type { Request, Response, NextFunction } from 'express';

export const createProductValidation = [
    body('name')
        .isString()
        .withMessage('Product name must be a string')
        .bail()
        .trim()
        .isLength({ min: 2, max: 150 })
        .withMessage('Product name must be between 2 and 150 characters'),

    body('sku')
        .isString()
        .withMessage('SKU must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('SKU is required')
        .isLength({ max: 50 })
        .withMessage('SKU cannot exceed 50 characters'),

    body('barcode')
        .optional({ values: 'falsy' })
        .isString()
        .withMessage('Barcode must be a string')
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Barcode cannot exceed 100 characters'),

    body('category')
        .isString()
        .withMessage('Category must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Category is required')
        .isLength({ max: 100 })
        .withMessage('Category cannot exceed 100 characters'),

    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .bail()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters'),

    body('brand')
        .optional()
        .isString()
        .withMessage('Brand must be a string')
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Brand cannot exceed 100 characters'),

    body('unit')
        .isString()
        .withMessage('Unit must be a string')
        .bail()
        .isIn([
            'piece',
            'box',
            'pack',
            'pair',
            'kg',
            'g',
            'litre',
            'ml',
            'metre',
            'other'
        ])
        .withMessage('Invalid unit of measurement'),

    body('costPrice')
        .isFloat({ min: 0 })
        .withMessage('Cost price must be a non-negative number'),

    body('sellingPrice')
        .isFloat({ min: 0 })
        .withMessage('Selling price must be a non-negative number'),

    body('quantity')
        .isInt({ min: 0 })
        .withMessage('Quantity must be a non-negative integer'),

    body('minimumStock')
        .isInt({ min: 0 })
        .withMessage('Minimum stock must be a non-negative integer'),

    body('image')
        .optional()
        .isString()
        .withMessage('Image must be a string')
        .bail()
        .trim(),

    body('status')
        .not()
        .exists()
        .withMessage('Product status is managed by the system')
];

export const updateProductValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid product ID'),

    body('name')
        .optional()
        .isString()
        .withMessage('Product name must be a string')
        .bail()
        .trim()
        .isLength({ min: 2, max: 150 })
        .withMessage('Product name must be between 2 and 150 characters'),

    body('sku')
        .optional()
        .isString()
        .withMessage('SKU must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('SKU cannot be empty')
        .isLength({ max: 50 })
        .withMessage('SKU cannot exceed 50 characters'),

    body('barcode')
        .optional({ values: 'falsy' })
        .isString()
        .withMessage('Barcode must be a string')
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Barcode cannot exceed 100 characters'),

    body('category')
        .optional()
        .isString()
        .withMessage('Category must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Category cannot be empty')
        .isLength({ max: 100 })
        .withMessage('Category cannot exceed 100 characters'),

    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .bail()
        .trim()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters'),

    body('brand')
        .optional()
        .isString()
        .withMessage('Brand must be a string')
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Brand cannot exceed 100 characters'),

    body('unit')
        .optional()
        .isString()
        .withMessage('Unit must be a string')
        .bail()
        .isIn([
            'piece',
            'box',
            'pack',
            'pair',
            'kg',
            'g',
            'litre',
            'ml',
            'metre',
            'other'
        ])
        .withMessage('Invalid unit of measurement'),

    body('costPrice')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Cost price must be a non-negative number'),

    body('sellingPrice')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Selling price must be a non-negative number'),

    body('quantity')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Quantity must be a non-negative integer'),

    body('minimumStock')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Minimum stock must be a non-negative integer'),

    body('image')
        .optional()
        .isString()
        .withMessage('Image must be a string')
        .bail()
        .trim(),

    body('status')
        .optional()
        .isIn(['active', 'inactive'])
        .withMessage('Invalid product status'),

    body('business')
        .not()
        .exists()
        .withMessage('Business reference cannot be changed')
];

export const productIdValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid product ID')
];

export const handleProductValidationErrors = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            message: 'Product validation failed',
            errors: errors.array().map((error) => ({
                field: error.type === 'field' ? error.path : 'request',
                message: error.msg
            }))
        });
        return;
    }
    next();
};
