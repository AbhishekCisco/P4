from getpass import getpass

from database import SessionLocal, Base, engine
from models import User
from auth import hash_password

Base.metadata.create_all(bind=engine)

db = SessionLocal()

try:

    existing_admin = db.query(User).filter(
        User.username == "admin"
    ).first()

    if existing_admin:

        print("Username admin already exists")

    else:

        password = getpass("Enter admin password: ")

        if len(password) < 8:

            raise ValueError(
                "Password must contain at least 8 characters"
            )

        admin = User(
            username="admin",
            email="admin@example.com",
            hashed_password=hash_password(password),
            role="ADMIN"
        )

        db.add(admin)
        db.commit()

        print("Admin created successfully")

finally:

    db.close()