import { countSubscribers, getSubscriberCursor } from './subscriberService';
import { fetchLatestDeals } from './dealService';
import { buildNewsletterHtml } from '../templates/newsletterTemplate';
import { config } from '../config/env';
import { emailQueue } from '../queues/emailQueue';

export interface JobResult {
    jobId: string;
    total: number;
    enqueued: number;
    skipped: number;
}

export async function runNewsletterJob(): Promise<JobResult> {
    const jobId = `job_${Date.now()}`;
    const subject = config.email.subject;

    console.log(`\n📧 [${jobId}] Newsletter job generation started — ${new Date().toISOString()}`);

    // ── 1. Count total subscribers ────────────────────
    const total = await countSubscribers();
    if (total === 0) {
        console.warn('⚠️  No subscribers found. Job aborted.');
        return { jobId, total: 0, enqueued: 0, skipped: 0 };
    }
    console.log(`👥 ${total} subscriber(s) found`);

    // ── 2. Fetch latest deals ─────────────────────────
    const deals = await fetchLatestDeals();
    if (deals.length === 0) {
        console.warn('⚠️  No deals available to send. Job aborted.');
        return { jobId, total, enqueued: 0, skipped: total };
    }
    console.log(`🏷️  ${deals.length} deal(s) included`);

    let enqueued = 0;

    // ── 3. Iterate through subscribers and push to Queue ──
    const cursor = getSubscriberCursor();
    let processedCount = 0;

    for await (const subscriber of cursor) {
        processedCount++;

        const html = buildNewsletterHtml(deals, subject);

        await emailQueue.add(`email-${subscriber.email}`, {
            jobId,
            recipientEmail: subscriber.email,
            recipientName: subscriber.name,
            subject,
            html,
            dealsCount: deals.length,
        });

        if (processedCount % 50 === 0 || processedCount === total) {
            console.log(`  📦 Enqueued: ${processedCount}/${total} subscribers`);
        }

        enqueued++;
    }

    const result: JobResult = { jobId, total, enqueued, skipped: total - enqueued };
    console.log(`\n📊 Enqueue complete — Total: ${result.total} | Enqueued: ${enqueued}\n`);

    return result;
}
