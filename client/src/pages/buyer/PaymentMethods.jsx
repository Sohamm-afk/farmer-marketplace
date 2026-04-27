import { motion } from 'framer-motion';
import { CreditCard, Plus, Shield, CheckCircle } from 'lucide-react';

const methods = [
  { type: 'UPI', label: 'UPI', detail: 'Pay via any UPI app', icon: '📱', supported: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'] },
  { type: 'Card', label: 'Debit/Credit Card', detail: 'Visa, Mastercard, RuPay', icon: '💳', supported: ['Visa', 'Mastercard', 'RuPay', 'Amex'] },
  { type: 'NetBanking', label: 'Net Banking', detail: 'All major banks supported', icon: '🏦', supported: ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak'] },
  { type: 'Wallet', label: 'Wallets', detail: 'Digital wallets', icon: '👛', supported: ['Paytm', 'MobiKwik', 'Freecharge'] },
];

export default function PaymentMethods() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Payment Methods</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your payment preferences</p>
      </div>

      {/* Razorpay badge */}
      <div className="bg-green-700 rounded-2xl p-5 flex items-center gap-4 text-white">
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="font-bold text-base">Powered by Razorpay</p>
          <p className="text-green-200 text-sm mt-0.5">All payments are 100% secure and encrypted</p>
        </div>
        <CheckCircle className="w-6 h-6 text-green-300 ml-auto" />
      </div>

      {/* Payment methods grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {methods.map((method, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-green-100 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-2xl">
                {method.icon}
              </div>
              <div>
                <p className="font-bold text-white text-sm">{method.label}</p>
                <p className="text-gray-500 text-xs">{method.detail}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {method.supported.map(s => (
                <span key={s} className="bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-green-100">
                  {s}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-700 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-white text-sm">Security Information</p>
            <p className="text-gray-500 text-sm mt-1 leading-relaxed">
              We never store your payment information. All transactions are processed securely through Razorpay's PCI DSS compliant payment gateway. Your data is encrypted with 256-bit SSL.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
