import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IBusiness extends Document {
    name: string;
    owner: mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const businessSchema = new Schema<IBusiness>(
    {
        name: {
            type: String,
            required: [true, 'Business name is required'],
            trim: true,
            minlength: [2, 'Business name must be at least 2 characters'],
            maxlength: [150, 'Business name cannot exceed 150 characters']
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },    
    {
        timestamps: true,
        versionKey: false
    }
);

const Business: Model<IBusiness> = mongoose.model<IBusiness>(
    'Business',
    businessSchema
);

export default Business;