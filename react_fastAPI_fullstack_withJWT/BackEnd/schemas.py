from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserRegister(BaseModel):

    username: str = Field(min_length=3, max_length=100)

    email: EmailStr

    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):

    id: int
    username: str
    email: EmailStr
    role: str

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):

    access_token: str
    token_type: str
    expires_in: int


class EmployeeCreate(BaseModel):

    name: str = Field(min_length=1, max_length=100)

    department: str = Field(min_length=1, max_length=100)

    salary: float = Field(gt=0, allow_inf_nan=False)


class EmployeeResponse(EmployeeCreate):

    id: int

    model_config = ConfigDict(from_attributes=True)