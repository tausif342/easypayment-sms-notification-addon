/**
 * @easypayment/sms-notification
 * Twilio SMS Gateway implementation
 */

import Twilio from 'twilio';
import type { TwilioConfig } from '../types';
import type { IGateway } from './IGateway';
import type { SMSMessage, SMSResult } from '../types';

export class TwilioGateway implements IGateway {
  readonly type = 'twilio' as const;
  private client: Twilio.Twilio;
  private config: TwilioConfig;
  private debug: boolean;

  constructor(config: TwilioConfig, debug: boolean = false) {
    this.config = config;
    this.debug = debug;
    this.client = Twilio(config.accountSid, config.authToken);
  }

  async send(message: SMSMessage): Promise<SMSResult> {
    try {
      const from = message.from || this.config.messagingServiceSid || this.config.phoneNumber;

      const messageOptions: Twilio.MessageCreateOptions = {
        body: message.body,
        from,
        to: message.to,
      };

      const result = await this.client.messages.create(messageOptions);

      if (this.debug) {
        console.log(`[Twilio] SMS sent: ${result.sid}, Status: ${result.status}`);
      }

      // Check for error status
      if (result.status === 'failed' || result.status === 'undelivered') {
        return {
          success: false,
          messageId: result.sid,
          error: result.errorMessage || `SMS ${result.status}`,
          gateway: this.type,
        };
      }

      return {
        success: true,
        messageId: result.sid,
        gateway: this.type,
        cost: result.price ? parseFloat(result.price) : undefined,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (this.debug) {
        console.error('[Twilio] SMS failed:', message);
      }
      return {
        success: false,
        error: message,
        gateway: this.type,
      };
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.client.api.accounts(this.config.accountSid).fetch();
      if (this.debug) {
        console.log('[Twilio] Connection verified');
      }
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (this.debug) {
        console.error('[Twilio] Connection verification failed:', message);
      }
      throw new Error(`Twilio connection failed: ${message}`);
    }
  }

  getDefaultFrom(): string {
    return this.config.messagingServiceSid || this.config.phoneNumber;
  }
}
