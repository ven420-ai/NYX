
from typing import TypedDict, Any

from langgraph.graph import StateGraph, START, END

from services.revenue_service import get_revenue_overview
from agents.recovery_agent import analyze_failed_payments
from agents.growth_agent import analyze_growth_opportunities
from agents.campaign_agent import generate_campaigns
from agents.retention_agent import analyze_customer_retention
from agents.strategy_agent import generate_merchant_strategy


# Shared state passed between LangGraph nodes
class NYXState(TypedDict):
    merchant_goal: str
    revenue_data: dict
    recovery_insights: list
    growth_insights: list
    campaign_recommendations: list
    retention_insights: dict
    final_report: dict


# Node 1: Revenue Intelligence
def revenue_node(state: NYXState):
    return {
        "revenue_data": get_revenue_overview()
    }


# Node 2: Recovery Agent
def recovery_node(state: NYXState):
    return {
        "recovery_insights": analyze_failed_payments()
    }


# Node 3: Growth Agent
def growth_node(state: NYXState):
    return {
        "growth_insights": analyze_growth_opportunities()
    }


# Node 4: Campaign Agent
def campaign_node(state: NYXState):
    return {
        "campaign_recommendations": generate_campaigns()
    }


# Node 5: Retention Agent
def retention_node(state: NYXState):
    return {
        "retention_insights": analyze_customer_retention()
    }


# Node 6: Combine all insights

def synthesis_node(state: NYXState):

    report = {
        "merchant_goal": state["merchant_goal"],
        "revenue_overview": state["revenue_data"],
        "recovery_opportunities": state["recovery_insights"][:10],
        "growth_opportunities": state["growth_insights"],
        "campaign_recommendations": state["campaign_recommendations"],
        "customer_retention": state["retention_insights"]
    }

    ai_strategy = generate_merchant_strategy(report)

    report["ai_strategy"] = ai_strategy

    return {"final_report": report}



# Build the graph
builder = StateGraph(NYXState)

builder.add_node("revenue", revenue_node)
builder.add_node("recovery", recovery_node)
builder.add_node("growth", growth_node)
builder.add_node("campaign", campaign_node)
builder.add_node("retention", retention_node)
builder.add_node("synthesis", synthesis_node)


# Execution flow
builder.add_edge(START, "revenue")
builder.add_edge("revenue", "recovery")
builder.add_edge("recovery", "growth")
builder.add_edge("growth", "campaign")
builder.add_edge("campaign", "retention")
builder.add_edge("retention", "synthesis")
builder.add_edge("synthesis", END)


nyx_graph = builder.compile()


def run_nyx(merchant_goal: str):

    initial_state = {
        "merchant_goal": merchant_goal,
        "revenue_data": {},
        "recovery_insights": [],
        "growth_insights": [],
        "campaign_recommendations": [],
        "retention_insights": {},
        "final_report": {}
    }

    result = nyx_graph.invoke(initial_state)

    return result["final_report"]
