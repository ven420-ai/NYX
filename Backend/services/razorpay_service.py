
import os
import razorpay

from dotenv import load_dotenv

load_dotenv()

key_id = os.getenv("RAZORPAY_KEY_ID")
key_secret = os.getenv("RAZORPAY_KEY_SECRET")

client = razorpay.Client(
    auth=(key_id, key_secret)
)


def create_payment_order(amount: float, currency: str = "INR"):

    order_data = {
        "amount": int(amount * 100),
        "currency": currency,
        "receipt": "nyx_test_receipt"
    }

    order = client.order.create(data=order_data)

    return {
        "order_id": order["id"],
        "amount": order["amount"],
        "currency": order["currency"],
        "status": order["status"],
        "key_id": key_id
    }


def create_payment_link(amount: float, description: str):

    link_data = {
        "amount": int(amount * 100),
        "currency": "INR",
        "description": description,
        "accept_partial": False
    }

    payment_link = client.payment_link.create(link_data)

    return {
        "payment_link_id": payment_link["id"],
        "short_url": payment_link["short_url"],
        "status": payment_link["status"]
    }

def verify_payment_signature(order_id: str, payment_id: str, signature: str):
    try:
        client.utility.verify_payment_signature({
            "razorpay_order_id": order_id,
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature
        })

        return {
            "status": "verified",
            "payment_id": payment_id,
            "message": "Payment verified successfully"
        }

    except Exception:
        return {
            "status": "failed",
            "message": "Payment verification failed"
        }