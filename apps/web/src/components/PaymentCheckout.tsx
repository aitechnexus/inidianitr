'use client';

import { useState } from 'react';

interface PaymentCheckoutProps {
  filingId: string;
  amount: number;
  serviceName: string;
  onPaymentSuccess: (paymentId: string) => void;
  onPaymentError: (error: string) => void;
}

export default function PaymentCheckout({
  filingId,
  amount,
  serviceName,
  onPaymentSuccess,
  onPaymentError
}: PaymentCheckoutProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // Call Stripe API to create payment intent
      const response = await fetch('/api/payments/create-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filing_id: filingId,
          amount: amount,
          currency: 'INR',
          payment_method: paymentMethod,
        }),
      });

      if (!response.ok) {
        throw new Error('Payment initialization failed');
      }

      const data = await response.json();

      // Redirect to Stripe Checkout
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        onPaymentSuccess(data.payment_id);
      }
    } catch (error) {
      onPaymentError(error instanceof Error ? error.message : 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const gst = Math.round(amount * 0.18); // 18% GST
  const totalAmount = amount + gst;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg p-6">
        <h2 className="text-3xl font-bold mb-2">Payment Checkout</h2>
        <p className="text-sm opacity-90">
          Complete your payment to proceed with filing
        </p>
      </div>

      {/* Order Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h3>

        <div className="space-y-3 pb-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">{serviceName}</span>
            <span className="font-semibold text-gray-900">₹{amount.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">GST (18%)</span>
            <span className="text-gray-700">₹{gst.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4">
          <span className="text-lg font-bold text-gray-900">Total Amount</span>
          <span className="text-3xl font-bold text-green-600">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Payment Method</h3>

        <div className="space-y-3">
          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="payment_method"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center mb-1">
                <svg className="w-6 h-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <p className="font-medium text-gray-900">Credit/Debit Card</p>
              </div>
              <p className="text-sm text-gray-600">Visa, Mastercard, RuPay</p>
            </div>
            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">Instant</span>
          </label>

          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="payment_method"
              value="upi"
              checked={paymentMethod === 'upi'}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center mb-1">
                <svg className="w-6 h-6 text-purple-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <p className="font-medium text-gray-900">UPI</p>
              </div>
              <p className="text-sm text-gray-600">Google Pay, PhonePe, Paytm, BHIM</p>
            </div>
            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">Instant</span>
          </label>

          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="payment_method"
              value="netbanking"
              checked={paymentMethod === 'netbanking'}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <div className="flex items-center mb-1">
                <svg className="w-6 h-6 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <p className="font-medium text-gray-900">Net Banking</p>
              </div>
              <p className="text-sm text-gray-600">All major Indian banks</p>
            </div>
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">Secure</span>
          </label>
        </div>
      </div>

      {/* Security Badge */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-600 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Secure Payment</span>
          </div>
          <div className="flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>SSL Encrypted</span>
          </div>
          <div className="flex items-center">
            <svg className="w-5 h-5 text-purple-600 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>PCI DSS Compliant</span>
          </div>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <label className="flex items-start cursor-pointer">
          <input
            type="checkbox"
            className="mt-1 mr-3 h-4 w-4"
            required
          />
          <span className="text-sm text-blue-900">
            I agree to the <a href="/terms" className="underline font-medium">Terms & Conditions</a> and <a href="/privacy" className="underline font-medium">Privacy Policy</a>. The payment is non-refundable after service completion.
          </span>
        </label>
      </div>

      {/* Payment Button */}
      <button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full px-8 py-4 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-bold text-lg transition-all shadow-lg"
      >
        {isProcessing ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </span>
        ) : (
          `Pay ₹${totalAmount.toLocaleString('en-IN')}`
        )}
      </button>

      {/* Info */}
      <div className="text-center text-sm text-gray-600">
        <p>Powered by <strong>Stripe</strong> • Secure & Trusted Payment Gateway</p>
        <p className="mt-1">You will be redirected to complete the payment</p>
      </div>
    </div>
  );
}

