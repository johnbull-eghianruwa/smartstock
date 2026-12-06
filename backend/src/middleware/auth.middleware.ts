import type { Response, NextFunction } from 'express';import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import Business from '../models/business.model.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.js';

export const authenticateToken = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            message: 'Authentication token is required'
        });
        return;
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
        res.status(401).json({
            success: false,
            message: 'Authentication token is required'
        });
        return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        res.status(500).json({
            success: false,
            message: 'Authentication configuration error'
        });
        return;
    }

    let userId: string;

    try {
        const decoded = jwt.verify(token, secret, {
            algorithms: ['HS256']
        });

        if (
            typeof decoded !== 'object' ||
            decoded === null ||
            typeof decoded.sub !== 'string'
        ) {
        res.status(401).json({
            success: false,
            message: 'Invalid authentication token'
        });
            return;
        }

        userId = decoded.sub;
    } catch (error) {
        console.error(
            'JWT verification failed:',
            error instanceof Error ? error.name : 'Unknown error'
        );

        res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token'
        });
        return;
    }

    try {
        const user = await User.findById(userId).select('business isActive');

        if (!user || !user.isActive || !user.business) {
            res.status(401).json({
                success: false,
                message: 'User not found, inactive or not associated with a business'
            });
            return;
        }

        const business = await Business.findOne({
            _id: user.business,
            owner: user._id,
            isActive: true
        })  .select('_id');

        if (!business) {
            res.status(403).json({
            success: false,
            message: 'Business not found or inactive'
        });
            return;
        }

        req.userId = user.id;
        req.businessId = business.id;

        next();
    } catch (error) {
        next(error);
    }
};
