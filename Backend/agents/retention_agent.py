
import pandas as pd

from services.revenue_service import load_transactions


def analyze_customer_retention():

    df = load_transactions()

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    successful = df[df["status"] == "success"].copy()

    if successful.empty:
        return {
            "message": "No successful transactions available for retention analysis."
        }

    # Customer-level metrics
    customer_metrics = successful.groupby("customer_id").agg(
        total_orders=("transaction_id", "count"),
        total_spent=("amount", "sum"),
        last_purchase=("timestamp", "max"),
        average_order_value=("amount", "mean")
    ).reset_index()

    # Calculate recency
    reference_date = df["timestamp"].max()

    customer_metrics["days_since_last_purchase"] = (
        reference_date - customer_metrics["last_purchase"]
    ).dt.days

    # Identify potentially inactive customers
    at_risk = customer_metrics[
        customer_metrics["days_since_last_purchase"] >= 30
    ]

    # Identify loyal customers
    loyal = customer_metrics[
        (customer_metrics["total_orders"] >= 5)
        & (customer_metrics["days_since_last_purchase"] < 30)
    ]

    # Identify high-value customers
    high_value_threshold = customer_metrics["total_spent"].quantile(0.90)

    high_value = customer_metrics[
        customer_metrics["total_spent"] >= high_value_threshold
    ]

    return {
        "total_paying_customers": int(len(customer_metrics)),

        "potential_churn_risk": {
            "customer_count": int(len(at_risk)),
            "customer_ids": at_risk["customer_id"].head(20).tolist(),
            "description": (
                "Customers who have not purchased in 30 or more days."
            )
        },

        "loyal_customers": {
            "customer_count": int(len(loyal)),
            "customer_ids": loyal["customer_id"].head(20).tolist(),
            "description": (
                "Customers with at least 5 successful purchases "
                "and a purchase within the last 30 days."
            )
        },

        "high_value_customers": {
            "customer_count": int(len(high_value)),
            "revenue_threshold": round(float(high_value_threshold), 2),
            "description": (
                "Customers whose total spending is at or above "
                "the 90th percentile."
            )
        }
    }
