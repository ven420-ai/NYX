
from uuid import uuid4
from datetime import datetime

from agents.campaign_agent import generate_campaigns

pending_actions = []


def create_action(action_name: str, description: str, action_type: str):
    action = {
        "action_id": str(uuid4()),
        "action_name": action_name,
        "description": description,
        "action_type": action_type,
        "status": "pending",
        "created_at": datetime.now().isoformat()
    }

    pending_actions.append(action)

    return action


def get_pending_actions():
    return [
        action for action in pending_actions
        if action["status"] == "pending"
    ]


def approve_action(action_id: str):
    for action in pending_actions:
        if action["action_id"] == action_id:
            if action["status"] != "pending":
                return {"error": "Action is not pending"}

            action["status"] = "approved"
            return action

    return {"error": "Action not found"}


def reject_action(action_id: str):
    for action in pending_actions:
        if action["action_id"] == action_id:
            if action["status"] != "pending":
                return {"error": "Action is not pending"}

            action["status"] = "rejected"
            return action

    return {"error": "Action not found"}


def generate_campaign_actions():

    campaigns = generate_campaigns()
    created_actions = []

    for campaign in campaigns:

        action = create_action(
            action_name=campaign["campaign_name"],
            description=campaign["strategy"],
            action_type="campaign"
        )

        created_actions.append(action)

    return created_actions



def execute_action(action_id: str):

    for action in pending_actions:

        if action["action_id"] == action_id:

            if action["status"] != "approved":
                return {
                    "error": "Action must be approved before execution"
                }

            if action["action_type"] == "campaign":

                action["status"] = "executed"
                action["execution_result"] = {
                    "mode": "simulation",
                    "message": "Campaign simulated successfully. No real messages were sent."
                }

                action["executed_at"] = datetime.now().isoformat()

                return action

            return {
                "error": f"Unsupported action type: {action['action_type']}"
            }

    return {"error": "Action not found"}
