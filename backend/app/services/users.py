from __future__ import annotations

import logging
from datetime import datetime
from typing import List, Optional

from bson import ObjectId
from fastapi import HTTPException, status

from app.core.security import get_password_hash, verify_password
from app.db.mongo import get_db
from app.models.user import User, UserCreate

logger = logging.getLogger(__name__)


def _oid_str(oid: ObjectId | str) -> str:
    return str(oid) if isinstance(oid, ObjectId) else oid


async def find_user_by_email(email: str) -> Optional[User]:
    db = get_db()
    doc = await db.users.find_one({"email": email})
    if not doc:
        return None
    doc["_id"] = str(doc["_id"])  # serialize
    return User.model_validate(doc)


async def find_user_by_id(user_id: str) -> Optional[User]:
    db = get_db()
    try:
        doc = await db.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        return None
    if not doc:
        return None
    doc["_id"] = str(doc["_id"])  # serialize
    return User.model_validate(doc)


async def create_user(payload: UserCreate) -> User:
    db = get_db()
    now = datetime.utcnow()
    # Enforce default role server-side
    enforced_role = "estimator"
    user_doc = {
        "name": payload.name,
        "email": payload.email,
        "password_hash": get_password_hash(payload.password),
        "role": enforced_role,
        "is_active": True,
        "created_at": now,
    }
    try:
        res = await db.users.insert_one(user_doc)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already exists")
    user_doc["_id"] = str(res.inserted_id)
    return User.model_validate(user_doc)


async def list_users() -> List[User]:
    """List all users."""
    db = get_db()
    users = []
    
    async for doc in db.users.find({}).sort("created_at", -1):
        doc["_id"] = str(doc["_id"])
        users.append(User.model_validate(doc))
    
    return users


async def create_default_admin() -> None:
    """Create default admin user if it doesn't exist."""
    try:
        existing = await find_user_by_email("admin@msbcgroup.com")
        if not existing:
            admin_user = UserCreate(
                email="admin@msbcgroup.com",
                name="System Admin",
                role="Admin",
                password="msbc$123"
            )
            await create_user(admin_user)
            logger.info("Default admin user created: admin@msbcgroup.com")
        else:
            logger.info("Admin user already exists")
    except Exception as e:
        logger.error(f"Error creating admin user: {e}")


