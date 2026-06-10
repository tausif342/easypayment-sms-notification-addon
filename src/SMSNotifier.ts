/**
 * @easypayment/sms-notification
 * Main SMSNotifier class
 */

import { GatewayFactory } from './gateways/GatewayFactory';
import type { IGateway } from './gateways/IGateway';
import { templates } from './templates';
import type { SMSConfig, SMSResult, PaymentSMSData, SMSMessage } from './types';

export class SMSNotifier {
  private gateway: IGateway;
  private config: SMSConfig;
  private maxRetries: number;
  private retryDelay: number;
  private debug: boolean;

  constructor(config: SMSConfig) {
    this.config = config;
    this.maxRetries = config.maxRetries ?? 3;
    this.retryDelay = config.retryDelay ?? 1000;
    this.debug = config.debug ?? false;

    // Create the appropriate gateway
    this.gateway = GatewayFactory.create(config, this.debug);
  }

  /**
   * Send payment success SMS
   */
  async sendPaymentSuccess(data: PaymentSMSData): Promise<SMSResult> {
    const body = templates.success(data);
    return this.sendWithRetry({
      to: data.customerPhone,
      body,
      from: this.config.from,
    });
  }

  /**
   * Send payment failure SMS
   */
  async sendPaymentFailure(data: PaymentSMSData): Promise<SMSResult> {
    const body = templates.failure(data);
    return this.sendWithRetry({
      to: data.customerPhone,
      body,
      from: this.config.from,
    });
  }

  /**
   * Send OTP verification SMS
   */
  async sendOTP(phone: string, otp: string, expiryMinutes: number = 5): Promise<SMSResult> {
    const body = templates.otp({
      transactionId: '',
      amount: 0,
      currency: '',
      customerPhone: phone,
      otpCode: otp,
      otpExpiryMinutes: expiryMinutes,
    });

    return this.sendWithRetry({
      to: phone,
      body,
      from: this.config.from,
    });
  }

  /**
   * Send custom SMS
   */
  async sendCustomSMS(message: SMSMessage): Promise<SMSResult> {
    return this.sendWithRetry({
      ...message,
      from: message.from || this.config.from,
    });
  }

  /**
   * Send SMS using a custom template
   */
  async sendFromTemplate(
    template: string,
    data: Record<string, string | number>,
    to: string
  ): Promise<SMSResult> {
    const body = templates.custom(template, data);
    return this.sendWithRetry({
      to,
      body,
      from: this.config.from,
    });
  }

  /**
   * Send refund notification SMS
   */
  async sendRefundNotification(data: PaymentSMSData): Promise<SMSResult> {
    const body = templates.refund(data);
    return this.sendWithRetry({
      to: data.customerPhone,
      body,
      from: this.config.from,
    });
  }

  /**
   * Send payment pending SMS
   */
  async sendPaymentPending(data: PaymentSMSData): Promise<SMSResult> {
    const body = templates.pending(data);
    return this.sendWithRetry({
      to: data.customerPhone,
      body,
      from: this.config.from,
    });
  }

  /**
   * Verify gateway connection
   */
  async verifyConnection(): Promise<boolean> {
    return this.gateway.verifyConnection();
  }

  /**
   * Get the underlying gateway instance
   */
  getGateway(): IGateway {
    return this.gateway;
  }

  /**
   * Send SMS with retry logic
   */
  private async sendWithRetry(message: SMSMessage): Promise<SMSResult> {
    let lastResult: SMSResult | null = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const result = await this.gateway.send(message);

      if (result.success) {
        return { ...result, retryCount: attempt };
      }

      lastResult = result;

      // Don't retry on auth/credential errors
      if (
        result.error?.includes('Invalid') ||
        result.error?.includes('Authentication') ||
        result.error?.includes('Unauthorized') ||
        result.error?.includes('Invalid API key')
      ) {
        break;
      }

      // Don't retry on invalid number errors
      if (result.error?.includes('Invalid number') || result.error?.includes('number format')) {
        break;
      }

      // Exponential backoff before retry
      if (attempt < this.maxRetries) {
        const delay = this.retryDelay * Math.pow(2, attempt);
        if (this.debug) {
          console.warn(`[SMS] Retry ${attempt + 1}/${this.maxRetries} in ${delay}ms: ${result.error}`);
        }
        await this.sleep(delay);
      }
    }

    return {
      ...lastResult!,
      retryCount: this.maxRetries,
    };
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
