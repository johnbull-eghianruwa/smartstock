import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
    userId?: string;
    businessId?: string;
}
