import ollama
from pydantic import BaseModel, Field


class ProductRequirement(BaseModel):
    category: str | None
    brand: str | None
    budget: int | None = Field(ge=0)
    features: list[str]


system_prompt = """
You are an electronics requirement extractor.

Extract the product category, preferred brand,
maximum budget in Indian rupees and required features.

Use null for missing information.
Use an empty list if no features are mentioned.
Do not invent information.
"""


prompt = input("Enter your requirement: ")

response = ollama.chat(
    model="qwen3:4b",
    messages=[
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": prompt}
    ],
    format=ProductRequirement.model_json_schema(),
    think=False,
    keep_alive="30m",
    options={"temperature": 0}
)

data = ProductRequirement.model_validate_json(
    response.message.content
)

print(data.model_dump_json(indent=4))