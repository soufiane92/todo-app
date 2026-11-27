from pydantic import BaseModel

class TodoCreate(BaseModel):
    title: str

class TodoResponse(TodoCreate):
    id: int

    class Config:
        from_attributes = True
