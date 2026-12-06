
import type { Response, NextFunction } from 'express';
import Product from '../models/product.model.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.js';
import {
    uploadImage,
    deleteImage
} from '../services/cloudinary.service.js';

const getDuplicateProductMessage = (error: unknown): string | null => {
    if (typeof error !== 'object' || error === null || !('code' in error)) {
        return null;
    }

    const mongoError = error as {
        code?: number;
        keyPattern?: Record<string, unknown>;
        keyValue?: Record<string, unknown>;
    };

    if (mongoError.code !== 11000) {
        return null;
    }

    if (
        mongoError.keyPattern?.['sku'] !== undefined ||
        mongoError.keyValue?.['sku'] !== undefined
    ) {
        return 'This SKU is already in use. Please enter a different SKU.';
    }

    if (
        mongoError.keyPattern?.['barcode'] !== undefined ||
        mongoError.keyValue?.['barcode'] !== undefined
    ) {
        return 'This barcode is already assigned to another product.';
    }

    return 'A product with this SKU or barcode already exists.';
};

const safelyDeleteImage = async (publicId: string): Promise<void> => {
    try {
        await deleteImage(publicId);
    } catch (error) {
        console.error('Cloudinary image deletion failed:', error);
    }
};

// Create a new product.
export const createProduct = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    let uploadedPublicId: string | null = null;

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

        let imageUrl = image;
        let imagePublicId: string | undefined;

        if (req.file) {
            const uploadedImage = await uploadImage(req.file);

            imageUrl = uploadedImage.secure_url;
            imagePublicId = uploadedImage.public_id;
            uploadedPublicId = uploadedImage.public_id;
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
            image: imageUrl,
            imagePublicId,
            business: req.businessId
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        if (uploadedPublicId) {
            await safelyDeleteImage(uploadedPublicId);
        }

        const duplicateMessage = getDuplicateProductMessage(error);

        if (duplicateMessage) {
            res.status(409).json({
                success: false,
                message: duplicateMessage
            });
            return;
        }

        next(error);
    }
};

// Get all products belonging to the authenticated business.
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

// Get a single product.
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

// Update product details and optionally replace its image.
export const updateProduct = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    let uploadedPublicId: string | null = null;

    try {
        if (!req.businessId) {
            res.status(403).json({
                success: false,
                message: 'Business authentication required'
            });
            return;
        }

        const existingProduct = await Product.findOne({
            _id: req.params.id,
            business: req.businessId
        });

        if (!existingProduct) {
            res.status(404).json({
                success: false,
                message: 'Product not found'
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

        // Upload a replacement image when a file is provided.
        if (req.file) {
            const uploadedImage = await uploadImage(req.file);

            uploadedPublicId = uploadedImage.public_id;

            updates['image'] = uploadedImage.secure_url;
            updates['imagePublicId'] = uploadedImage.public_id;
        }

        const updateOperations: Record<string, unknown> = {
            $set: updates
        };

        // Clear the old Cloudinary public ID when the image URL
        // is changed directly instead of uploading a new file.
        if (
            Object.prototype.hasOwnProperty.call(req.body, 'image') &&
            !req.file
        ) {
            updateOperations['$unset'] = {
                imagePublicId: 1
            };
        }

        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                business: req.businessId
            },
            updateOperations,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            if (uploadedPublicId) {
                await safelyDeleteImage(uploadedPublicId);
            }

            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
            return;
        }

        // Delete the previous image only after the database update succeeds.
        if (req.file || Object.prototype.hasOwnProperty.call(req.body, 'image')) {
            const oldPublicId = existingProduct.imagePublicId;

            if (oldPublicId && oldPublicId !== uploadedPublicId) {
                await safelyDeleteImage(oldPublicId);
            }
        }

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        if (uploadedPublicId) {
            await safelyDeleteImage(uploadedPublicId);
        }

        const duplicateMessage = getDuplicateProductMessage(error);

        if (duplicateMessage) {
            res.status(409).json({
                success: false,
                message: duplicateMessage
            });
            return;
        }

        next(error);
    }
};

// Remove a product image.
export const removeProductImage = async (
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

        const oldPublicId = product.imagePublicId;

        product.image = undefined;
        product.imagePublicId = undefined;

        await product.save();

        if (oldPublicId) {
            await safelyDeleteImage(oldPublicId);
        }

        res.status(200).json({
            success: true,
            message: 'Product image removed successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// Deactivate a product.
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

// Reactivate a product.
export const reactivateProduct = async (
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
            { $set: { status: 'active' } },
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
            message: 'Product reactivated successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};
