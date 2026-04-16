/**
 * Manual trigger — run with:
 *   npm run send-now
 *
 * Useful for testing without waiting for the cron schedule.
 */
import '../config/env';
import { connectDB, disconnectDB } from '../config/database';
import { verifyEmailConnection } from '../services/mailer';
import { runNewsletterJob } from '../services/newsletterJob';
import { redisConnection } from '../queues/emailQueue';


async function main(): Promise<void> {
    console.log('🚀 Manual newsletter send triggered\n');

    await connectDB();

    const emailOk = await verifyEmailConnection();
    if (!emailOk) {
        console.error('Cannot proceed — email service unavailable.');
        process.exit(1);
    }

    const result = await runNewsletterJob();

    console.log('Result:', JSON.stringify(result, null, 2));
    console.log('\n💡 Jobs have been added to the queue.');
    console.log('   Make sure a worker is running (`npm run dev`) to process them.');


    await disconnectDB();
    await redisConnection.quit();
    process.exit(0);
}

main().catch((err) => {
    console.error('Error:', err);
    process.exit(1);
});
