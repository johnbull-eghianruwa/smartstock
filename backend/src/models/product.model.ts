
import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IProduct extends Document {
    name: string;
    sku: string;
    barcode?: string;
    category: string;
    description?: string;
    brand?: string;
    unit: string;
    costPrice: number;
    sellingPrice: number;
    quantity: number;
    minimumStock: number;
    image?: string;
    imagePublicId?: string;
    status: 'active' | 'inactive';
    business: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            minlength: [2, 'Product name must be at least 2 characters'],
            maxlength: [150, 'Product name cannot exceed 150 characters']
        },

        sku: {
            type: String,
            required: [true, 'SKU is required'],
            trim: true,
            uppercase: true,
            maxlength: [50, 'SKU cannot exceed 50 characters']
        },

        barcode: {
            type: String,
            trim: true,
            sparse: true,
            maxlength: [100, 'Barcode cannot exceed 100 characters']
        },

        category: {
            type: String,
            required: [true, 'Product category is required'],
            trim: true,
            maxlength: [100, 'Category cannot exceed 100 characters']
        },

        description: {
            type: String,
            trim: true,
            maxlength: [2000, 'Description cannot exceed 2000 characters']
        },

        brand: {
            type: String,
            trim: true,
            maxlength: [100, 'Brand cannot exceed 100 characters']
        },

        unit: {
            type: String,
            required: [true, 'Unit of measurement is required'],
            enum: [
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
            ]
        },

        costPrice: {
            type: Number,
            required: [true, 'Cost price is required'],
            min: [0, 'Cost price cannot be negative']
        },

        sellingPrice: {
            type: Number,
            required: [true, 'Selling price is required'],
            min: [0, 'Selling price cannot be negative']
        },

        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [0, 'Quantity cannot be negative'],
            default: 0
        },

        minimumStock: {
            type: Number,
            required: [true, 'Minimum stock level is required'],
            min: [0, 'Minimum stock cannot be negative'],
            default: 5
        },

        image: {
            type: String,
            trim: true
        },

        imagePublicId: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active'
        },

        business: {
            type: Schema.Types.ObjectId,
            ref: 'Business',
            required: [true, 'Business reference is required'],
            index: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// SKU must be unique within each business.
productSchema.index(
    { business: 1, sku: 1 },
    { unique: true }
);

// Barcode must be unique within each business when provided.
productSchema.index(
    { business: 1, barcode: 1 },
    {
        unique: true,
        partialFilterExpression: {
            barcode: { $type: 'string' }
        }
    }
);

const Product: Model<IProduct> = mongoose.model<IProduct>(
    'Product',
    productSchema
);

export default Product;
