
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/user.model.js';
import Business from '../models/business.model.js';

interface RegisterInput {
    name: string;
    businessName: string;
    email: string;
    password: string;
}

interface AuthResult {
    user: {
        id: string;
        name: string;
        email: string;
        role: 'admin' | 'staff';
        businessId: string;
    };
    token: string;
}

const createToken = (userId: string): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign(
        { sub: userId },
        secret,
        {
            algorithm: 'HS256',
            expiresIn: '1h'
        }
    );
};

export const registerUser = async (
    input: RegisterInput
): Promise<AuthResult> => {
    const name = input.name.trim();
    const businessName = input.businessName.trim();
    const email = input.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);
    const session = await mongoose.startSession();

    let result: AuthResult | null = null;

    try {
        await session.withTransaction(async () => {
            const userId = new mongoose.Types.ObjectId();
            const businessId = new mongoose.Types.ObjectId();

            const business = new Business({
                _id: businessId,
                name: businessName,
                owner: userId
            });

            const user = new User({
                _id: userId,
                name,
                email,
                password: hashedPassword,
                role: 'admin',
                business: businessId
            });

            await business.save({ session });
            await user.save({ session });

            const token = createToken(user.id);

            result = {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    businessId: business.id
                },
                token
            };
        });
    } finally {
        await session.endSession();
    }

    if (!result) {
        throw new Error('Business registration failed');
    }

    return result;
};

export const authenticateUser = async (
    emailInput: string,
    password: string
): Promise<AuthResult> => {
    const email = emailInput.trim().toLowerCase();

    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.isActive || !user.business) {
        throw new Error('Invalid email or password');
    }

    const business = await Business.findOne({
        _id: user.business,
        owner: user._id,
        isActive: true
    });

    if (!business) {
        throw new Error('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatches) {
        throw new Error('Invalid email or password');
    }

    const token = createToken(user.id);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            businessId: business.id
        },
        token
    };
};
