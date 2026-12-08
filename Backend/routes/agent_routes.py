
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from agents.orchestrator import run_nyx

router = APIRouter()


class MerchantRequest(BaseModel):
    merchant_goal: str


@router.post("/run")
def execute_nyx(request: MerchantRequest):

    try:
        result = run_nyx(request.merchant_goal)

        return {
            "status": "success",
            "message": "NYX analysis completed",
            "report": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="NYX agent execution failed"
        )
