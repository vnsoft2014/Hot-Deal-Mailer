import { describe, it, expect, vi, beforeEach } from 'vitest';
import nodemailer from 'nodemailer';
import { sendMail, verifyEmailConnection } from '../src/services/mailer';

// Giả lập hoàn toàn nodemailer
vi.mock('nodemailer', () => ({
    default: {
        createTransport: vi.fn().mockReturnValue({
            verify: vi.fn(),
            sendMail: vi.fn(),
        }),
    },
}));

describe('Mailer Service', () => {
    // Lấy instance transporter đã bị mock để kiểm tra lời gọi hàm
    const mockTransporter = (nodemailer.createTransport as any).mock.results[0].value;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should verify connection successfully', async () => {
        mockTransporter.verify.mockResolvedValue(true);
        
        const result = await verifyEmailConnection();
        
        expect(mockTransporter.verify).toHaveBeenCalled();
        expect(result).toBe(true);
    });

    it('should return false if verification fails', async () => {
        mockTransporter.verify.mockRejectedValue(new Error('Auth failed'));
        
        const result = await verifyEmailConnection();
        
        expect(mockTransporter.verify).toHaveBeenCalled();
        expect(result).toBe(false);
    });

    it('should call sendMail with correct parameters', async () => {
        const mailData = {
            to: 'test@example.com',
            subject: 'Test Subject',
            html: '<p>Hello</p>',
        };
        
        mockTransporter.sendMail.mockResolvedValue({ messageId: '123' });

        const result = await sendMail(mailData);

        expect(mockTransporter.sendMail).toHaveBeenCalledWith(expect.objectContaining({
            to: mailData.to,
            subject: mailData.subject,
            html: mailData.html,
        }));
        expect(result.messageId).toBe('123');
    });
});
