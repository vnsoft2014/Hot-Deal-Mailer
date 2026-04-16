import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface CouponItem {
    code: string;
    comment?: string;
}

export interface DealDocument extends Document {
    image?: string;
    dealType: Types.ObjectId[];
    store: Types.ObjectId;
    expireAt?: Date | null;
    shortDescription: string;
    slug: string;
    originalPrice?: number;
    discountPrice?: number;
    percentageOff?: string;
    purchaseLink: string;
    description: string;
    flashDeal?: boolean;
    flashDealExpireHours?: number;
    tags?: string[];
    hotTrend?: boolean;
    holidayDeals?: boolean;
    seasonalDeals?: boolean;
    coupon?: boolean;
    coupons?: CouponItem[];
    clearance?: boolean;
    disableExpireAt?: boolean;
    author: Types.ObjectId;
    userStore?: Types.ObjectId | null;
    status?: 'pending' | 'published' | 'rejected' | 'invalid';
    createdAt: Date;
    updatedAt: Date;
}

// Lean version (plain object) — used when .lean() is called
export type DealLean = Omit<DealDocument, keyof Document> & {
    _id: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
};

const DealSchema = new Schema<DealDocument>(
    {
        image: String,
        dealType: [{ type: Schema.Types.ObjectId, ref: 'DealTypes', required: true }],
        store: { type: Schema.Types.ObjectId, ref: 'Stores', required: true },
        expireAt: { type: Date, required: false },
        shortDescription: { type: String, required: true },
        slug: { type: String, required: true },
        originalPrice: { type: Number },
        discountPrice: { type: Number, required: false },
        percentageOff: { type: String, required: false },
        purchaseLink: { type: String, required: true },
        description: { type: String, required: true },
        flashDeal: { type: Boolean, required: false },
        flashDealExpireHours: { type: Number, required: false },
        tags: { type: [String], default: undefined },
        hotTrend: { type: Boolean, required: false },
        holidayDeals: { type: Boolean, required: false },
        seasonalDeals: { type: Boolean, required: false },
        coupon: { type: Boolean, required: false },
        coupons: {
            type: [
                {
                    code: { type: String, required: true, trim: true },
                    comment: { type: String, required: false, trim: true },
                },
            ],
            default: undefined,
        },
        clearance: { type: Boolean, required: false },
        disableExpireAt: { type: Boolean, required: false },
        author: { type: Schema.Types.ObjectId, ref: 'Users', required: true },
        userStore: { type: Schema.Types.ObjectId, ref: 'UserStore', required: false, default: null },
        status: {
            type: String,
            enum: ['pending', 'published', 'rejected', 'invalid'],
            default: 'published',
        },
    },
    { timestamps: true },
);

DealSchema.index({ shortDescription: 1, author: 1 }, { unique: true });

const Deal: Model<DealDocument> =
    mongoose.models.Deals || mongoose.model<DealDocument>('Deals', DealSchema);

export default Deal;
