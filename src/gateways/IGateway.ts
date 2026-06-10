/**
 * @easypayment/sms-notification
 * Gateway interface - all SMS gateways must implement this
 */

import type { SMSMessage, SMSResult, GatewayType } from '../types';

export interface IGateway {
  /** Gateway type identifier */
  readonly type: GatewayType;

  /**
   * Send an SMS message
   */
  send(message: SMSMessage): Promise<SMSResult>;

  /**
   * Verify the gateway connection/credentials
   */
  verifyConnection(): Promise<boolean>;

  /**
   * Get the default sender ID for this gateway
   */
  getDefaultFrom(): string;
}
