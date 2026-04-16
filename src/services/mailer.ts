import nodemailer from 'nodemailer';
import { config } from '../config/env';

const transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: {
        user: config.email.user,
        pass: config.email.pass,
    },
});

export const verifyEmailConnection = async (): Promise<boolean> => {
    try {
        await transporter.verify();
        console.log('✅ Email SMTP Connected');
        return true;
    } catch (error) {
        console.error('❌ Email SMTP Error:', error);
        console.error('Please check your EMAIL_USER and EMAIL_PASS configuration.');
        return false;
    }
};

export const sendMail = async ({ to, subject, html }: { to: string; subject: string; html: string }) => {
    const info = await transporter.sendMail({
        from: config.email.from,
        to,
        subject,
        html,
    });
    return info;
};
