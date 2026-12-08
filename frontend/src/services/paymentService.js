import api from './api';
import { maskCredential } from '../utils/formatters';

export async function createPaymentOrder(amount) {
  const { data } = await api.post('/ml/razorpay/create-order', null, {
    params: {
      amount: Number(amount),
    },
  });

  return {
    order_id: data.order_id,
    amount: data.amount,
    currency: data.currency || 'INR',
    status: data.status,
    masked_key_id: maskCredential(data.key_id),
  };
}

export async function createPaymentLink({ amount, description }) {
  const { data } = await api.post('/ml/razorpay/create-payment-link', null, {
    params: {
      amount: Number(amount),
      description,
    },
  });

  return {
    payment_link_id: data.payment_link_id,
    short_url: data.short_url,
    status: data.status,
  };
}

export async function verifyPayment({ orderId, paymentId, signature }) {
  const { data } = await api.post('/ml/razorpay/verify-payment', {
    order_id: orderId,
    payment_id: paymentId,
    signature,
  });

  return data;
}
