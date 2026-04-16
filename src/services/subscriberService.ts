import Subscriber, { SubscriberDocument } from '../models/Subscriber';

export interface SubscriberInfo {
    name: string;
    email: string;
}

/**
 * Fetch all subscribers (no isActive flag in this schema — fetch all).
 */
export async function fetchAllSubscribers(): Promise<SubscriberInfo[]> {
    const subscribers = await Subscriber.find({})
        .select('name email')
        .sort({ subscribedAt: 1 })
        .lean<Pick<SubscriberDocument, 'name' | 'email'>[]>();

    return subscribers.map((s) => ({ name: s.name, email: s.email }));
}

/**
 * Lấy cursor để duyệt từng subscriber, tránh load toàn bộ vào RAM (tối ưu cho lượng sub lớn).
 */
export function getSubscriberCursor() {
    return Subscriber.find({})
        .select('name email')
        .sort({ subscribedAt: 1 })
        .lean()
        .cursor();
}

export async function countSubscribers(): Promise<number> {
    return Subscriber.countDocuments({});
}
