from fastapi import FastAPI, APIRouter, HTTPException, Depends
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
    role: str = "user"  # user or admin

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    role: str
    created_at: str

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

class UserProductResponse(BaseModel):
    user_id: str
    products: List[ProductResponse]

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
        "exp": datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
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

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ============== AUTH ROUTES ==============

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"username": data.username}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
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

# ============== USER MANAGEMENT (ADMIN) ==============

@api_router.post("/admin/users", response_model=UserResponse)
async def create_user(data: UserCreate, admin: dict = Depends(require_admin)):
    # Check if username exists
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
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    return UserResponse(
        id=user_id,
        username=data.username,
        email=data.email,
        role=data.role,
        created_at=user_doc["created_at"]
    )

@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_all_users(admin: dict = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return [UserResponse(**u) for u in users]

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, admin: dict = Depends(require_admin)):
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Also remove user's product assignments
    await db.user_products.delete_many({"user_id": user_id})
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
    return {"message": "User updated successfully"}

# ============== PRODUCT MANAGEMENT (ADMIN) ==============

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
    
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return ProductResponse(**product)

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Remove from all user assignments
    await db.user_products.update_many({}, {"$pull": {"product_ids": product_id}})
    return {"message": "Product deleted successfully"}

# ============== PRODUCT ASSIGNMENT (ADMIN) ==============

@api_router.post("/admin/assign-products")
async def assign_products(data: AssignProductRequest, admin: dict = Depends(require_admin)):
    # Check user exists
    user = await db.users.find_one({"id": data.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update or create user products assignment
    await db.user_products.update_one(
        {"user_id": data.user_id},
        {"$set": {"product_ids": data.product_ids}},
        upsert=True
    )
    return {"message": "Products assigned successfully"}

@api_router.get("/admin/user-products/{user_id}")
async def get_user_assigned_products(user_id: str, admin: dict = Depends(require_admin)):
    assignment = await db.user_products.find_one({"user_id": user_id}, {"_id": 0})
    if not assignment:
        return {"user_id": user_id, "product_ids": []}
    return assignment

# ============== USER ROUTES ==============

@api_router.get("/user/products", response_model=List[ProductResponse])
async def get_my_products(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    # Get user's product assignments
    assignment = await db.user_products.find_one({"user_id": user_id}, {"_id": 0})
    if not assignment or not assignment.get("product_ids"):
        return []
    
    # Get the actual products
    products = await db.products.find(
        {"id": {"$in": assignment["product_ids"]}},
        {"_id": 0}
    ).to_list(1000)
    
    return [ProductResponse(**p) for p in products]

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
    """Initialize default admin user if not exists"""
    existing = await db.users.find_one({"username": "admin"})
    if existing:
        return {"message": "Admin already exists"}
    
    admin_doc = {
        "id": str(uuid.uuid4()),
        "username": "admin",
        "email": "admin@cybertools.com",
        "password": hash_password("admin123"),
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_doc)
    return {"message": "Admin created", "username": "admin", "password": "admin123"}

# Include the router in the main app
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
