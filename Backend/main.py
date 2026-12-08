
from fastapi import FastAPI

from routes.ml_routes import router as ml_router

from routes.agent_routes import router as agent_router


from services.revenue_service import (
    get_revenue_overview,
    get_top_customers,
    get_payment_method_analysis,
    get_daily_revenue,
    get_customer_metrics
)

app = FastAPI(
    title="NYX",
    description="AI-Native Merchant Operating System"
)


@app.get("/")
def home():
    return {
        "name": "NYX",
        "message": "AI Merchant Operating System is running!",
        "status": "healthy"
    }


@app.get("/analytics/revenue")
def revenue_analytics():
    return get_revenue_overview()


@app.get("/analytics/top-customers")
def top_customers():
    return get_top_customers()


@app.get("/analytics/payment-methods")
def payment_methods():
    return get_payment_method_analysis()


@app.get("/analytics/daily-revenue")
def daily_revenue():
    return get_daily_revenue()


@app.get("/analytics/customer-metrics")
def customer_metrics():
    return get_customer_metrics()

app.include_router(
    agent_router,
    prefix="/agents",
    tags=["AI Agents"]
)

app.include_router(ml_router, prefix="/ml", tags=["ML"])