import api from './api';

function assertNoServiceError(data) {
  if (data && typeof data === 'object' && !Array.isArray(data) && data.error) {
    const err = new Error(data.error);
    err.userMessage = data.error;
    throw err;
  }
  return data;
}

export async function createAction({ actionName, description, actionType }) {
  const { data } = await api.post('/ml/actions', null, {
    params: {
      action_name: actionName,
      description,
      action_type: actionType,
    },
  });
  return assertNoServiceError(data);
}

export async function getPendingActions() {
  const { data } = await api.get('/ml/actions/pending');
  return Array.isArray(data) ? data : [];
}

export async function approveAction(actionId) {
  const { data } = await api.post(
    `/ml/actions/${encodeURIComponent(actionId)}/approve`
  );
  return assertNoServiceError(data);
}

export async function rejectAction(actionId) {
  const { data } = await api.post(
    `/ml/actions/${encodeURIComponent(actionId)}/reject`
  );
  return assertNoServiceError(data);
}

export async function executeAction(actionId) {
  const { data } = await api.post(
    `/ml/actions/${encodeURIComponent(actionId)}/execute`
  );
  return assertNoServiceError(data);
}

export async function generateActionsFromCampaigns() {
  const { data } = await api.post('/ml/actions/generate-from-campaigns', null, {
    timeout: 45000,
  });
  return Array.isArray(data) ? data : [];
}
