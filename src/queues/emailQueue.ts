import { Queue, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';
import { config } from '../config/env';

export const redisConnection = new IORedis({
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    maxRetriesPerRequest: null, // Yêu cầu của BullMQ
});

export const EMAIL_QUEUE_NAME = 'email-newsletter-queue';

export const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
    connection: redisConnection,
    defaultJobOptions: {
        attempts: 3, // Thử lại 3 lần nếu lỗi
        backoff: {
            type: 'exponential',
            delay: 5000, // Đợi 5s rồi thử lại, tăng dần
        },
        removeOnComplete: true, // Xóa job khi xong để tiết kiệm RAM Redis
        removeOnFail: 1000, // Lưu 1000 job lỗi để debug
    },
});

export const queueEvents = new QueueEvents(EMAIL_QUEUE_NAME, {
    connection: redisConnection,
});
