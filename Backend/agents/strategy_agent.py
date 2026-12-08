
import os
import json

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def generate_merchant_strategy(nyx_report: dict):

    prompt = f"""
    You are NYX, an AI-native merchant operating system.

    Merchant goal:
    {nyx_report.get("merchant_goal")}

    Business analytics and agent insights:
    {json.dumps(nyx_report, indent=2)}

    Analyze these insights and create a practical strategy.

    Requirements:
    1. Identify the most important revenue opportunities.
    2. Recommend prioritized actions.
    3. Explain why each action matters.
    4. Protect profit margins.
    5. Never claim predicted revenue as guaranteed.
    6. Use only information provided in the report.
    7. Clearly mention that the dataset is synthetic.

    Return your response in clear, structured Markdown.
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": "You are NYX, an intelligent merchant revenue strategy agent."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.3
    )

    return response.choices[0].message.content
