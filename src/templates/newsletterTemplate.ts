import { DealLean } from '../models/Deal';
import { config } from '../config/env';

function formatPrice(price?: number): string {
    if (price == null) return '';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
}

function dealCard(deal: DealLean): string {
    const dealUrl = `${config.app.url}/deals/deal-detail/${deal.slug}-${deal._id}`;
    const dealImage = `${config.app.url}${deal.image}`;

    const imageTag = deal.image
        ? `<img src="${dealImage}" alt="${deal.shortDescription}" style="width:100%;height:180px;object-fit:cover;display:block;border-radius:8px 8px 0 0;" />`
        : `<div style="width:100%;height:60px;background:#e0e7ff;border-radius:8px 8px 0 0;display:flex;align-items:center;justify-content:center;font-size:28px;">🏷️</div>`;

    let label = '';
    let badgeStyles = '';

    const now = new Date();
    let daysRemaining: number | null = null;
    if (deal.expireAt && !deal.disableExpireAt) {
        const diffTime = new Date(deal.expireAt).getTime() - now.getTime();
        daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    }

    if (deal.flashDeal) {
        label = 'Flash Deal';
        badgeStyles = 'background:#f3e8ff;color:#7e22ce;';
    } else if (deal.coupon) {
        label = 'Coupon';
        badgeStyles = 'background:#dbeafe;color:#1d4ed8;';
    } else if (deal.clearance) {
        label = 'Clearance';
        badgeStyles = 'background:#fee2e2;color:#b91c1c;';
    } else if (daysRemaining !== null) {
        if (daysRemaining > 0) {
            label = `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} left`;
            badgeStyles = 'background:#dcfce7;color:#15803d;';
        } else {
            label = 'Expires today';
            badgeStyles = 'background:#ffedd5;color:#c2410c;';
        }
    }

    const badge = label
        ? `<span style="${badgeStyles}font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;text-transform:uppercase;display:inline-block;margin-bottom:4px;">${label}</span>`
        : '';

    const hasDiscount =
        deal.discountPrice != null &&
        deal.discountPrice > 0 &&
        deal.originalPrice != null &&
        deal.discountPrice < deal.originalPrice;

    let priceContent = '';
    if (deal.originalPrice != null) {
        if (!hasDiscount) {
            priceContent = `<span style="color:#dc2626;font-weight:700;font-size:18px;">${formatPrice(deal.originalPrice)}</span>`;
        } else {
            priceContent = `
              <span style="color:#dc2626;font-weight:700;font-size:18px;">${formatPrice(deal.discountPrice!)}</span>
              <span style="color:#9ca3af;text-decoration:line-through;font-size:13px;margin-left:8px;">${formatPrice(deal.originalPrice)}</span>
              ${deal.percentageOff ? `<span style="color:#16a34a;background:#dcfce7;font-weight:600;font-size:12px;padding:2px 6px;border-radius:4px;margin-left:8px;vertical-align:middle;display:inline-block;">${deal.percentageOff}</span>` : ''}`;
        }
    }

    const priceBlock = priceContent
        ? `<div style="margin:10px 0 4px;font-family:Arial,sans-serif;min-height:28px;">${priceContent}</div>`
        : '';

    return `
    <td style="width:48%;vertical-align:top;padding:8px;">
      <div style="background:#fff;border-radius:10px;border:1px solid #e5e7eb;overflow:hidden;">
        ${imageTag}
        <div style="padding:14px 16px 18px;">
          ${badge}
          <p style="margin:8px 0 4px;font-size:14px;font-weight:600;color:#111827;line-height:1.4;">${deal.shortDescription}</p>
          ${priceBlock}
          <a href="${dealUrl}" style="display:inline-block;margin-top:14px;background:#4f46e5;color:#fff;text-decoration:none;font-size:13px;font-weight:600;padding:9px 20px;border-radius:6px;">Get Deal →</a>
        </div>
      </div>
    </td>`;
}

function dealRows(deals: DealLean[]): string {
    const rows: string[] = [];
    for (let i = 0; i < deals.length; i += 2) {
        const left = dealCard(deals[i]!);
        const right = deals[i + 1] ? dealCard(deals[i + 1]!) : '<td style="width:48%;"></td>';
        rows.push(`<tr>${left}${right}</tr>`);
    }
    return rows.join('\n');
}

export function buildNewsletterHtml(deals: DealLean[], subject: string): string {
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const displayName = 'Subscriber';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:30px 0;">
    <tr><td align="center">
      <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);border-radius:12px 12px 0 0;padding:32px 40px;">
            <h1 style="margin:0;color:#fff;font-size:26px;font-weight:800;">🏷️ ${subject}</h1>
            <p style="margin:8px 0 0;color:rgba(255,255,255,0.75);font-size:14px;">${today}</p>
          </td>
        </tr>

        <!-- Greeting -->
        <tr>
          <td style="background:#fff;padding:28px 40px 10px;">
            <p style="margin:0 0 12px;font-size:16px;color:#374151;">
              Hi <strong>${displayName}</strong> 👋
            </p>
            <p style="margin:0;font-size:14px;color:#6b7280;line-height:1.6;">
              Here are the <strong>${deals.length} best deals</strong> we've handpicked for you this week.
              Don't wait — some of these expire soon!
            </p>
          </td>
        </tr>

        <!-- Deals grid -->
        <tr>
          <td style="background:#fff;padding:20px 32px 28px;">
            <table width="100%" cellpadding="0" cellspacing="12">
              ${dealRows(deals)}
            </table>
          </td>
        </tr>

        <!-- CTA -->
        <tr>
          <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
            <p style="margin:0 0 14px;font-size:14px;color:#6b7280;">Want to see all deals?</p>
            <a href="${config.app.url}/deals"
               style="background:#4f46e5;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 30px;border-radius:8px;display:inline-block;">
              Browse All Deals →
            </a>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f3f4f6;border-radius:0 0 12px 12px;padding:20px 40px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">
              You're receiving this because you subscribed to our deal newsletter.<br/>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
