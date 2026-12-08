
from agents.growth_agent import analyze_growth_opportunities
from agents.recovery_agent import analyze_failed_payments


def generate_campaigns():

    growth_insights = analyze_growth_opportunities()
    recovery_opportunities = analyze_failed_payments()

    campaigns = []

    # Campaign 1: High-value customer retention
    campaigns.append({
        "campaign_name": "VIP Customer Rewards",
        "target_audience": "High-value customers",
        "objective": "Increase repeat purchases and customer loyalty",
        "strategy": "Offer exclusive rewards or personalized discounts",
        "priority": "High"
    })

    # Campaign 2: Failed payment recovery
    high_probability = [
        transaction
        for transaction in recovery_opportunities
        if transaction["recovery_probability"] >= 70
    ]

    campaigns.append({
        "campaign_name": "Payment Recovery Campaign",
        "target_audience": "Customers with failed or abandoned payments",
        "objective": "Recover lost revenue",
        "strategy": "Send personalized payment retry links",
        "eligible_transactions": len(high_probability),
        "priority": "High"
    })

    # Campaign 3: Average order value growth
    aov_insight = next(
        (item for item in growth_insights
         if item["type"] == "Revenue Optimization"),
        None
    )

    if aov_insight:

        campaigns.append({
            "campaign_name": "Smart Upselling Campaign",
            "target_audience": "Existing purchasing customers",
            "objective": "Increase average order value",
            "strategy": "Recommend product bundles and complementary products",
            "current_average_order_value":
                aov_insight["current_average_order_value"],
            "priority": "Medium"
        })

    # Campaign 4: Payment method optimization
    payment_insight = next(
        (item for item in growth_insights
         if item["type"] == "Payment Optimization"),
        None
    )

    if payment_insight:

        campaigns.append({
            "campaign_name": "Preferred Payment Campaign",
            "target_audience": "Customers with unsuccessful transactions",
            "objective": "Improve payment completion",
            "strategy":
                f"Promote {payment_insight['opportunity'].split()[0]} as a preferred payment option",
            "priority": "Medium"
        })

    return campaigns
