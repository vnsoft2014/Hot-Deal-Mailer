import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runNewsletterJob } from '../src/services/newsletterJob';
import * as subscriberService from '../src/services/subscriberService';
import * as dealService from '../src/services/dealService';
import { emailQueue } from '../src/queues/emailQueue';

// Mock các dependencies
vi.mock('../src/services/subscriberService');
vi.mock('../src/services/dealService');
vi.mock('../src/queues/emailQueue', () => ({
    emailQueue: {
        add: vi.fn(),
    },
}));

describe('Newsletter Job (Enqueue)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should enqueue jobs for all subscribers', async () => {
        // Mock dữ liệu
        const mockSubscribers = [
            { name: 'User 1', email: 'user1@example.com' },
            { name: 'User 2', email: 'user2@example.com' },
        ];
        
        const mockDeals = [{ shortDescription: 'Deal 1', slug: 'deal-1' }] as any;

        // Mock subscriber cursor
        vi.mocked(subscriberService.countSubscribers).mockResolvedValue(mockSubscribers.length);
        vi.mocked(subscriberService.getSubscriberCursor).mockReturnValue({
            async *[Symbol.asyncIterator]() {
                for (const sub of mockSubscribers) {
                    yield sub;
                }
            }
        } as any);

        // Mock deal service
        vi.mocked(dealService.fetchLatestDeals).mockResolvedValue(mockDeals);

        const result = await runNewsletterJob();

        // Kiểm tra kết quả
        expect(result.total).toBe(2);
        expect(result.enqueued).toBe(2);
        
        // Kiểm tra xem đã gọi emailQueue.add đúng số lần chưa
        expect(emailQueue.add).toHaveBeenCalledTimes(2);
        
        // Kiểm tra tham số gọi hàm lần đầu
        expect(emailQueue.add).toHaveBeenNthCalledWith(1, 'email-user1@example.com', expect.objectContaining({
            recipientEmail: 'user1@example.com',
            dealsCount: 1
        }));
    });

    it('should skip if no deals are found', async () => {
        vi.mocked(subscriberService.countSubscribers).mockResolvedValue(5);
        vi.mocked(dealService.fetchLatestDeals).mockResolvedValue([]);

        const result = await runNewsletterJob();

        expect(result.enqueued).toBe(0);
        expect(result.skipped).toBe(5);
        expect(emailQueue.add).not.toHaveBeenCalled();
    });
});
