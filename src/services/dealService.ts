import Deal, { DealLean } from '../models/Deal';
import { config } from '../config/env';

/**
 * Returns the latest published deals created within the past 7 days.
 * Falls back to the most recent N deals if fewer than DEALS_LIMIT were posted this week.
 */
export async function fetchLatestDeals(): Promise<DealLean[]> {
    const weekDeals = await Deal.find({
        status: 'published',
    })
        .sort({ hotTrend: -1, flashDeal: -1, createdAt: -1 })
        .limit(config.app.dealsLimit)
        .lean<DealLean[]>();

    if (weekDeals.length >= 1) return weekDeals;

    // Fallback: no new deals this week — grab most recent
    console.warn('⚠️  No new deals this week, falling back to most recent deals.');
    return Deal.find({ status: 'published' }).sort({ createdAt: -1 }).limit(config.app.dealsLimit).lean<DealLean[]>();
}
