import { describe, it, expect } from 'vitest';
import { buildNewsletterHtml } from '../src/templates/newsletterTemplate';
import { DealLean } from '../src/models/Deal';

describe('Newsletter Template', () => {
    it('should include subscriber name in the greeting', () => {
        const name = 'John Doe';
        const deals: DealLean[] = [];
        const subject = 'Test Subject';
        
        const html = buildNewsletterHtml(name, deals, subject);
        
        expect(html).toContain('Hi <strong>John Doe</strong>');
    });

    it('should include deal description in the html', () => {
        const deals = [
            {
                shortDescription: 'Incredible Laptop Deal',
                slug: 'incredible-laptop',
                originalPrice: 1000,
                discountPrice: 800,
            }
        ] as any as DealLean[];

        const html = buildNewsletterHtml('User', deals, 'Subject');
        
        expect(html).toContain('Incredible Laptop Deal');
        expect(html).toContain('$800.00');
    });

    it('should render a badge for flash deals', () => {
        const deals = [
            {
                shortDescription: 'Flash Item',
                slug: 'flash-item',
                flashDeal: true,
                originalPrice: 100,
            }
        ] as any as DealLean[];

        const html = buildNewsletterHtml('User', deals, 'Subject');
        
        expect(html).toContain('FLASH');
    });
});
