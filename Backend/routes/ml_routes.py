
from fastapi import APIRouter, HTTPException
from ML.recovery_model import (
    train_recovery_model,
    predict_recovery_probability
)

from services.action_service import (
    create_action,
    get_pending_actions,
    approve_action,
    reject_action
)

from services.razorpay_service import (
    create_payment_order,
    create_payment_link
)

from agents.recovery_agent import analyze_failed_payments

from agents.growth_agent import analyze_growth_opportunities

from agents.campaign_agent import generate_campaigns

from agents.retention_agent import analyze_customer_retention

from pydantic import BaseModel
from agents.orchestrator import run_nyx

from services.action_service import generate_campaign_actions

from services.action_service import execute_action

from services.razorpay_service import verify_payment_signature

router = APIRouter()

model = train_recovery_model()


@router.post("/predict-recovery")
def predict_recovery(amount: float, payment_method: str):

    probability = predict_recovery_probability(
    amount,
    payment_method,
    retry_attempts=0,
    customer_previous_successes=0,
    hour=12,
    model=model

    )

    return {
        "amount": amount,
        "payment_method": payment_method,
        "recovery_probability": probability,
        "status": "success"
    }


@router.get("/recovery-opportunities")
def recovery_opportunities():
    return analyze_failed_payments()


@router.get("/growth-opportunities")
def growth_opportunities():
    return analyze_growth_opportunities()

@router.get("/campaigns-recommendations")
def campaigns_recommendations():
    return generate_campaigns()

@router.get("/retention-analysis")
def retention_analysis():
    return analyze_customer_retention()

class MerchantGoalRequest(BaseModel):
    merchant_goal: str


@router.post("/run")
def run_nyx_analysis(request: MerchantGoalRequest):
    try:
        result = run_nyx(request.merchant_goal)
        return {
            "status": "success",
            "report": result
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@router.post("/actions")
def create_new_action(
    action_name: str,
    description: str,
    action_type: str
):
    return create_action(action_name, description, action_type)


@router.get("/actions/pending")
def pending_actions():
    return get_pending_actions()


@router.post("/actions/{action_id}/approve")
def approve_merchant_action(action_id: str):
    return approve_action(action_id)


@router.post("/actions/{action_id}/reject")
def reject_merchant_action(action_id: str):
    return reject_action(action_id)


@router.post("/actions/generate-from-campaigns")
def generate_actions_from_campaigns():
    return generate_campaign_actions()

@router.post("/actions/{action_id}/execute")
def execute_merchant_action(action_id: str):
    return execute_action(action_id)



@router.post("/razorpay/create-order")
def create_razorpay_order(amount: float):
    try:
        return create_payment_order(amount)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/razorpay/create-payment-link")
def create_razorpay_link(amount: float, description: str):
    try:
        return create_payment_link(amount, description)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


from pydantic import BaseModel


class PaymentVerificationRequest(BaseModel):
    order_id: str
    payment_id: str
    signature: str


@router.post("/razorpay/verify-payment")
def verify_razorpay_payment(data: PaymentVerificationRequest):
    result = verify_payment_signature(
        data.order_id,
        data.payment_id,
        data.signature
    )

    if result["status"] == "failed":
        raise HTTPException(
            status_code=400,
            detail="Payment verification failed"
        )

    return result