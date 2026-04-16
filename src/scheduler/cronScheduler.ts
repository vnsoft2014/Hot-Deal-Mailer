import cron, { ScheduledTask } from 'node-cron';
import { runNewsletterJob } from '../services/newsletterJob';

// Every Monday at 08:00 — Asia/Ho_Chi_Minh (ICT)
const CRON_EXPRESSION = '0 8 * * 1';
const TIMEZONE = 'Asia/Ho_Chi_Minh';

let task: ScheduledTask | null = null;

export function startScheduler(): void {
    if (task) {
        console.log('⚠️  Scheduler already running.');
        return;
    }

    if (!cron.validate(CRON_EXPRESSION)) {
        throw new Error(`Invalid cron expression: ${CRON_EXPRESSION}`);
    }

    task = cron.schedule(
        CRON_EXPRESSION,
        async () => {
            console.log(`\n🕐 [CRON] Fired at ${new Date().toISOString()}`);
            try {
                await runNewsletterJob();
            } catch (err) {
                console.error('❌ Cron job failed:', (err as Error).message);
            }
        },
        { timezone: TIMEZONE },
    );

    console.log(
        `⏰ Scheduler started — runs every Monday 08:00 ICT (${CRON_EXPRESSION} ${TIMEZONE})`,
    );
}

export function stopScheduler(): void {
    if (task) {
        task.stop();
        task = null;
        console.log('🛑 Scheduler stopped.');
    }
}
