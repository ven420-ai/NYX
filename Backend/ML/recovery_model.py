
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    roc_auc_score
)
from xgboost import XGBClassifier

DATA_PATH = "data/transactions.csv"


def train_recovery_model():

    df = pd.read_csv(DATA_PATH)

    df = df[df["status"].isin(["failed", "abandoned"])].copy()
    df = df.dropna(subset=["recovered"])

    df["payment_method_encoded"] = df["payment_method"].map({
        "upi": 0,
        "card": 1,
        "netbanking": 2,
        "wallet": 3
    })

    features = [
        "amount",
        "payment_method_encoded",
        "retry_attempts",
        "customer_previous_successes",
        "hour"
    ]

    X = df[features]
    y = df["recovered"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    model = XGBClassifier(
        n_estimators=150,
        max_depth=3,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric="logloss",
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)[:, 1]

    print("\nNYX Recovery Model Evaluation")
    print("---------------------------")
    print("Accuracy:", round(accuracy_score(y_test, predictions), 3))
    print("ROC-AUC:", round(roc_auc_score(y_test, probabilities), 3))
    print("\nClassification Report:")
    print(classification_report(y_test, predictions))
    print("\nPrediction Probability Distribution:")
    print(pd.Series(probabilities).describe())
    print("\nSample Predictions:")
    print(probabilities[:20])



    return model


def predict_recovery_probability(
    amount,
    payment_method,
    retry_attempts,
    customer_previous_successes,
    hour,
    model
):

    method_mapping = {
        "upi": 0,
        "card": 1,
        "netbanking": 2,
        "wallet": 3
    }

    features = pd.DataFrame([[
        amount,
        method_mapping[payment_method],
        retry_attempts,
        customer_previous_successes,
        hour
    ]], columns=[
        "amount",
        "payment_method_encoded",
        "retry_attempts",
        "customer_previous_successes",
        "hour"
    ])

    probability = model.predict_proba(features)[0][1]

    return round(float(probability) * 100, 2)
