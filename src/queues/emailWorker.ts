import { Worker, Job } from 'bullmq';
import { redisConnection, EMAIL_QUEUE_NAME } from './emailQueue';
import { sendMail } from '../services/mailer';
import EmailLog from '../models/EmailLog';
import { DealLean } from '../models/Deal';

interface EmailJobData {
    jobId: string;
    recipientEmail: string;
    recipientName: string;
    subject: string;
    html: string;
    dealsCount: number;
}

export const emailWorker = new Worker(
    EMAIL_QUEUE_NAME,
    async (job: Job<EmailJobData>) => {
        const { jobId, recipientEmail, subject, html, dealsCount } = job.data;

        try {
            await sendMail({ to: recipientEmail, subject, html });

            // Lưu log thành công
            await EmailLog.create({
                jobId,
                recipient: recipientEmail,
                subject,
                status: 'sent',
                dealsIncluded: dealsCount,
            });

            return { success: true };
        } catch (error) {
            const message = (error as Error).message;
            
            // Lưu log thất bại
            await EmailLog.create({
                jobId,
                recipient: recipientEmail,
                subject,
                status: 'failed',
                error: message,
                dealsIncluded: dealsCount,
            });

            throw error; // Quăng lỗi để BullMQ thực hiện retry
        }
    },
    {
        connection: redisConnection,
        concurrency: 5, // Gửi tối đa 5 email cùng lúc
        limiter: {
            max: 10,
            duration: 1000, // Giới hạn 10 jobs mỗi giây (rate limit)
        },
    }
);

emailWorker.on('completed', (job) => {
    // console.log(`Job ${job.id} completed`);
});

emailWorker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed: ${err.message}`);
});
