import api from './api';

export async function predictRecovery({ amount, paymentMethod }) {
  const { data } = await api.post('/ml/predict-recovery', null, {
    params: {
      amount: Number(amount),
      payment_method: paymentMethod,
    },
  });
  return data;
}

export async function getRecoveryOpportunities() {
  const { data } = await api.get('/ml/recovery-opportunities', { timeout: 45000 });
  return Array.isArray(data) ? data : [];
}

export async function getGrowthOpportunities() {
  const { data } = await api.get('/ml/growth-opportunities');
  return Array.isArray(data) ? data : [];
}

export async function getCampaignRecommendations() {
  const { data } = await api.get('/ml/campaigns-recommendations', { timeout: 45000 });
  return Array.isArray(data) ? data : [];
}

export async function getRetentionAnalysis() {
  const { data } = await api.get('/ml/retention-analysis');
  return data;
}

export async function runMlOrchestration(merchantGoal) {
  const { data } = await api.post(
    '/ml/run',
    { merchant_goal: merchantGoal },
    { timeout: 120000 }
  );
  return data;
}
