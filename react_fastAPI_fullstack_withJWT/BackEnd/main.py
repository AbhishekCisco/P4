from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import Base, engine, get_db
from models import User, Employee

from schemas import (
    UserRegister,
    UserResponse,
    Token,
    EmployeeCreate,
    EmployeeResponse
)

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_admin,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Employee Management JWT API",
    version="1.0.0"
)


# CORS configuration

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ------------------------------------
# 1. PUBLIC ENDPOINT
# ------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to Employee Management API"
    }


# ------------------------------------
# 2. USER REGISTRATION
# ------------------------------------

@app.post(
    "/register",
    response_model=UserResponse,
    status_code=201
)
def register(
    request: UserRegister,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        (User.username == request.username) |
        (User.email == request.email)
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=409,
            detail="Username or email already exists"
        )

    new_user = User(
        username=request.username,
        email=request.email,
        hashed_password=hash_password(request.password),
        role="USER"
    )

    db.add(new_user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Username or email already exists"
        )

    db.refresh(new_user)

    return new_user


# ------------------------------------
# 3. LOGIN AND GENERATE JWT
# ------------------------------------

@app.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.username == form_data.username
    ).first()

    if not user or not verify_password(
        form_data.password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    access_token = create_access_token(user)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60
    }


# ------------------------------------
# 4. GET CURRENT USER PROFILE
# ------------------------------------

@app.get("/me", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return current_user


# ------------------------------------
# 5. PROTECTED DASHBOARD
# ------------------------------------

@app.get("/dashboard")
def dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return {
        "message": f"Welcome {current_user.username}",
        "role": current_user.role,
        "total_employees": db.query(Employee).count()
    }


# ------------------------------------
# 6. GET ALL EMPLOYEES
# ------------------------------------

@app.get(
    "/employees",
    response_model=list[EmployeeResponse]
)
def get_employees(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return db.query(Employee).all()


# ------------------------------------
# 7. GET EMPLOYEE BY ID
# ------------------------------------

@app.get(
    "/employees/{employee_id}",
    response_model=EmployeeResponse
)
def get_employee(
    employee_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    employee = db.get(Employee, employee_id)

    if employee is None:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee


# ------------------------------------
# 8. CREATE EMPLOYEE - ADMIN ONLY
# ------------------------------------

@app.post(
    "/employees",
    response_model=EmployeeResponse,
    status_code=201
)
def create_employee(
    request: EmployeeCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    employee = Employee(**request.model_dump())

    db.add(employee)
    db.commit()
    db.refresh(employee)

    return employee


# ------------------------------------
# 9. UPDATE EMPLOYEE - ADMIN ONLY
# ------------------------------------

@app.put(
    "/employees/{employee_id}",
    response_model=EmployeeResponse
)
def update_employee(
    employee_id: int,
    request: EmployeeCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    employee = db.get(Employee, employee_id)

    if employee is None:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    employee.name = request.name
    employee.department = request.department
    employee.salary = request.salary

    db.commit()
    db.refresh(employee)

    return employee


# ------------------------------------
# 10. DELETE EMPLOYEE - ADMIN ONLY
# ------------------------------------

@app.delete("/employees/{employee_id}")
def delete_employee(
    employee_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    employee = db.get(Employee, employee_id)

    if employee is None:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    db.delete(employee)
    db.commit()

    return {
        "message": "Employee deleted successfully"
    }


# ------------------------------------
# 11. GET ALL USERS - ADMIN ONLY
# ------------------------------------

@app.get(
    "/admin/users",
    response_model=list[UserResponse]
)
def get_all_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    return db.query(User).all()