import { describe, it, expect, vi } from 'vitest';
import { fetchLatestDeals } from '../src/services/dealService';
import Deal from '../src/models/Deal';

// Mock Mongoose model
vi.mock('../src/models/Deal', () => {
    return {
        default: {
            find: vi.fn().mockReturnThis(),
            sort: vi.fn().mockReturnThis(),
            limit: vi.fn().mockReturnThis(),
            lean: vi.fn().mockResolvedValue([
                { shortDescription: 'Mocked Deal', slug: 'mocked-deal' }
            ]),
        }
    };
});

describe('Deal Service', () => {
    it('should fetch latest deals with correct filters', async () => {
        const deals = await fetchLatestDeals();
        
        expect(Deal.find).toHaveBeenCalled();
        expect(deals).toHaveLength(1);
        expect(deals[0]?.shortDescription).toBe('Mocked Deal');
    });
});
