from pydantic import BaseModel

class ProductRequirement(BaseModel):
    category: str
    brand: str | None
    budget: int | None
    features: list[str]