/**
 * @easypayment/sms-notification
 * Pre-built SMS templates for payment notifications
 */

import type { PaymentSMSData } from '../types';

/**
 * Format currency for SMS (compact)
 */
function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    BDT: '৳',
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
  };
  return `${symbols[currency] || currency}${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}

export const templates = {
  /**
   * Payment success SMS template
   */
  success: (data: PaymentSMSData): string => {
    const parts = [
      `✅ Payment Successful!`,
      `Txn: ${data.transactionId}`,
      `Amt: ${formatCurrency(data.amount, data.currency)}`,
    ];
    if (data.paymentMethod) parts.push(`Via: ${data.paymentMethod}`);
    if (data.merchantName) parts.push(`From: ${data.merchantName}`);
    if (data.orderId) parts.push(`Order: ${data.orderId}`);
    if (data.supportPhone) parts.push(`Support: ${data.supportPhone}`);
    return parts.join('\n');
  },

  /**
   * Payment failure SMS template
   */
  failure: (data: PaymentSMSData): string => {
    const parts = [
      `❌ Payment Failed!`,
      `Txn: ${data.transactionId}`,
      `Amt: ${formatCurrency(data.amount, data.currency)}`,
    ];
    if (data.failureReason) parts.push(`Reason: ${data.failureReason}`);
    if (data.paymentUrl) parts.push(`Retry: ${data.paymentUrl}`);
    if (data.supportPhone) parts.push(`Support: ${data.supportPhone}`);
    return parts.join('\n');
  },

  /**
   * Payment pending SMS template
   */
  pending: (data: PaymentSMSData): string => {
    const parts = [
      `⏳ Payment Pending`,
      `Txn: ${data.transactionId}`,
      `Amt: ${formatCurrency(data.amount, data.currency)}`,
      `We'll notify you once confirmed.`,
    ];
    if (data.supportPhone) parts.push(`Support: ${data.supportPhone}`);
    return parts.join('\n');
  },

  /**
   * Refund notification SMS template
   */
  refund: (data: PaymentSMSData): string => {
    const parts = [
      `↩️ Refund Processed`,
      `Txn: ${data.transactionId}`,
      `Refund: ${formatCurrency(data.refundAmount || 0, data.currency)}`,
      `May take 3-7 business days.`,
    ];
    if (data.supportPhone) parts.push(`Support: ${data.supportPhone}`);
    return parts.join('\n');
  },

  /**
   * OTP verification SMS template
   */
  otp: (data: PaymentSMSData): string => {
    const expiry = data.otpExpiryMinutes || 5;
    return [
      `🔐 Your Easy Payment verification code is: ${data.otpCode}`,
      `Valid for ${expiry} minutes. Do not share this code.`,
    ].join('\n');
  },

  /**
   * Custom template with placeholders
   */
  custom: (template: string, data: Record<string, string | number>): string => {
    let result = template;
    for (const [key, value] of Object.entries(data)) {
      result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value));
    }
    return result;
  },
};
