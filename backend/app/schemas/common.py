from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    service: str


class DeleteResponse(BaseModel):
    deleted: bool
    id: str
