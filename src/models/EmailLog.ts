import mongoose, { Document, Model, Schema } from 'mongoose';

export interface EmailLogDocument extends Document {
  jobId: string;
  recipient: string;
  subject: string;
  status: 'sent' | 'failed';
  dealsIncluded: number;
  error?: string;
  createdAt: Date;
}

const EmailLogSchema = new Schema<EmailLogDocument>(
  {
    jobId: { type: String, required: true },
    recipient: { type: String, required: true },
    subject: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed'], required: true },
    dealsIncluded: { type: Number, required: true },
    error: { type: String },
  },
  { timestamps: true }
);

const EmailLog: Model<EmailLogDocument> =
  mongoose.models.EmailLog || mongoose.model<EmailLogDocument>('EmailLog', EmailLogSchema);

export default EmailLog;
