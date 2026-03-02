from fastapi import FastAPI, APIRouter, HTTPException, Depends, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET', 'cyber-tools-secret-key-2024')
ALGORITHM = "HS256"

# Security
security = HTTPBearer()
optional_security = HTTPBearer(auto_error=False)

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class UserCreate(BaseModel):
    username: str
    password: str
    email: str
    role: str = "user"

class UserRegister(BaseModel):
    username: str
    password: str
    email: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    role: str
    created_at: str
    is_approved: bool = True

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class ProfileUpdate(BaseModel):
    email: Optional[str] = None
    username: Optional[str] = None

class ProductCreate(BaseModel):
    name: str
    name_ar: str
    description: str
    description_ar: str
    category: str
    category_ar: str
    download_url: Optional[str] = None
    image_url: Optional[str] = None
    version: Optional[str] = "1.0"

class ProductResponse(BaseModel):
    id: str
    name: str
    name_ar: str
    description: str
    description_ar: str
    category: str
    category_ar: str
    download_url: Optional[str] = None
    image_url: Optional[str] = None
    version: Optional[str] = "1.0"
    created_at: str

class AssignProductRequest(BaseModel):
    user_id: str
    product_ids: List[str]

class AccessRequestCreate(BaseModel):
    product_id: str
    message: Optional[str] = None

class AccessRequestResponse(BaseModel):
    id: str
    user_id: str
    username: str
    product_id: str
    product_name: str
    message: Optional[str]
    status: str  # pending, approved, rejected
    created_at: str

class ActivityLogResponse(BaseModel):
    id: str
    user_id: str
    username: str
    action: str
    details: str
    created_at: str

class CategoryResponse(BaseModel):
    name: str
    name_ar: str
    count: int

class CourseCreate(BaseModel):
    title: str
    title_ar: str
    description: str
    description_ar: str
    content: str
    content_ar: str
    category: str
    category_ar: str
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    duration: Optional[str] = None
    level: str = "beginner"  # beginner, intermediate, advanced

class CourseResponse(BaseModel):
    id: str
    title: str
    title_ar: str
    description: str
    description_ar: str
    content: str
    content_ar: str
    category: str
    category_ar: str
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    duration: Optional[str] = None
    level: str
    created_at: str

class BlogPostCreate(BaseModel):
    title: str
    title_ar: str
    summary: str
    summary_ar: str
    content: str
    content_ar: str
    category: str
    category_ar: str
    image_url: Optional[str] = None
    tags: List[str] = []

class BlogPostResponse(BaseModel):
    id: str
    title: str
    title_ar: str
    summary: str
    summary_ar: str
    content: str
    content_ar: str
    category: str
    category_ar: str
    image_url: Optional[str] = None
    tags: List[str] = []
    author: str
    created_at: str

class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    title_ar: str
    message: str
    message_ar: str
    is_read: bool
    created_at: str

# ============== HELPER FUNCTIONS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, username: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "username": username,
        "role": role,
        "exp": datetime.now(timezone.utc).timestamp() + 86400
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    return payload

async def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(optional_security)):
    if credentials is None:
        return None
    try:
        token = credentials.credentials
        return decode_token(token)
    except:
        return None

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

async def log_activity(user_id: str, username: str, action: str, details: str):
    """Log user activity"""
    log_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "username": username,
        "action": action,
        "details": details,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.activity_logs.insert_one(log_doc)

async def create_notification(user_id: str, title: str, title_ar: str, message: str, message_ar: str):
    """Create a notification for user"""
    notif_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "title": title,
        "title_ar": title_ar,
        "message": message,
        "message_ar": message_ar,
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notifications.insert_one(notif_doc)

# ============== AUTH ROUTES ==============

@api_router.post("/auth/register")
async def register(data: UserRegister):
    """Self-registration for new users"""
    existing = await db.users.find_one({"$or": [{"username": data.username}, {"email": data.email}]})
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "username": data.username,
        "email": data.email,
        "password": hash_password(data.password),
        "role": "user",
        "is_approved": True,  # Auto-approved, admin can change later
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    await log_activity(user_id, data.username, "REGISTER", "New user registered")
    
    # Notify admins
    admins = await db.users.find({"role": "admin"}, {"_id": 0, "id": 1}).to_list(100)
    for admin in admins:
        await create_notification(
            admin["id"],
            "New User Registration",
            "تسجيل مستخدم جديد",
            f"User {data.username} has registered",
            f"المستخدم {data.username} قام بالتسجيل"
        )
    
    token = create_token(user_id, data.username, "user")
    return {
        "token": token,
        "user": {
            "id": user_id,
            "username": data.username,
            "email": data.email,
            "role": "user"
        }
    }

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"username": data.username}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    await log_activity(user["id"], user["username"], "LOGIN", "User logged in")
    
    token = create_token(user["id"], user["username"], user["role"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "role": user["role"]
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ============== PROFILE ROUTES ==============

@api_router.put("/profile")
async def update_profile(data: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    """Update user profile"""
    update_data = {}
    if data.email:
        existing = await db.users.find_one({"email": data.email, "id": {"$ne": current_user["user_id"]}})
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        update_data["email"] = data.email
    
    if data.username:
        existing = await db.users.find_one({"username": data.username, "id": {"$ne": current_user["user_id"]}})
        if existing:
            raise HTTPException(status_code=400, detail="Username already in use")
        update_data["username"] = data.username
    
    if update_data:
        await db.users.update_one({"id": current_user["user_id"]}, {"$set": update_data})
        await log_activity(current_user["user_id"], current_user["username"], "PROFILE_UPDATE", "Profile updated")
    
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password": 0})
    return user

@api_router.post("/profile/change-password")
async def change_password(data: PasswordChange, current_user: dict = Depends(get_current_user)):
    """Change user password"""
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not verify_password(data.current_password, user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    await db.users.update_one(
        {"id": current_user["user_id"]},
        {"$set": {"password": hash_password(data.new_password)}}
    )
    await log_activity(current_user["user_id"], current_user["username"], "PASSWORD_CHANGE", "Password changed")
    
    return {"message": "Password changed successfully"}

# ============== NOTIFICATIONS ==============

@api_router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(current_user: dict = Depends(get_current_user)):
    """Get user notifications"""
    notifications = await db.notifications.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return notifications

@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    """Mark notification as read"""
    await db.notifications.update_one(
        {"id": notification_id, "user_id": current_user["user_id"]},
        {"$set": {"is_read": True}}
    )
    return {"message": "Notification marked as read"}

@api_router.put("/notifications/read-all")
async def mark_all_notifications_read(current_user: dict = Depends(get_current_user)):
    """Mark all notifications as read"""
    await db.notifications.update_many(
        {"user_id": current_user["user_id"]},
        {"$set": {"is_read": True}}
    )
    return {"message": "All notifications marked as read"}

# ============== ACCESS REQUESTS ==============

@api_router.post("/access-requests", response_model=AccessRequestResponse)
async def create_access_request(data: AccessRequestCreate, current_user: dict = Depends(get_current_user)):
    """Request access to a product"""
    # Check if product exists
    product = await db.products.find_one({"id": data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if already has access
    assignment = await db.user_products.find_one({"user_id": current_user["user_id"]})
    if assignment and data.product_id in assignment.get("product_ids", []):
        raise HTTPException(status_code=400, detail="You already have access to this product")
    
    # Check if pending request exists
    existing = await db.access_requests.find_one({
        "user_id": current_user["user_id"],
        "product_id": data.product_id,
        "status": "pending"
    })
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending request for this product")
    
    request_id = str(uuid.uuid4())
    request_doc = {
        "id": request_id,
        "user_id": current_user["user_id"],
        "username": current_user["username"],
        "product_id": data.product_id,
        "product_name": product["name"],
        "message": data.message,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.access_requests.insert_one(request_doc)
    await log_activity(current_user["user_id"], current_user["username"], "ACCESS_REQUEST", f"Requested access to {product['name']}")
    
    # Notify admins
    admins = await db.users.find({"role": "admin"}, {"_id": 0, "id": 1}).to_list(100)
    for admin in admins:
        await create_notification(
            admin["id"],
            "New Access Request",
            "طلب وصول جديد",
            f"{current_user['username']} requested access to {product['name']}",
            f"{current_user['username']} طلب الوصول إلى {product['name_ar']}"
        )
    
    return AccessRequestResponse(**request_doc)

@api_router.get("/access-requests/my", response_model=List[AccessRequestResponse])
async def get_my_access_requests(current_user: dict = Depends(get_current_user)):
    """Get user's access requests"""
    requests = await db.access_requests.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return requests

@api_router.get("/admin/access-requests", response_model=List[AccessRequestResponse])
async def get_all_access_requests(
    status: Optional[str] = None,
    admin: dict = Depends(require_admin)
):
    """Get all access requests (admin)"""
    query = {}
    if status:
        query["status"] = status
    
    requests = await db.access_requests.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return requests

@api_router.put("/admin/access-requests/{request_id}/approve")
async def approve_access_request(request_id: str, admin: dict = Depends(require_admin)):
    """Approve access request"""
    request = await db.access_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    # Update request status
    await db.access_requests.update_one({"id": request_id}, {"$set": {"status": "approved"}})
    
    # Add product to user
    await db.user_products.update_one(
        {"user_id": request["user_id"]},
        {"$addToSet": {"product_ids": request["product_id"]}},
        upsert=True
    )
    
    await log_activity(admin["user_id"], admin["username"], "APPROVE_REQUEST", f"Approved access for {request['username']} to {request['product_name']}")
    
    # Notify user
    await create_notification(
        request["user_id"],
        "Access Request Approved",
        "تمت الموافقة على طلب الوصول",
        f"Your request for {request['product_name']} has been approved",
        f"تمت الموافقة على طلبك للوصول إلى {request['product_name']}"
    )
    
    return {"message": "Request approved"}

@api_router.put("/admin/access-requests/{request_id}/reject")
async def reject_access_request(request_id: str, admin: dict = Depends(require_admin)):
    """Reject access request"""
    request = await db.access_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    await db.access_requests.update_one({"id": request_id}, {"$set": {"status": "rejected"}})
    
    await log_activity(admin["user_id"], admin["username"], "REJECT_REQUEST", f"Rejected access for {request['username']} to {request['product_name']}")
    
    # Notify user
    await create_notification(
        request["user_id"],
        "Access Request Rejected",
        "تم رفض طلب الوصول",
        f"Your request for {request['product_name']} has been rejected",
        f"تم رفض طلبك للوصول إلى {request['product_name']}"
    )
    
    return {"message": "Request rejected"}

# ============== ACTIVITY LOGS (ADMIN) ==============

@api_router.get("/admin/activity-logs", response_model=List[ActivityLogResponse])
async def get_activity_logs(
    user_id: Optional[str] = None,
    action: Optional[str] = None,
    limit: int = Query(default=100, le=500),
    admin: dict = Depends(require_admin)
):
    """Get activity logs"""
    query = {}
    if user_id:
        query["user_id"] = user_id
    if action:
        query["action"] = action
    
    logs = await db.activity_logs.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return logs

# ============== USER MANAGEMENT (ADMIN) ==============

@api_router.post("/admin/users", response_model=UserResponse)
async def create_user(data: UserCreate, admin: dict = Depends(require_admin)):
    existing = await db.users.find_one({"username": data.username})
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "username": data.username,
        "email": data.email,
        "password": hash_password(data.password),
        "role": data.role,
        "is_approved": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    await log_activity(admin["user_id"], admin["username"], "CREATE_USER", f"Created user {data.username}")
    
    return UserResponse(
        id=user_id,
        username=data.username,
        email=data.email,
        role=data.role,
        created_at=user_doc["created_at"],
        is_approved=True
    )

@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_all_users(admin: dict = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    result = []
    for u in users:
        u.setdefault("is_approved", True)
        result.append(UserResponse(**u))
    return result

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, admin: dict = Depends(require_admin)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.users.delete_one({"id": user_id})
    await db.user_products.delete_many({"user_id": user_id})
    await log_activity(admin["user_id"], admin["username"], "DELETE_USER", f"Deleted user {user['username']}")
    
    return {"message": "User deleted successfully"}

@api_router.put("/admin/users/{user_id}")
async def update_user(user_id: str, data: UserCreate, admin: dict = Depends(require_admin)):
    update_data = {
        "username": data.username,
        "email": data.email,
        "role": data.role
    }
    if data.password:
        update_data["password"] = hash_password(data.password)
    
    result = await db.users.update_one({"id": user_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    await log_activity(admin["user_id"], admin["username"], "UPDATE_USER", f"Updated user {data.username}")
    return {"message": "User updated successfully"}

# ============== PRODUCT MANAGEMENT ==============

@api_router.post("/admin/products", response_model=ProductResponse)
async def create_product(data: ProductCreate, admin: dict = Depends(require_admin)):
    product_id = str(uuid.uuid4())
    product_doc = {
        "id": product_id,
        "name": data.name,
        "name_ar": data.name_ar,
        "description": data.description,
        "description_ar": data.description_ar,
        "category": data.category,
        "category_ar": data.category_ar,
        "download_url": data.download_url,
        "image_url": data.image_url,
        "version": data.version,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.products.insert_one(product_doc)
    await log_activity(admin["user_id"], admin["username"], "CREATE_PRODUCT", f"Created product {data.name}")
    return ProductResponse(**product_doc)

@api_router.get("/admin/products", response_model=List[ProductResponse])
async def get_all_products(admin: dict = Depends(require_admin)):
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    return [ProductResponse(**p) for p in products]

@api_router.put("/admin/products/{product_id}", response_model=ProductResponse)
async def update_product(product_id: str, data: ProductCreate, admin: dict = Depends(require_admin)):
    update_data = data.model_dump()
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    await log_activity(admin["user_id"], admin["username"], "UPDATE_PRODUCT", f"Updated product {data.name}")
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return ProductResponse(**product)

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    await db.products.delete_one({"id": product_id})
    await db.user_products.update_many({}, {"$pull": {"product_ids": product_id}})
    await log_activity(admin["user_id"], admin["username"], "DELETE_PRODUCT", f"Deleted product {product['name']}")
    
    return {"message": "Product deleted successfully"}

# ============== PRODUCT ASSIGNMENT ==============

@api_router.post("/admin/assign-products")
async def assign_products(data: AssignProductRequest, admin: dict = Depends(require_admin)):
    user = await db.users.find_one({"id": data.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    await db.user_products.update_one(
        {"user_id": data.user_id},
        {"$set": {"product_ids": data.product_ids}},
        upsert=True
    )
    
    await log_activity(admin["user_id"], admin["username"], "ASSIGN_PRODUCTS", f"Assigned products to {user['username']}")
    
    # Notify user
    await create_notification(
        data.user_id,
        "Products Updated",
        "تم تحديث المنتجات",
        "Your product access has been updated",
        "تم تحديث صلاحيات الوصول للمنتجات الخاصة بك"
    )
    
    return {"message": "Products assigned successfully"}

@api_router.get("/admin/user-products/{user_id}")
async def get_user_assigned_products(user_id: str, admin: dict = Depends(require_admin)):
    assignment = await db.user_products.find_one({"user_id": user_id}, {"_id": 0})
    if not assignment:
        return {"user_id": user_id, "product_ids": []}
    return assignment

# ============== USER PRODUCTS & SEARCH ==============

@api_router.get("/user/products", response_model=List[ProductResponse])
async def get_my_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get user's products with search and filter"""
    user_id = current_user["user_id"]
    
    assignment = await db.user_products.find_one({"user_id": user_id}, {"_id": 0})
    if not assignment or not assignment.get("product_ids"):
        return []
    
    query = {"id": {"$in": assignment["product_ids"]}}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"name_ar": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"description_ar": {"$regex": search, "$options": "i"}}
        ]
    
    if category:
        query["$or"] = query.get("$or", [])
        query["category"] = {"$regex": category, "$options": "i"}
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return [ProductResponse(**p) for p in products]

@api_router.get("/categories", response_model=List[CategoryResponse])
async def get_categories(current_user: dict = Depends(get_current_user)):
    """Get product categories for user's products"""
    user_id = current_user["user_id"]
    
    assignment = await db.user_products.find_one({"user_id": user_id}, {"_id": 0})
    if not assignment or not assignment.get("product_ids"):
        return []
    
    pipeline = [
        {"$match": {"id": {"$in": assignment["product_ids"]}}},
        {"$group": {"_id": {"name": "$category", "name_ar": "$category_ar"}, "count": {"$sum": 1}}},
        {"$project": {"_id": 0, "name": "$_id.name", "name_ar": "$_id.name_ar", "count": 1}}
    ]
    
    categories = await db.products.aggregate(pipeline).to_list(100)
    return categories

# ============== PUBLIC PRODUCTS (For access requests) ==============

@api_router.get("/products/catalog", response_model=List[ProductResponse])
async def get_product_catalog(
    search: Optional[str] = None,
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all products catalog for requesting access"""
    query = {}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"name_ar": {"$regex": search, "$options": "i"}}
        ]
    
    if category:
        query["category"] = {"$regex": category, "$options": "i"}
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return [ProductResponse(**p) for p in products]

# ============== COURSES ==============

@api_router.post("/admin/courses", response_model=CourseResponse)
async def create_course(data: CourseCreate, admin: dict = Depends(require_admin)):
    course_id = str(uuid.uuid4())
    course_doc = {
        "id": course_id,
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.courses.insert_one(course_doc)
    await log_activity(admin["user_id"], admin["username"], "CREATE_COURSE", f"Created course {data.title}")
    return CourseResponse(**course_doc)

@api_router.get("/admin/courses", response_model=List[CourseResponse])
async def get_all_courses_admin(admin: dict = Depends(require_admin)):
    courses = await db.courses.find({}, {"_id": 0}).to_list(1000)
    return [CourseResponse(**c) for c in courses]

@api_router.put("/admin/courses/{course_id}", response_model=CourseResponse)
async def update_course(course_id: str, data: CourseCreate, admin: dict = Depends(require_admin)):
    update_data = data.model_dump()
    result = await db.courses.update_one({"id": course_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    
    await log_activity(admin["user_id"], admin["username"], "UPDATE_COURSE", f"Updated course {data.title}")
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    return CourseResponse(**course)

@api_router.delete("/admin/courses/{course_id}")
async def delete_course(course_id: str, admin: dict = Depends(require_admin)):
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    await db.courses.delete_one({"id": course_id})
    await log_activity(admin["user_id"], admin["username"], "DELETE_COURSE", f"Deleted course {course['title']}")
    return {"message": "Course deleted successfully"}

@api_router.get("/courses", response_model=List[CourseResponse])
async def get_courses(
    search: Optional[str] = None,
    category: Optional[str] = None,
    level: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get courses for users"""
    query = {}
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"title_ar": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    if category:
        query["category"] = {"$regex": category, "$options": "i"}
    
    if level:
        query["level"] = level
    
    courses = await db.courses.find(query, {"_id": 0}).to_list(1000)
    return [CourseResponse(**c) for c in courses]

@api_router.get("/courses/{course_id}", response_model=CourseResponse)
async def get_course(course_id: str, current_user: dict = Depends(get_current_user)):
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseResponse(**course)

# ============== BLOG ==============

@api_router.post("/admin/blog", response_model=BlogPostResponse)
async def create_blog_post(data: BlogPostCreate, admin: dict = Depends(require_admin)):
    post_id = str(uuid.uuid4())
    admin_user = await db.users.find_one({"id": admin["user_id"]}, {"_id": 0})
    
    post_doc = {
        "id": post_id,
        **data.model_dump(),
        "author": admin_user["username"] if admin_user else "Admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.blog_posts.insert_one(post_doc)
    await log_activity(admin["user_id"], admin["username"], "CREATE_BLOG", f"Created blog post {data.title}")
    return BlogPostResponse(**post_doc)

@api_router.get("/admin/blog", response_model=List[BlogPostResponse])
async def get_all_blog_posts_admin(admin: dict = Depends(require_admin)):
    posts = await db.blog_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [BlogPostResponse(**p) for p in posts]

@api_router.put("/admin/blog/{post_id}", response_model=BlogPostResponse)
async def update_blog_post(post_id: str, data: BlogPostCreate, admin: dict = Depends(require_admin)):
    update_data = data.model_dump()
    result = await db.blog_posts.update_one({"id": post_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Blog post not found")
    
    await log_activity(admin["user_id"], admin["username"], "UPDATE_BLOG", f"Updated blog post {data.title}")
    post = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    return BlogPostResponse(**post)

@api_router.delete("/admin/blog/{post_id}")
async def delete_blog_post(post_id: str, admin: dict = Depends(require_admin)):
    post = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    
    await db.blog_posts.delete_one({"id": post_id})
    await log_activity(admin["user_id"], admin["username"], "DELETE_BLOG", f"Deleted blog post {post['title']}")
    return {"message": "Blog post deleted successfully"}

@api_router.get("/blog", response_model=List[BlogPostResponse])
async def get_blog_posts(
    search: Optional[str] = None,
    category: Optional[str] = None,
    tag: Optional[str] = None
):
    """Get blog posts (public)"""
    query = {}
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"title_ar": {"$regex": search, "$options": "i"}},
            {"summary": {"$regex": search, "$options": "i"}}
        ]
    
    if category:
        query["category"] = {"$regex": category, "$options": "i"}
    
    if tag:
        query["tags"] = tag
    
    posts = await db.blog_posts.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [BlogPostResponse(**p) for p in posts]

@api_router.get("/blog/{post_id}", response_model=BlogPostResponse)
async def get_blog_post(post_id: str):
    post = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return BlogPostResponse(**post)

# ============== PUBLIC ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "CyberTools API is running"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# ============== INIT ADMIN ==============

@api_router.post("/init-admin")
async def init_admin():
    existing = await db.users.find_one({"username": "admin"})
    if existing:
        return {"message": "Admin already exists"}
    
    admin_doc = {
        "id": str(uuid.uuid4()),
        "username": "admin",
        "email": "admin@cybertools.com",
        "password": hash_password("admin123"),
        "role": "admin",
        "is_approved": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_doc)
    return {"message": "Admin created", "username": "admin", "password": "admin123"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
