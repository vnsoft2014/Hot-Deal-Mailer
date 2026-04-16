import './config/env'; // validates env vars early
import { connectDB } from './config/database';
import { verifyEmailConnection } from './services/mailer';
import { startScheduler } from './scheduler/cronScheduler';
import './queues/emailWorker'; // Quan trọng: Import để khởi chạy Worker process


async function bootstrap(): Promise<void> {
    console.log('🚀 Deal Mailer starting...\n');

    await connectDB();
    await verifyEmailConnection();
    startScheduler();

    console.log('\n✅ Deal Mailer is running. Waiting for scheduled jobs...');
    console.log('   Tip: run `npm run send-now` to trigger a manual send.\n');
}

bootstrap().catch((err) => {
    console.error('Fatal error during startup:', err);
    process.exit(1);
});
