
import pandas as pd

DATA_PATH = "data/transactions.csv"


def load_transactions():
    return pd.read_csv(DATA_PATH)


def get_revenue_overview():
    df = load_transactions()

    successful = df[df["status"] == "success"]
    failed = df[df["status"] == "failed"]
    abandoned = df[df["status"] == "abandoned"]

    total_revenue = successful["amount"].sum()
    total_transactions = len(df)

    success_rate = (
        len(successful) / total_transactions * 100
        if total_transactions else 0
    )

    return {
        "total_transactions": total_transactions,
        "successful_payments": len(successful),
        "failed_payments": len(failed),
        "abandoned_payments": len(abandoned),
        "total_revenue": round(float(total_revenue), 2),
        "success_rate": round(float(success_rate), 2),
        "failed_revenue": round(float(failed["amount"].sum()), 2),
        "abandoned_revenue": round(float(abandoned["amount"].sum()), 2),
        "potential_recovery": round(
            float(failed["amount"].sum() + abandoned["amount"].sum()), 2
        )
    }


def get_top_customers(limit=10):
    df = load_transactions()

    successful = df[df["status"] == "success"]

    customers = (
        successful.groupby("customer_id")["amount"]
        .sum()
        .sort_values(ascending=False)
        .head(limit)
    )

    return [
        {
            "customer_id": customer,
            "total_spent": round(float(amount), 2)
        }
        for customer, amount in customers.items()
    ]


def get_payment_method_analysis():
    df = load_transactions()

    result = df.groupby(["payment_method", "status"]).size().unstack(fill_value=0)

    return result.to_dict()


def get_daily_revenue():
    df = load_transactions()

    df["timestamp"] = pd.to_datetime(df["timestamp"])

    successful = df[df["status"] == "success"].copy()

    successful["date"] = successful["timestamp"].dt.date

    daily_revenue = (
        successful.groupby("date")["amount"]
        .sum()
        .reset_index()
    )

    return [
        {
            "date": str(row["date"]),
            "revenue": round(float(row["amount"]), 2)
        }
        for _, row in daily_revenue.iterrows()
    ]


def get_customer_metrics():
    df = load_transactions()

    successful = df[df["status"] == "success"]

    total_customers = successful["customer_id"].nunique()

    average_order_value = (
        successful["amount"].mean()
        if not successful.empty else 0
    )

    purchase_frequency = (
        len(successful) / total_customers
        if total_customers else 0
    )

    return {
        "total_paying_customers": int(total_customers),
        "average_order_value": round(float(average_order_value), 2),
        "purchase_frequency": round(float(purchase_frequency), 2)
    }
