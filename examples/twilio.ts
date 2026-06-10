/**
 * Twilio usage example for @easypayment/sms-notification
 */

import { SMSNotifier, type PaymentSMSData } from '../src';

async function main() {
  // Initialize SMS notifier with Twilio
  const notifier = new SMSNotifier({
    gateway: 'twilio',
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || 'ACxxxxxxxxxxxxxxxxxx',
      authToken: process.env.TWILIO_AUTH_TOKEN || 'your-auth-token',
      phoneNumber: process.env.TWILIO_PHONE_NUMBER || '+1234567890',
      // Or use a Messaging Service SID instead:
      // messagingServiceSid: 'MGxxxxxxxxxxxxxxxxxx',
    },
    from: process.env.TWILIO_PHONE_NUMBER || '+1234567890',
    maxRetries: 3,
    retryDelay: 1000,
    debug: true,
  });

  try {
    // Verify connection
    const isValid = await notifier.verifyConnection();
    console.log('Twilio Connection:', isValid ? '✅ Valid' : '❌ Invalid');

    // Send payment success SMS
    const paymentData: PaymentSMSData = {
      transactionId: 'EP_TXN_20240115_001',
      amount: 1500.00,
      currency: 'BDT',
      customerPhone: '+8801712345678', // E.164 format required for Twilio
      customerName: 'Rahim Ahmed',
      paymentMethod: 'bKash',
      orderId: 'ORD-2024-001',
      merchantName: 'My Store',
      supportPhone: '+8801234567890',
    };

    const successResult = await notifier.sendPaymentSuccess(paymentData);
    console.log('Success SMS:', successResult.success ? '✅ Sent' : '❌ Failed', successResult);

    // Send payment failure SMS
    const failureResult = await notifier.sendPaymentFailure({
      ...paymentData,
      transactionId: 'EP_TXN_20240115_002',
      failureReason: 'Insufficient balance',
    });
    console.log('Failure SMS:', failureResult.success ? '✅ Sent' : '❌ Failed');

    // Send OTP
    const otpResult = await notifier.sendOTP('+8801712345678', '847291', 5);
    console.log('OTP SMS:', otpResult.success ? '✅ Sent' : '❌ Failed');

    // Send custom SMS
    const customResult = await notifier.sendCustomSMS({
      to: '+8801712345678',
      body: '🎉 Special offer! Get 20% off on your next payment. Use code: SAVE20',
    });
    console.log('Custom SMS:', customResult.success ? '✅ Sent' : '❌ Failed');

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
