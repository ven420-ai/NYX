
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

num_transactions = 5000
num_customers = 1000

customer_ids = [f"CUST_{i}" for i in range(1, num_customers + 1)]

payment_methods = ["upi", "card", "netbanking", "wallet"]
payment_statuses = ["success", "failed", "abandoned"]

data = {
    "transaction_id": [f"TXN_{i}" for i in range(1, num_transactions + 1)],
    "customer_id": np.random.choice(customer_ids, num_transactions),
    "amount": np.round(np.random.uniform(200, 15000, num_transactions), 2),
    "status": np.random.choice(
        payment_statuses,
        num_transactions,
        p=[0.75, 0.15, 0.10]
    ),
    "payment_method": np.random.choice(payment_methods, num_transactions),
    "retry_attempts": np.random.randint(0, 4, num_transactions),
    "customer_previous_successes": np.random.randint(0, 20, num_transactions),
    "hour": np.random.randint(0, 24, num_transactions),
    "timestamp": [
        datetime.now() - timedelta(days=np.random.randint(0, 90))
        for _ in range(num_transactions)
    ]
}

df = pd.DataFrame(data)

# Simulated recovery outcome for failed/abandoned transactions
mask = df["status"].isin(["failed", "abandoned"])

# Recovery probability influenced by multiple factors
logit = (
    1.2
    - (df["amount"] / 7000)
    + df["customer_previous_successes"] * 0.08
    - df["retry_attempts"] * 0.35
    + df["payment_method"].map({
        "upi": 0.5,
        "wallet": 0.3,
        "card": 0.1,
        "netbanking": -0.3
    })
    + np.where(df["hour"].between(9, 21), 0.2, -0.2)
)

probability = 1 / (1 + np.exp(-logit))

df["recovered"] = np.nan

df.loc[mask, "recovered"] = np.random.binomial(
    1,
    probability[mask]
)

df.to_csv("data/transactions.csv", index=False)

print("NYX Synthetic Dataset Generated!")
print(f"Total transactions: {len(df)}")
print(f"Failed/abandoned: {mask.sum()}")
print(f"Simulated recoveries: {int(df.loc[mask, 'recovered'].sum())}")
print(f"Simulated recovery rate: {df.loc[mask, 'recovered'].mean() * 100:.2f}%")
