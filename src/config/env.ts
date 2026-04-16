import dotenv from 'dotenv';

dotenv.config();

export const config = {
    app: {
        url: process.env.APP_URL || 'https://savesmoney.net',
        dealsLimit: parseInt(process.env.DEALS_LIMIT || '10', 10),
    },
    email: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        secure: process.env.EMAIL_SECURE === 'true',
        user: process.env.EMAIL_USER || '',
        pass: process.env.EMAIL_PASS || '',
        subject: process.env.EMAIL_SUBJECT || 'Weekly Hot Deals - SavesMoney',
        from: process.env.EMAIL_FROM || '"SavesMoney" <no-reply@savesmoney.net>',
    },
    db: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/savesmoney',
    },
    redis: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
    },
};
