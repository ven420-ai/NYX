
import pandas as pd

from services.revenue_service import load_transactions


def analyze_growth_opportunities():

    df = load_transactions()

    successful = df[df["status"] == "success"].copy()

    opportunities = []

    # 1. Analyze payment method performance
    payment_analysis = df.groupby("payment_method").agg(
        total_transactions=("transaction_id", "count"),
        successful_payments=("status", lambda x: (x == "success").sum()),
        total_revenue=("amount", lambda x: x[df.loc[x.index, "status"] == "success"].sum())
    )

    payment_analysis["success_rate"] = (
        payment_analysis["successful_payments"]
        / payment_analysis["total_transactions"] * 100
    )

    best_method = payment_analysis["success_rate"].idxmax()

    opportunities.append({
        "type": "Payment Optimization",
        "opportunity": f"{best_method} has the highest payment success rate.",
        "success_rate": round(float(payment_analysis.loc[best_method, "success_rate"]), 2)
    })


    # 2. Identify high-value customers
    customer_revenue = successful.groupby("customer_id")["amount"].sum()

    high_value_customers = customer_revenue[
        customer_revenue >= customer_revenue.quantile(0.90)
    ]

    opportunities.append({
        "type": "Customer Growth",
        "opportunity": "Focus retention and upselling on top 10% revenue-generating customers.",
        "high_value_customer_count": int(len(high_value_customers)),
        "revenue_from_high_value_customers": round(
            float(high_value_customers.sum()), 2
        )
    })


    # 3. Analyze average order value
    average_order_value = successful["amount"].mean()

    opportunities.append({
        "type": "Revenue Optimization",
        "opportunity": "Increase average order value through product bundles and upselling.",
        "current_average_order_value": round(float(average_order_value), 2)
    })

    # 4. Analyze daily revenue trend
    successful = successful.copy()

    successful["timestamp"] = pd.to_datetime(
    successful["timestamp"]
)

    daily_revenue = successful.groupby(
    successful["timestamp"].dt.date
    )["amount"].sum()

    if len(daily_revenue) >= 2:

        first_half = daily_revenue.iloc[:len(daily_revenue)//2].mean()
        second_half = daily_revenue.iloc[len(daily_revenue)//2:].mean()

        trend = (
            "Growing" if second_half > first_half
            else "Declining"
        )

        opportunities.append({
            "type": "Revenue Trend",
            "opportunity": f"Revenue trend is {trend}.",
            "average_daily_revenue_first_period": round(float(first_half), 2),
            "average_daily_revenue_second_period": round(float(second_half), 2)
        })

    return opportunities
