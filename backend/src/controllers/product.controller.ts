import type { Response, NextFunction } from 'express';
import Product from '../models/product.model.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.js';

export const createProduct = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            name,
            sku,
            barcode,
            category,
            description,
            brand,
            unit,
            costPrice,
            sellingPrice,
            quantity,
            minimumStock,
            image
        } = req.body;

        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const product = await Product.create({
            name,
            sku,
            barcode,
            category,
            description,
            brand,
            unit,
            costPrice,
            sellingPrice,
            quantity,
            minimumStock,
            image,
            business: req.businessId
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 11000
        ) {
            res.status(409).json({
                success: false,
                message: 'A product with this SKU or barcode already exists'
            });
            return;
        }

        next(error);
    }
};

export const getProducts = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const products = await Product.find({
            business: req.businessId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        next(error);
    }
};

export const getProductById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const product = await Product.findOne({
            _id: req.params.id,
            business: req.businessId
        });

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const allowedFields = [
            'name',
            'sku',
            'barcode',
            'category',
            'description',
            'brand',
            'unit',
            'costPrice',
            'sellingPrice',
            'quantity',
            'minimumStock',
            'image',
            'status'
        ];

        const updates: Record<string, unknown> = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                business: req.businessId
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 11000
        ) {
            res.status(409).json({
                success: false,
                message: 'A product with this SKU or barcode already exists'
            });
            return;
        }

        next(error);
    }
};

export const deactivateProduct = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                business: req.businessId
            },
            { $set: { status: 'inactive' } },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Product deactivated successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};
