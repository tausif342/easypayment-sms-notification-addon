/**
 * @easypayment/sms-notification
 * Gateway Factory - creates the appropriate gateway based on config
 */

import type { SMSConfig, GatewayType } from '../types';
import type { IGateway } from './IGateway';
import { TwilioGateway } from './TwilioGateway';
import { MSG91Gateway } from './MSG91Gateway';
import { BulkSMSBDGateway } from './BulkSMSBDGateway';

export class GatewayFactory {
  /**
   * Create a gateway instance based on the provided config
   */
  static create(config: SMSConfig, debug: boolean = false): IGateway {
    switch (config.gateway) {
      case 'twilio':
        if (!config.twilio) {
          throw new Error('Twilio configuration is required when gateway is "twilio"');
        }
        return new TwilioGateway(config.twilio, debug);

      case 'msg91':
        if (!config.msg91) {
          throw new Error('MSG91 configuration is required when gateway is "msg91"');
        }
        return new MSG91Gateway(config.msg91, debug);

      case 'bulksmsbd':
        if (!config.bulksmsbd) {
          throw new Error('BulkSMSBD configuration is required when gateway is "bulksmsbd"');
        }
        return new BulkSMSBDGateway(config.bulksmsbd, debug);

      default:
        throw new Error(`Unsupported gateway: "${config.gateway}". Supported gateways: twilio, msg91, bulksmsbd`);
    }
  }

  /**
   * Get a list of supported gateway types
   */
  static getSupportedGateways(): GatewayType[] {
    return ['twilio', 'msg91', 'bulksmsbd'];
  }

  /**
   * Check if a gateway type is supported
   */
  static isSupported(gateway: string): gateway is GatewayType {
    return ['twilio', 'msg91', 'bulksmsbd'].includes(gateway);
  }
}
