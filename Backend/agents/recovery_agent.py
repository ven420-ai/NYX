
import pandas as pd

from ML.recovery_model import (
    train_recovery_model,
    predict_recovery_probability
)

from services.revenue_service import load_transactions


def analyze_failed_payments():

    df = load_transactions()

    failed = df[
        df["status"].isin(["failed", "abandoned"])
    ].copy()

    model = train_recovery_model()

    results = []

    for _, row in failed.iterrows():

        probability = predict_recovery_probability(
            amount=float(row["amount"]),
            payment_method=row["payment_method"],
            retry_attempts=int(row["retry_attempts"]),
            customer_previous_successes=int(
                row["customer_previous_successes"]
            ),
            hour=int(row["hour"]),
            model=model
        )

        results.append({
            "transaction_id": row["transaction_id"],
            "customer_id": row["customer_id"],
            "amount": float(row["amount"]),
            "payment_method": row["payment_method"],
            "recovery_probability": probability
        })

    results_df = pd.DataFrame(results)

    results_df = results_df.sort_values(
        by="recovery_probability",
        ascending=False
    )

    return results_df.head(20).to_dict(orient="records")
