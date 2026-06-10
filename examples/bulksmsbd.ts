/**
 * BulkSMSBD usage example for @easypayment/sms-notification
 */

import { SMSNotifier, BulkSMSBDGateway, type PaymentSMSData } from '../src';

async function main() {
  // Initialize SMS notifier with BulkSMSBD (for Bangladesh)
  const notifier = new SMSNotifier({
    gateway: 'bulksmsbd',
    bulksmsbd: {
      apiKey: process.env.BULKSMSBD_API_KEY || 'your-api-key',
      senderId: process.env.BULKSMSBD_SENDER_ID || 'EasyPay',
      // Custom API URL if using a different BulkSMSBD endpoint:
      // apiUrl: 'https://bulksmsbd.net/api',
    },
    from: 'EasyPay',
    maxRetries: 3,
    debug: true,
  });

  try {
    // Verify connection and check balance
    const isValid = await notifier.verifyConnection();
    console.log('BulkSMSBD Connection:', isValid ? '✅ Valid' : '❌ Invalid');

    // Check account balance
    const gateway = notifier.getGateway() as BulkSMSBDGateway;
    const balance = await gateway.getBalance();
    console.log(`💰 Balance: ৳${balance.toFixed(2)}`);

    // Send payment success SMS
    const paymentData: PaymentSMSData = {
      transactionId: 'EP_TXN_20240115_001',
      amount: 1500.00,
      currency: 'BDT',
      customerPhone: '01712345678',
      customerName: 'Rahim Ahmed',
      paymentMethod: 'bKash',
      orderId: 'ORD-2024-001',
      merchantName: 'My Store',
      supportPhone: '01234567890',
    };

    const successResult = await notifier.sendPaymentSuccess(paymentData);
    console.log('Success SMS:', successResult.success ? '✅ Sent' : '❌ Failed');

    // Send payment failure SMS
    const failureResult = await notifier.sendPaymentFailure({
      ...paymentData,
      transactionId: 'EP_TXN_20240115_002',
      failureReason: 'Insufficient balance',
      paymentUrl: 'https://pay.easypayment.com/retry/EP_TXN_002',
    });
    console.log('Failure SMS:', failureResult.success ? '✅ Sent' : '❌ Failed');

    // Send OTP
    const otpResult = await notifier.sendOTP('01712345678', '847291', 5);
    console.log('OTP SMS:', otpResult.success ? '✅ Sent' : '❌ Failed');

    // Check if a number is active
    const numberStatus = await gateway.checkNumber('01712345678');
    console.log('Number status:', numberStatus);

    // Send Bengali SMS (unicode)
    const bengaliResult = await notifier.sendCustomSMS({
      to: '01712345678',
      body: 'আপনার পেমেন্ট ৳১,৫০০.০০ সফল হয়েছে। ধন্যবাদ! - Easy Payment',
      unicode: true,
    });
    console.log('Bengali SMS:', bengaliResult.success ? '✅ Sent' : '❌ Failed');

    // Send using a custom template
    const templateResult = await notifier.sendFromTemplate(
      'Dear {{name}}, your order {{orderId}} of {{amount}} has been confirmed. Track: {{url}}',
      {
        name: 'Rahim',
        orderId: 'ORD-2024-001',
        amount: '৳1,500.00',
        url: 'https://mystore.com/track/ORD-001',
      },
      '01712345678'
    );
    console.log('Template SMS:', templateResult.success ? '✅ Sent' : '❌ Failed');

  } catch (error) {
    console.error('Error:', error);
  }
}

main();
