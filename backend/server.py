from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Cookie, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse, RedirectResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import re
import json
import time
import httpx
import hashlib
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, model_validator
from typing import List, Optional, Dict, AsyncGenerator, Any
import uuid
from datetime import datetime, timezone, timedelta
from urllib.parse import urlparse
import base64
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from pymongo.errors import DuplicateKeyError
import stripe
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Read Stripe keys directly from .env file to avoid pod env override
def _read_env_value(key: str) -> str:
    """Read a specific key from .env file, bypassing system env."""
    env_path = ROOT_DIR / '.env'
    if env_path.exists():
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line.startswith(f'{key}='):
                    val = line[len(key) + 1:].strip().strip('"').strip("'")
                    return val
    return os.environ.get(key, '')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Stripe Configuration - read from .env file directly to avoid pod env override
STRIPE_API_KEY = _read_env_value('STRIPE_API_KEY')
STRIPE_WEBHOOK_SECRET = _read_env_value('STRIPE_WEBHOOK_SECRET')


# Pro tier pricing (one-time payment)
PRO_TIER_PRICE = 2500  # in cents ($25.00)
PRO_TIER_CURRENCY = "usd"

# Free tier limits
FREE_TIER_MOVIE_LIMIT = 500
FREE_TIER_COLLECTION_LIMIT = 3

# Emergent Auth Configuration
EMERGENT_AUTH_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
SESSION_EXPIRY_DAYS = 7

# TMDB Configuration
TMDB_API_KEY = os.environ.get('TMDB_API_KEY', '')
TMDB_BASE_URL = "https://api.themoviedb.org/3"
IMAGE_BASE_URL = "https://image.tmdb.org/t/p/"

# Poster Repository Configuration
POSTER_REPO_DIR = Path(os.environ.get('POSTER_REPO_DIR', ROOT_DIR / 'poster_repository'))
POSTER_REPO_DIR.mkdir(parents=True, exist_ok=True)

# Video file extensions
VIDEO_EXTENSIONS = {
    '.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v',
    '.mpg', '.mpeg', '.m2v', '.ts', '.mts', '.m2ts', '.vob', '.ogv',
    '.3gp', '.3g2', '.divx', '.xvid', '.rm', '.rmvb', '.asf'
}

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# TMDB Cache
tmdb_cache = {}
CACHE_TTL = 3600  # 1 hour

# Models
class Directory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    path: str
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_scanned: Optional[datetime] = None

class DirectoryCreate(BaseModel):
    path: str
    name: Optional[str] = None

class Collection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    color: str = "#e11d48"  # Default to primary red
    icon: str = "folder"  # Default icon
    movie_ids: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CollectionCreate(BaseModel):
    name: str
    description: Optional[str] = None
    color: Optional[str] = "#e11d48"
    icon: Optional[str] = "folder"

class CollectionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None

class Movie(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    file_path: str
    file_name: str
    directory_id: str
    title: Optional[str] = None
    year: Optional[int] = None
    poster_path: Optional[str] = None
    backdrop_path: Optional[str] = None
    overview: Optional[str] = None
    rating: Optional[float] = None
    tmdb_id: Optional[int] = None
    genres: List[str] = Field(default_factory=list)
    runtime: Optional[int] = None
    release_date: Optional[str] = None
    metadata_fetched: bool = False
    is_favorite: bool = False
    is_watchlist: bool = False
    watched: bool = False
    collection_ids: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ScanResult(BaseModel):
    total_files: int
    new_movies: int
    directories_scanned: int

class TMDBSearchResult(BaseModel):
    tmdb_id: int
    title: str
    year: Optional[int]
    poster_path: Optional[str]
    overview: Optional[str]

# Referral Configuration
REFERRAL_DISCOUNT = 0  # Referral discount currently disabled
PRO_TIER_DISCOUNTED_PRICE = PRO_TIER_PRICE  # No discount active
# Public upgrade offers (code -> percent off), used by banner links like /upgrade?offer=UPGRADE20
UPGRADE_OFFERS = {"UPGRADE20": 20}  # defaults; admin can change percent / end date in db.offers

def generate_referral_code() -> str:
    """Generate a unique referral code like CINEMA-ABC123."""
    chars = uuid.uuid4().hex[:6].upper()
    return f"CINEMA-{chars}"

def generate_license_key() -> str:
    """Generate a unique license key like OBSIDIAN-XXXX-XXXX-XXXX-XXXX."""
    parts = [uuid.uuid4().hex[:4].upper() for _ in range(4)]
    return f"OBSIDIAN-{'-'.join(parts)}"

# License Key Model
class LicenseKey(BaseModel):
    model_config = ConfigDict(extra="ignore")
    license_key: str = Field(default_factory=generate_license_key)
    user_id: str
    email: str
    is_active: bool = True
    activated_machine_id: Optional[str] = None  # Machine ID where license is activated
    activated_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# User and Auth Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: str
    name: str
    picture: Optional[str] = None
    subscription_tier: str = "free"  # 'free' or 'pro'
    movies_count: int = 0
    collections_count: int = 0
    stripe_customer_id: Optional[str] = None
    referral_code: Optional[str] = None  # Generated when user becomes Pro
    referral_count: int = 0  # Number of successful referrals
    referred_by: Optional[str] = None  # user_id of referrer
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str = Field(default_factory=lambda: f"txn_{uuid.uuid4().hex[:12]}")
    user_id: str
    session_id: str
    amount: float
    currency: str
    payment_status: str = "pending"  # pending, paid, failed, expired
    metadata: Optional[Dict[str, str]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserResponse(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    subscription_tier: str
    movies_count: int
    collections_count: int
    referral_code: Optional[str] = None
    referral_count: int = 0
    created_at: datetime

class CheckoutRequest(BaseModel):
    origin_url: str
    referral_code: Optional[str] = None  # Optional referral code for discount
    offer_code: Optional[str] = None

# Auth Helper Functions
async def get_current_user(
    request: Request,
    session_token: Optional[str] = Cookie(default=None)
) -> Optional[User]:
    """Get current user from session token (cookie or header)."""
    token = session_token
    
    # Fallback to Authorization header
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        return None
    
    # Find session
    session_doc = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session_doc:
        return None
    
    # Check expiry
    expires_at = session_doc.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    # Find user
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        return None
    
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

async def require_user(request: Request, session_token: Optional[str] = Cookie(default=None)) -> User:
    """Require authenticated user or raise 401."""
    user = await get_current_user(request, session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

def check_free_tier_limit(user: User, resource_type: str) -> bool:
    """Check if user is within free tier limits."""
    if user.subscription_tier == "pro":
        return True  # Pro users have unlimited access
    
    if resource_type == "movies":
        return user.movies_count < FREE_TIER_MOVIE_LIMIT
    elif resource_type == "collections":
        return user.collections_count < FREE_TIER_COLLECTION_LIMIT
    
    return True
async def tmdb_request(endpoint: str, params: dict = None) -> Optional[dict]:
    """Make a request to TMDB API with caching."""
    if not TMDB_API_KEY:
        return None
    
    params = params or {}
    cache_key = f"{endpoint}_{json.dumps(params, sort_keys=True)}"
    
    # Check cache
    cached = tmdb_cache.get(cache_key)
    if cached and time.time() - cached["ts"] < CACHE_TTL:
        return cached["data"]
    
    url = f"{TMDB_BASE_URL}{endpoint}"
    params["api_key"] = TMDB_API_KEY
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=10)
            if response.status_code == 429:
                await asyncio.sleep(2)
                response = await client.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            tmdb_cache[cache_key] = {"data": data, "ts": time.time()}
            return data
    except Exception as e:
        logging.error(f"TMDB request error: {e}")
        return None

def get_poster_filename(tmdb_path: str) -> str:
    """Generate a unique filename for a poster based on TMDB path."""
    # Use the TMDB path as basis (e.g., /abc123.jpg -> abc123.jpg)
    if tmdb_path:
        return tmdb_path.lstrip('/')
    return None

async def download_and_cache_poster(tmdb_path: str, size: str = "w500") -> Optional[str]:
    """
    Download a poster from TMDB and cache it locally.
    Returns the local path to the cached poster.
    """
    if not tmdb_path:
        return None
    
    filename = get_poster_filename(tmdb_path)
    if not filename:
        return None
    
    # Create subdirectory based on size
    size_dir = POSTER_REPO_DIR / size
    size_dir.mkdir(parents=True, exist_ok=True)
    
    local_path = size_dir / filename
    
    # Check if already cached
    if local_path.exists():
        return str(local_path)
    
    # Download from TMDB
    url = f"{IMAGE_BASE_URL}{size}{tmdb_path}"
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=30)
            if response.status_code == 200:
                with open(local_path, 'wb') as f:
                    f.write(response.content)
                logging.info(f"Cached poster: {filename}")
                return str(local_path)
            else:
                logging.error(f"Failed to download poster {tmdb_path}: {response.status_code}")
    except Exception as e:
        logging.error(f"Error downloading poster {tmdb_path}: {e}")
    
    return None

async def download_and_cache_backdrop(tmdb_path: str, size: str = "w1280") -> Optional[str]:
    """
    Download a backdrop from TMDB and cache it locally.
    Returns the local path to the cached backdrop.
    """
    if not tmdb_path:
        return None
    
    filename = get_poster_filename(tmdb_path)
    if not filename:
        return None
    
    # Create subdirectory for backdrops
    backdrop_dir = POSTER_REPO_DIR / "backdrops" / size
    backdrop_dir.mkdir(parents=True, exist_ok=True)
    
    local_path = backdrop_dir / filename
    
    # Check if already cached
    if local_path.exists():
        return str(local_path)
    
    # Download from TMDB
    url = f"{IMAGE_BASE_URL}{size}{tmdb_path}"
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=30)
            if response.status_code == 200:
                with open(local_path, 'wb') as f:
                    f.write(response.content)
                logging.info(f"Cached backdrop: {filename}")
                return str(local_path)
            else:
                logging.error(f"Failed to download backdrop {tmdb_path}: {response.status_code}")
    except Exception as e:
        logging.error(f"Error downloading backdrop {tmdb_path}: {e}")
    
    return None

def get_poster_url(path: str, size: str = "w500") -> Optional[str]:
    """Get full poster URL from TMDB path."""
    return f"{IMAGE_BASE_URL}{size}{path}" if path else None

def get_backdrop_url(path: str, size: str = "w1280") -> Optional[str]:
    """Get full backdrop URL from TMDB path."""
    return f"{IMAGE_BASE_URL}{size}{path}" if path else None

def clean_movie_name(filename: str) -> tuple[str, Optional[int]]:
    """Extract movie title and year from filename."""
    # Remove extension
    name = Path(filename).stem
    
    # Common patterns to remove
    patterns_to_remove = [
        r'\[.*?\]', r'\((?!19|20)\d{4}\)',  # Brackets except year
        r'(?i)(720p|1080p|2160p|4k|uhd|hdr|bluray|blu-ray|brrip|webrip|web-dl|dvdrip|hdtv|x264|x265|hevc|aac|ac3|dts|remux)',
        r'(?i)(extended|unrated|directors\.cut|theatrical|remastered)',
        r'[-_.]', r'\s{2,}'
    ]
    
    # Extract year
    year_match = re.search(r'[\(\[]?(19|20)\d{2}[\)\]]?', name)
    year = int(year_match.group().strip('()[]')) if year_match else None
    
    # Clean name
    for pattern in patterns_to_remove:
        name = re.sub(pattern, ' ', name)
    
    # Remove year from name
    if year:
        name = re.sub(rf'{year}', '', name)
    
    return name.strip(), year

async def search_movie_tmdb(title: str, year: Optional[int] = None) -> Optional[dict]:
    """Search for a movie on TMDB."""
    params = {"query": title}
    if year:
        params["year"] = year
    
    result = await tmdb_request("/search/movie", params)
    if result and result.get("results"):
        return result["results"][0]
    return None

async def get_movie_details(tmdb_id: int) -> Optional[dict]:
    """Get detailed movie info from TMDB."""
    return await tmdb_request(f"/movie/{tmdb_id}", {
        "append_to_response": "credits,videos"
    })

# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "Obsidian Cinema API"}

@api_router.get("/config")
async def get_config():
    """Get API configuration status."""
    return {
        "tmdb_configured": bool(TMDB_API_KEY),
        "video_extensions": list(VIDEO_EXTENSIONS),
    }

class SettingsUpdate(BaseModel):
    tmdb_api_key: Optional[str] = None

@api_router.get("/settings")
async def get_settings():
    """Get current settings."""
    # Count cached posters
    poster_count = 0
    if POSTER_REPO_DIR.exists():
        for subdir in POSTER_REPO_DIR.iterdir():
            if subdir.is_dir():
                poster_count += len(list(subdir.glob('*.jpg')))
    
    return {
        "tmdb_configured": bool(TMDB_API_KEY),
        "cached_posters": poster_count
    }

@api_router.delete("/posters/cache")
async def clear_poster_cache():
    """Delete all cached poster files from the local repository."""
    import shutil
    deleted = 0
    if POSTER_REPO_DIR.exists():
        for item in POSTER_REPO_DIR.iterdir():
            if item.is_dir():
                count = len(list(item.glob('*.jpg')))
                deleted += count
                shutil.rmtree(item)
        POSTER_REPO_DIR.mkdir(parents=True, exist_ok=True)
    return {"deleted": deleted, "message": f"Cleared {deleted} cached poster files"}

_SAFE_SEG = re.compile(r"^[A-Za-z0-9_-]{1,40}$")
_SAFE_FILE = re.compile(r"^[A-Za-z0-9_.-]{1,120}\.(jpg|jpeg|png|webp)$")


def _safe_poster_path(size: str, filename: str) -> Optional[Path]:
    """Only real poster files inside the poster folder, never anything else on the server."""
    if not all(_SAFE_SEG.match(s) for s in size.split("/")) or not _SAFE_FILE.match(filename) or ".." in filename:
        return None
    root = POSTER_REPO_DIR.resolve()
    p = (root / size / filename).resolve()
    if root not in p.parents or not p.is_file():
        return None
    return p


# Poster serving endpoint
@api_router.get("/posters/{size}/{filename}")
async def get_poster(size: str, filename: str):
    """Serve a cached poster file."""
    poster_path = _safe_poster_path(size, filename)
    if not poster_path:
        raise HTTPException(status_code=404, detail="Poster not found")
    
    return FileResponse(
        poster_path,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=31536000"}
    )

@api_router.get("/posters/backdrops/{size}/{filename}")
async def get_backdrop(size: str, filename: str):
    """Serve a cached backdrop file."""
    backdrop_path = _safe_poster_path(f"backdrops/{size}", filename)
    if not backdrop_path:
        raise HTTPException(status_code=404, detail="Backdrop not found")
    
    return FileResponse(
        backdrop_path,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=31536000"}
    )

@api_router.post("/settings")
async def update_settings(settings: SettingsUpdate):
    """Update settings including TMDB API key."""
    global TMDB_API_KEY
    
    if settings.tmdb_api_key is not None:
        # Validate the API key by making a test request
        test_key = settings.tmdb_api_key.strip()
        
        if test_key:
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.get(
                        f"{TMDB_BASE_URL}/configuration",
                        params={"api_key": test_key},
                        timeout=10
                    )
                    if response.status_code != 200:
                        raise HTTPException(status_code=400, detail="Invalid TMDB API key")
            except httpx.RequestError:
                raise HTTPException(status_code=400, detail="Could not validate TMDB API key")
        
        # Update the environment variable and in-memory value
        TMDB_API_KEY = test_key
        
        # Save to .env file
        env_path = ROOT_DIR / '.env'
        env_content = ""
        key_found = False
        
        if env_path.exists():
            with open(env_path, 'r') as f:
                lines = f.readlines()
            
            new_lines = []
            for line in lines:
                if line.startswith('TMDB_API_KEY='):
                    new_lines.append(f'TMDB_API_KEY="{test_key}"\n')
                    key_found = True
                else:
                    new_lines.append(line)
            
            if not key_found:
                new_lines.append(f'TMDB_API_KEY="{test_key}"\n')
            
            env_content = ''.join(new_lines)
        else:
            env_content = f'TMDB_API_KEY="{test_key}"\n'
        
        with open(env_path, 'w') as f:
            f.write(env_content)
        
        return {
            "success": True,
            "message": "TMDB API key updated successfully",
            "tmdb_configured": bool(test_key)
        }
    
    return {"success": True, "message": "No changes made"}

@api_router.post("/settings/test-tmdb")
async def test_tmdb_key(api_key: str):
    """Test a TMDB API key without saving it."""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{TMDB_BASE_URL}/configuration",
                params={"api_key": api_key.strip()},
                timeout=10
            )
            if response.status_code == 200:
                return {"valid": True, "message": "API key is valid"}
            elif response.status_code == 401:
                return {"valid": False, "message": "Invalid API key"}
            else:
                return {"valid": False, "message": f"Unexpected response: {response.status_code}"}
    except httpx.RequestError as e:
        return {"valid": False, "message": f"Connection error: {str(e)}"}

# File System Browser endpoints
@api_router.get("/filesystem/drives")
async def list_drives():
    """List available drives (Windows) or mount points (Linux/Mac)."""
    import platform
    drives = []
    
    if platform.system() == "Windows":
        # Windows: List all drive letters
        import string
        for letter in string.ascii_uppercase:
            drive_path = f"{letter}:\\"
            if os.path.exists(drive_path):
                try:
                    # Get drive info
                    total, used, free = 0, 0, 0
                    try:
                        import shutil
                        total, used, free = shutil.disk_usage(drive_path)
                    except Exception:
                        pass
                    
                    drives.append({
                        "path": drive_path,
                        "name": f"Drive {letter}:",
                        "type": "drive",
                        "total_gb": round(total / (1024**3), 1) if total else None,
                        "free_gb": round(free / (1024**3), 1) if free else None
                    })
                except PermissionError:
                    drives.append({
                        "path": drive_path,
                        "name": f"Drive {letter}:",
                        "type": "drive",
                        "accessible": False
                    })
    else:
        # Linux/Mac: List common mount points
        common_paths = ["/", "/home", "/mnt", "/media", "/Volumes"]
        for path in common_paths:
            if os.path.exists(path) and os.path.isdir(path):
                try:
                    import shutil
                    total, used, free = shutil.disk_usage(path)
                    drives.append({
                        "path": path,
                        "name": path,
                        "type": "mount",
                        "total_gb": round(total / (1024**3), 1),
                        "free_gb": round(free / (1024**3), 1)
                    })
                except Exception:
                    drives.append({
                        "path": path,
                        "name": path,
                        "type": "mount"
                    })
        
        # Also list items in /mnt and /media
        for mount_root in ["/mnt", "/media"]:
            if os.path.exists(mount_root):
                try:
                    for item in os.listdir(mount_root):
                        item_path = os.path.join(mount_root, item)
                        if os.path.isdir(item_path):
                            drives.append({
                                "path": item_path,
                                "name": item,
                                "type": "mount"
                            })
                except PermissionError:
                    pass
    
    return {"drives": drives, "platform": platform.system()}

@api_router.get("/filesystem/browse")
async def browse_directory(path: str = "/"):
    """Browse a directory and list its subdirectories."""
    import platform
    
    # Normalize path
    if platform.system() == "Windows":
        # Handle drive letters
        if len(path) == 2 and path[1] == ":":
            path = path + "\\"
    
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Path not found")
    
    if not os.path.isdir(path):
        raise HTTPException(status_code=400, detail="Path is not a directory")
    
    items = []
    try:
        for item in sorted(os.listdir(path)):
            item_path = os.path.join(path, item)
            try:
                is_dir = os.path.isdir(item_path)
                # Skip hidden files/folders
                if item.startswith('.'):
                    continue
                # Skip system folders on Windows
                if platform.system() == "Windows" and item.lower() in ['$recycle.bin', 'system volume information', 'windows', 'program files', 'program files (x86)', 'programdata']:
                    continue
                    
                if is_dir:
                    # Count subdirectories and video files
                    subdir_count = 0
                    video_count = 0
                    try:
                        for sub_item in os.listdir(item_path):
                            sub_path = os.path.join(item_path, sub_item)
                            if os.path.isdir(sub_path):
                                subdir_count += 1
                            elif any(sub_item.lower().endswith(ext) for ext in ['.mp4', '.mkv', '.avi', '.mov', '.wmv']):
                                video_count += 1
                    except PermissionError:
                        pass
                    
                    items.append({
                        "name": item,
                        "path": item_path,
                        "type": "directory",
                        "subdir_count": subdir_count,
                        "video_count": video_count
                    })
            except PermissionError:
                continue
            except Exception:
                continue
    except PermissionError:
        raise HTTPException(status_code=403, detail="Permission denied")
    
    # Get parent path
    parent_path = os.path.dirname(path.rstrip("/\\"))
    if platform.system() == "Windows" and len(parent_path) == 2:
        parent_path = parent_path + "\\"
    
    return {
        "current_path": path,
        "parent_path": parent_path if parent_path != path else None,
        "items": items,
        "platform": platform.system()
    }

# Directory endpoints
@api_router.post("/directories", response_model=Directory)
async def create_directory(input_data: DirectoryCreate):
    """Add a new directory to scan."""
    path = input_data.path.strip()
    
    # Check if directory already exists
    existing = await db.directories.find_one({"path": path}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Directory already exists")
    
    name = input_data.name or Path(path).name
    directory = Directory(path=path, name=name)
    
    doc = directory.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if doc.get('last_scanned'):
        doc['last_scanned'] = doc['last_scanned'].isoformat()
    
    await db.directories.insert_one(doc)
    return directory

@api_router.get("/directories", response_model=List[Directory])
async def get_directories():
    """Get all directories."""
    directories = await db.directories.find({}, {"_id": 0}).to_list(100)
    for d in directories:
        if isinstance(d.get('created_at'), str):
            d['created_at'] = datetime.fromisoformat(d['created_at'])
        if isinstance(d.get('last_scanned'), str):
            d['last_scanned'] = datetime.fromisoformat(d['last_scanned'])
    return directories

@api_router.delete("/directories/{directory_id}")
async def delete_directory(directory_id: str):
    """Delete a directory and its associated movies."""
    result = await db.directories.delete_one({"id": directory_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Directory not found")
    
    # Also delete movies from this directory
    await db.movies.delete_many({"directory_id": directory_id})
    return {"message": "Directory deleted", "id": directory_id}

# Collection endpoints
@api_router.post("/collections", response_model=Collection)
async def create_collection(input_data: CollectionCreate, request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Create a new collection."""
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    if user:
        # Get current collection count (global for now, could be per-user in future)
        collection_count = await db.collections.count_documents({})
        
        # Check free tier limit
        if user.subscription_tier != "pro" and collection_count >= FREE_TIER_COLLECTION_LIMIT:
            raise HTTPException(
                status_code=403, 
                detail=f"Free tier limit reached. Upgrade to Pro for unlimited collections. (Current: {collection_count}/{FREE_TIER_COLLECTION_LIMIT})"
            )
    
    collection = Collection(
        name=input_data.name,
        description=input_data.description,
        color=input_data.color or "#e11d48",
        icon=input_data.icon or "folder"
    )
    
    doc = collection.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.collections.insert_one(doc)
    
    # Update user's collection count
    if user:
        new_count = await db.collections.count_documents({})
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"collections_count": new_count}}
        )
    
    return collection

@api_router.get("/collections", response_model=List[Collection])
async def get_collections():
    """Get all collections."""
    collections = await db.collections.find({}, {"_id": 0}).to_list(100)
    for c in collections:
        if isinstance(c.get('created_at'), str):
            c['created_at'] = datetime.fromisoformat(c['created_at'])
    return collections

@api_router.get("/collections/{collection_id}", response_model=Collection)
async def get_collection(collection_id: str):
    """Get a single collection by ID."""
    collection = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    if isinstance(collection.get('created_at'), str):
        collection['created_at'] = datetime.fromisoformat(collection['created_at'])
    return collection

@api_router.put("/collections/{collection_id}", response_model=Collection)
async def update_collection(collection_id: str, input_data: CollectionUpdate):
    """Update a collection."""
    collection = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    update_data = {}
    if input_data.name is not None:
        update_data["name"] = input_data.name
    if input_data.description is not None:
        update_data["description"] = input_data.description
    if input_data.color is not None:
        update_data["color"] = input_data.color
    if input_data.icon is not None:
        update_data["icon"] = input_data.icon
    
    if update_data:
        await db.collections.update_one(
            {"id": collection_id},
            {"$set": update_data}
        )
    
    updated = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/collections/{collection_id}")
async def delete_collection(collection_id: str):
    """Delete a collection."""
    result = await db.collections.delete_one({"id": collection_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    # Remove collection from all movies
    await db.movies.update_many(
        {"collection_ids": collection_id},
        {"$pull": {"collection_ids": collection_id}}
    )
    
    return {"message": "Collection deleted", "id": collection_id}

@api_router.post("/collections/{collection_id}/movies/{movie_id}")
async def add_movie_to_collection(collection_id: str, movie_id: str):
    """Add a movie to a collection."""
    collection = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    # Add movie to collection's movie_ids
    await db.collections.update_one(
        {"id": collection_id},
        {"$addToSet": {"movie_ids": movie_id}}
    )
    
    # Add collection to movie's collection_ids
    await db.movies.update_one(
        {"id": movie_id},
        {"$addToSet": {"collection_ids": collection_id}}
    )
    
    return {"message": "Movie added to collection", "collection_id": collection_id, "movie_id": movie_id}

@api_router.delete("/collections/{collection_id}/movies/{movie_id}")
async def remove_movie_from_collection(collection_id: str, movie_id: str):
    """Remove a movie from a collection."""
    # Remove movie from collection's movie_ids
    await db.collections.update_one(
        {"id": collection_id},
        {"$pull": {"movie_ids": movie_id}}
    )
    
    # Remove collection from movie's collection_ids
    await db.movies.update_one(
        {"id": movie_id},
        {"$pull": {"collection_ids": collection_id}}
    )
    
    return {"message": "Movie removed from collection", "collection_id": collection_id, "movie_id": movie_id}

@api_router.get("/collections/{collection_id}/movies")
async def get_collection_movies(collection_id: str):
    """Get all movies in a collection."""
    collection = await db.collections.find_one({"id": collection_id}, {"_id": 0})
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    
    movies = await db.movies.find(
        {"id": {"$in": collection.get("movie_ids", [])}},
        {"_id": 0}
    ).to_list(1000)
    
    for m in movies:
        if isinstance(m.get('created_at'), str):
            m['created_at'] = datetime.fromisoformat(m['created_at'])
        m.setdefault('is_favorite', False)
        m.setdefault('is_watchlist', False)
        m.setdefault('watched', False)
        m.setdefault('collection_ids', [])
    
    return movies

# Helper function to scan directory for video files
def scan_directory_for_videos(dir_path: str, recursive: bool = True) -> List[dict]:
    """
    Scan a directory for video files.
    Supports local paths, network shares (\\server\share or //server/share), 
    and mounted network drives.
    """
    video_files = []
    
    try:
        # Handle different path formats
        # Windows UNC: \\server\share or //server/share
        # Linux/Mac mounted: /mnt/network/share
        # Local: C:\Movies or /home/user/movies
        
        if dir_path.startswith('//'):
            # Convert forward slashes to backslashes for Windows UNC
            dir_path = dir_path.replace('/', '\\')
        
        path = Path(dir_path)
        
        if not path.exists():
            logging.warning(f"Directory does not exist or is not accessible: {dir_path}")
            return []
        
        if not path.is_dir():
            logging.warning(f"Path is not a directory: {dir_path}")
            return []
        
        # Scan for video files
        if recursive:
            # Use rglob for recursive scanning
            for file_path in path.rglob('*'):
                if file_path.is_file() and file_path.suffix.lower() in VIDEO_EXTENSIONS:
                    video_files.append({
                        "file_path": str(file_path),
                        "file_name": file_path.name,
                        "size": file_path.stat().st_size if file_path.exists() else 0
                    })
        else:
            # Use glob for non-recursive scanning
            for file_path in path.glob('*'):
                if file_path.is_file() and file_path.suffix.lower() in VIDEO_EXTENSIONS:
                    video_files.append({
                        "file_path": str(file_path),
                        "file_name": file_path.name,
                        "size": file_path.stat().st_size if file_path.exists() else 0
                    })
    
    except PermissionError as e:
        logging.error(f"Permission denied accessing directory {dir_path}: {e}")
    except OSError as e:
        logging.error(f"OS error scanning directory {dir_path}: {e}")
    except Exception as e:
        logging.error(f"Error scanning directory {dir_path}: {e}")
    
    return video_files

# Scan endpoints
@api_router.post("/scan", response_model=ScanResult)
async def scan_directories(request: Request, recursive: bool = True, session_token: Optional[str] = Cookie(default=None)):
    """
    Scan all directories for movie files.
    Supports local paths, network shares (UNC paths like \\\\server\\share), 
    and mounted network drives.
    """
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    current_movie_count = await db.movies.count_documents({})
    movies_limit_reached = False
    limit_message = ""
    
    if user and user.subscription_tier != "pro":
        if current_movie_count >= FREE_TIER_MOVIE_LIMIT:
            movies_limit_reached = True
            limit_message = f"Free tier limit reached ({FREE_TIER_MOVIE_LIMIT} movies). Upgrade to Pro for unlimited movies."
    
    directories = await db.directories.find({}, {"_id": 0}).to_list(100)
    
    total_files = 0
    new_movies = 0
    skipped_due_to_limit = 0
    
    for directory in directories:
        dir_path = directory["path"]
        directory_id = directory["id"]
        
        # Scan directory for video files
        video_files = scan_directory_for_videos(dir_path, recursive)
        total_files += len(video_files)
        
        # Add new movies to database
        for video in video_files:
            # Check if movie already exists
            existing = await db.movies.find_one({"file_path": video["file_path"]}, {"_id": 0})
            if existing:
                continue
            
            # Check free tier limit
            if user and user.subscription_tier != "pro":
                current_count = current_movie_count + new_movies
                if current_count >= FREE_TIER_MOVIE_LIMIT:
                    skipped_due_to_limit += 1
                    continue
            
            # Extract title and year from filename
            title, year = clean_movie_name(video["file_name"])
            
            movie = Movie(
                file_path=video["file_path"],
                file_name=video["file_name"],
                directory_id=directory_id,
                title=title,
                year=year
            )
            
            doc = movie.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            
            await db.movies.insert_one(doc)
            new_movies += 1
        
        # Update last_scanned
        await db.directories.update_one(
            {"id": directory["id"]},
            {"$set": {"last_scanned": datetime.now(timezone.utc).isoformat()}}
        )
    
    # Update user's movie count
    if user and new_movies > 0:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"movies_count": current_movie_count + new_movies}}
        )
    
    result = ScanResult(
        total_files=total_files,
        new_movies=new_movies,
        directories_scanned=len(directories)
    )
    
    # Add limit info to response if applicable
    if skipped_due_to_limit > 0:
        return {
            **result.model_dump(),
            "skipped_due_to_limit": skipped_due_to_limit,
            "limit_message": f"Skipped {skipped_due_to_limit} movies due to free tier limit. Upgrade to Pro for unlimited movies."
        }
    
    return result

@api_router.post("/directories/{directory_id}/scan")
async def scan_single_directory(directory_id: str, request: Request, recursive: bool = True, session_token: Optional[str] = Cookie(default=None)):
    """
    Scan a single directory for movie files.
    Supports network shares and local paths.
    """
    directory = await db.directories.find_one({"id": directory_id}, {"_id": 0})
    if not directory:
        raise HTTPException(status_code=404, detail="Directory not found")
    
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    current_movie_count = await db.movies.count_documents({})
    
    dir_path = directory["path"]
    
    # Scan directory for video files
    video_files = scan_directory_for_videos(dir_path, recursive)
    new_movies = 0
    skipped_due_to_limit = 0
    
    # Add new movies to database
    for video in video_files:
        # Check if movie already exists
        existing = await db.movies.find_one({"file_path": video["file_path"]}, {"_id": 0})
        if existing:
            continue
        
        # Check free tier limit
        if user and user.subscription_tier != "pro":
            current_count = current_movie_count + new_movies
            if current_count >= FREE_TIER_MOVIE_LIMIT:
                skipped_due_to_limit += 1
                continue
        
        # Extract title and year from filename
        title, year = clean_movie_name(video["file_name"])
        
        movie = Movie(
            file_path=video["file_path"],
            file_name=video["file_name"],
            directory_id=directory_id,
            title=title,
            year=year
        )
        
        doc = movie.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.movies.insert_one(doc)
        new_movies += 1
    
    # Update last_scanned
    await db.directories.update_one(
        {"id": directory_id},
        {"$set": {"last_scanned": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Update user's movie count
    if user and new_movies > 0:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"movies_count": current_movie_count + new_movies}}
        )
    
    result = {
        "directory_id": directory_id,
        "total_files": len(video_files),
        "new_movies": new_movies,
        "path": dir_path
    }
    
    if skipped_due_to_limit > 0:
        result["skipped_due_to_limit"] = skipped_due_to_limit
        result["limit_message"] = f"Skipped {skipped_due_to_limit} movies due to free tier limit. Upgrade to Pro for unlimited movies."
    
    return result

@api_router.post("/directories/validate")
async def validate_directory(path: str):
    """
    Validate if a directory path exists and is accessible.
    Supports local paths and network shares.
    """
    try:
        # Handle different path formats
        test_path = path
        if test_path.startswith('//'):
            test_path = test_path.replace('/', '\\')
        
        p = Path(test_path)
        
        if not p.exists():
            return {
                "valid": False,
                "accessible": False,
                "is_network": path.startswith('\\\\') or path.startswith('//'),
                "error": "Path does not exist or is not accessible"
            }
        
        if not p.is_dir():
            return {
                "valid": False,
                "accessible": False,
                "is_network": path.startswith('\\\\') or path.startswith('//'),
                "error": "Path is not a directory"
            }
        
        # Try to list contents to verify access
        try:
            list(p.iterdir())
            accessible = True
        except PermissionError:
            accessible = False
        
        # Check if it's a network path
        is_network = (
            path.startswith('\\\\') or 
            path.startswith('//') or
            path.startswith('/mnt/') or
            path.startswith('/media/') or
            (len(path) > 2 and path[1] == ':' and path[0].upper() not in 'CDEFGH')
        )
        
        return {
            "valid": True,
            "accessible": accessible,
            "is_network": is_network,
            "path": str(p),
            "error": None if accessible else "Permission denied"
        }
        
    except Exception as e:
        return {
            "valid": False,
            "accessible": False,
            "is_network": path.startswith('\\\\') or path.startswith('//'),
            "error": str(e)
        }

@api_router.post("/movies/add")
async def add_movie(file_path: str, file_name: str, directory_id: str, request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Add a movie file to the database."""
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    if user and user.subscription_tier != "pro":
        current_movie_count = await db.movies.count_documents({})
        if current_movie_count >= FREE_TIER_MOVIE_LIMIT:
            raise HTTPException(
                status_code=403,
                detail=f"Free tier limit reached ({FREE_TIER_MOVIE_LIMIT} movies). Upgrade to Pro for unlimited movies."
            )
    
    # Check if movie already exists
    existing = await db.movies.find_one({"file_path": file_path}, {"_id": 0})
    if existing:
        return existing
    
    # Extract title and year from filename
    title, year = clean_movie_name(file_name)
    
    movie = Movie(
        file_path=file_path,
        file_name=file_name,
        directory_id=directory_id,
        title=title,
        year=year
    )
    
    doc = movie.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.movies.insert_one(doc)
    
    # Update user's movie count
    if user:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$inc": {"movies_count": 1}}
        )
    
    return movie

@api_router.post("/movies/bulk-add")
async def bulk_add_movies(movies: List[dict], request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Add multiple movies at once."""
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    current_movie_count = await db.movies.count_documents({})
    
    added = []
    skipped_due_to_limit = 0
    
    for m in movies:
        file_path = m.get("file_path")
        file_name = m.get("file_name")
        directory_id = m.get("directory_id")
        
        if not all([file_path, file_name, directory_id]):
            continue
        
        # Check if movie already exists
        existing = await db.movies.find_one({"file_path": file_path}, {"_id": 0})
        if existing:
            added.append(existing)
            continue
        
        # Check free tier limit
        if user and user.subscription_tier != "pro":
            new_count = current_movie_count + len([a for a in added if "id" in a and a.get("id", "").startswith("mov_")])
            if new_count >= FREE_TIER_MOVIE_LIMIT:
                skipped_due_to_limit += 1
                continue
        
        # Extract title and year from filename
        title, year = clean_movie_name(file_name)
        
        movie = Movie(
            file_path=file_path,
            file_name=file_name,
            directory_id=directory_id,
            title=title,
            year=year
        )
        
        doc = movie.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.movies.insert_one(doc)
        added.append(movie.model_dump())
    
    # Update user's movie count
    new_movies_added = len([a for a in added if "id" in a and str(a.get("id", "")).startswith("mov_")])
    if user and new_movies_added > 0:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"movies_count": current_movie_count + new_movies_added}}
        )
    
    result = {"added": len(added), "movies": added}
    
    if skipped_due_to_limit > 0:
        result["skipped_due_to_limit"] = skipped_due_to_limit
        result["limit_message"] = f"Skipped {skipped_due_to_limit} movies due to free tier limit. Upgrade to Pro for unlimited movies."
    
    return result

@api_router.get("/movies", response_model=List[Movie])
async def get_movies(
    search: Optional[str] = None,
    directory_id: Optional[str] = None,
    collection_id: Optional[str] = None,
    has_metadata: Optional[bool] = None,
    is_favorite: Optional[bool] = None,
    is_watchlist: Optional[bool] = None,
    watched: Optional[bool] = None,
    sort_by: Optional[str] = None,
    sort_order: Optional[str] = "desc"
):
    """Get all movies with optional filters and sorting.
    
    sort_by: title, year, rating, created_at
    sort_order: asc, desc
    """
    query = {}
    
    if search:
        query["$or"] = [
            {"title": {"$regex": re.escape(search), "$options": "i"}},
            {"file_name": {"$regex": re.escape(search), "$options": "i"}}
        ]
    
    if directory_id:
        query["directory_id"] = directory_id
    
    if collection_id:
        query["collection_ids"] = collection_id
    
    if has_metadata is not None:
        query["metadata_fetched"] = has_metadata
    
    if is_favorite is not None:
        query["is_favorite"] = is_favorite
    
    if is_watchlist is not None:
        query["is_watchlist"] = is_watchlist
    
    if watched is not None:
        query["watched"] = watched
    
    # Build sort criteria
    sort_direction = -1 if sort_order == "desc" else 1
    sort_criteria = []
    
    if sort_by == "title":
        sort_criteria = [("title", sort_direction)]
    elif sort_by == "year":
        sort_criteria = [("year", sort_direction)]
    elif sort_by == "rating":
        sort_criteria = [("rating", sort_direction)]
    elif sort_by == "created_at":
        sort_criteria = [("created_at", sort_direction)]
    else:
        # Default sort by created_at desc (newest first)
        sort_criteria = [("created_at", -1)]
    
    cursor = db.movies.find(query, {"_id": 0})
    if sort_criteria:
        cursor = cursor.sort(sort_criteria)
    
    movies = await cursor.to_list(1000)
    
    for m in movies:
        if isinstance(m.get('created_at'), str):
            m['created_at'] = datetime.fromisoformat(m['created_at'])
        # Ensure new fields have default values for existing documents
        m.setdefault('is_favorite', False)
        m.setdefault('is_watchlist', False)
        m.setdefault('watched', False)
        m.setdefault('collection_ids', [])
    
    return movies

@api_router.get("/movies/{movie_id}", response_model=Movie)
async def get_movie(movie_id: str):
    """Get a single movie by ID."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    if isinstance(movie.get('created_at'), str):
        movie['created_at'] = datetime.fromisoformat(movie['created_at'])
    
    # Ensure new fields have default values
    movie.setdefault('is_favorite', False)
    movie.setdefault('is_watchlist', False)
    movie.setdefault('watched', False)
    
    return movie

@api_router.post("/movies/{movie_id}/favorite")
async def toggle_favorite(movie_id: str):
    """Toggle favorite status for a movie."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    new_status = not movie.get('is_favorite', False)
    await db.movies.update_one(
        {"id": movie_id},
        {"$set": {"is_favorite": new_status}}
    )
    
    return {"id": movie_id, "is_favorite": new_status}

@api_router.post("/movies/{movie_id}/watchlist")
async def toggle_watchlist(movie_id: str):
    """Toggle watchlist status for a movie."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    new_status = not movie.get('is_watchlist', False)
    await db.movies.update_one(
        {"id": movie_id},
        {"$set": {"is_watchlist": new_status}}
    )
    
    return {"id": movie_id, "is_watchlist": new_status}

@api_router.post("/movies/{movie_id}/watched")
async def toggle_watched(movie_id: str):
    """Toggle watched status for a movie."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    new_status = not movie.get('watched', False)
    await db.movies.update_one(
        {"id": movie_id},
        {"$set": {"watched": new_status}}
    )
    
    return {"id": movie_id, "watched": new_status}

@api_router.post("/movies/{movie_id}/fetch-metadata")
async def fetch_movie_metadata(movie_id: str):
    """Fetch metadata from TMDB for a movie."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    if not TMDB_API_KEY:
        raise HTTPException(status_code=400, detail="TMDB API key not configured")
    
    # Search TMDB
    search_result = await search_movie_tmdb(movie.get("title", ""), movie.get("year"))
    
    if not search_result:
        return {"message": "No results found on TMDB", "movie_id": movie_id}
    
    # Get detailed info
    details = await get_movie_details(search_result["id"])
    
    if details:
        # Download and cache poster locally
        poster_local_url = None
        backdrop_local_url = None
        tmdb_poster_path = details.get("poster_path")
        tmdb_backdrop_path = details.get("backdrop_path")
        
        if tmdb_poster_path:
            cached_poster = await download_and_cache_poster(tmdb_poster_path, "w500")
            if cached_poster:
                # Store as API URL for serving
                poster_filename = get_poster_filename(tmdb_poster_path)
                poster_local_url = f"/api/posters/w500/{poster_filename}"
        
        if tmdb_backdrop_path:
            cached_backdrop = await download_and_cache_backdrop(tmdb_backdrop_path, "w1280")
            if cached_backdrop:
                backdrop_filename = get_poster_filename(tmdb_backdrop_path)
                backdrop_local_url = f"/api/posters/backdrops/w1280/{backdrop_filename}"
        
        update_data = {
            "tmdb_id": details["id"],
            "title": details.get("title", movie.get("title")),
            "overview": details.get("overview"),
            "poster_path": poster_local_url or get_poster_url(tmdb_poster_path),
            "backdrop_path": backdrop_local_url or get_backdrop_url(tmdb_backdrop_path),
            "tmdb_poster_path": tmdb_poster_path,  # Store original TMDB path for reference
            "tmdb_backdrop_path": tmdb_backdrop_path,
            "rating": details.get("vote_average"),
            "runtime": details.get("runtime"),
            "release_date": details.get("release_date"),
            "genres": [g["name"] for g in details.get("genres", [])],
            "metadata_fetched": True,
            "poster_cached": bool(poster_local_url)
        }
        
        if details.get("release_date"):
            try:
                update_data["year"] = int(details["release_date"][:4])
            except Exception:
                pass
        
        await db.movies.update_one(
            {"id": movie_id},
            {"$set": update_data}
        )
        
        # Return updated movie
        updated = await db.movies.find_one({"id": movie_id}, {"_id": 0})
        if isinstance(updated.get('created_at'), str):
            updated['created_at'] = datetime.fromisoformat(updated['created_at'])
        return updated
    
    return {"message": "Could not fetch details", "movie_id": movie_id}

@api_router.post("/movies/fetch-all-metadata")
async def fetch_all_metadata():
    """Fetch metadata for all movies without metadata (quick version)."""
    if not TMDB_API_KEY:
        raise HTTPException(status_code=400, detail="TMDB API key not configured")
    
    movies = await db.movies.find(
        {"$or": [{"metadata_fetched": False}, {"metadata_fetched": {"$exists": False}}]}, 
        {"_id": 0}
    ).to_list(500)
    
    updated_count = 0
    for movie in movies:
        try:
            result = await fetch_movie_metadata(movie["id"])
            if isinstance(result, dict) and result.get("metadata_fetched"):
                updated_count += 1
            # Add small delay to avoid rate limiting
            await asyncio.sleep(0.3)
        except Exception as e:
            logging.error(f"Error fetching metadata for {movie['id']}: {e}")
    
    return {"updated": updated_count, "total": len(movies)}

@api_router.get("/movies/fetch-all-metadata/stream")
async def fetch_all_metadata_stream():
    """Fetch metadata for all movies with SSE progress updates."""
    if not TMDB_API_KEY:
        raise HTTPException(status_code=400, detail="TMDB API key not configured")
    
    async def generate_progress() -> AsyncGenerator[str, None]:
        movies = await db.movies.find(
            {"$or": [{"metadata_fetched": False}, {"metadata_fetched": {"$exists": False}}, {"poster_path": None}]}, 
            {"_id": 0, "id": 1, "title": 1, "year": 1, "file_name": 1}
        ).to_list(500)
        
        total = len(movies)
        
        # Send initial status
        yield f"data: {json.dumps({'type': 'start', 'total': total, 'message': f'Found {total} movies without metadata'})}\n\n"
        
        if total == 0:
            yield f"data: {json.dumps({'type': 'complete', 'updated': 0, 'total': 0, 'message': 'All movies already have metadata!'})}\n\n"
            return
        
        updated_count = 0
        failed_count = 0
        
        for i, movie in enumerate(movies):
            try:
                # Send progress update
                yield f"data: {json.dumps({'type': 'progress', 'current': i + 1, 'total': total, 'movie': movie.get('title') or movie.get('file_name'), 'updated': updated_count})}\n\n"
                
                result = await fetch_movie_metadata(movie["id"])
                if isinstance(result, dict) and result.get("metadata_fetched"):
                    updated_count += 1
                    yield f"data: {json.dumps({'type': 'found', 'movie': movie.get('title') or movie.get('file_name'), 'current': i + 1, 'updated': updated_count})}\n\n"
                else:
                    failed_count += 1
                
                # Rate limiting
                await asyncio.sleep(0.4)
                
            except Exception as e:
                failed_count += 1
                logging.error(f"Error fetching metadata for {movie['id']}: {e}")
                yield f"data: {json.dumps({'type': 'error', 'movie': movie.get('title') or movie.get('file_name'), 'error': str(e)})}\n\n"
        
        # Send completion status
        yield f"data: {json.dumps({'type': 'complete', 'updated': updated_count, 'failed': failed_count, 'total': total, 'message': f'Completed! Updated {updated_count} of {total} movies'})}\n\n"
    
    return StreamingResponse(
        generate_progress(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )

# Scan progress tracking
scan_progress = {}

@api_router.get("/scan/progress/{scan_id}")
async def get_scan_progress(scan_id: str):
    """Get current scan progress."""
    progress = scan_progress.get(scan_id)
    if not progress:
        return {"status": "not_found"}
    return progress

@api_router.post("/scan/start")
async def start_scan_with_progress(request: Request, background_tasks: BackgroundTasks, recursive: bool = True, session_token: Optional[str] = Cookie(default=None)):
    """Start scan with progress tracking."""
    # Check user authentication and tier limits
    user = await get_current_user(request, session_token)
    current_movie_count = await db.movies.count_documents({})
    
    scan_id = f"scan_{uuid.uuid4().hex[:8]}"
    
    # Initialize progress
    scan_progress[scan_id] = {
        "status": "starting",
        "scan_id": scan_id,
        "directories_total": 0,
        "directories_scanned": 0,
        "current_directory": None,
        "files_found": 0,
        "movies_added": 0,
        "skipped_due_to_limit": 0,
        "started_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Start background scan
    background_tasks.add_task(
        run_scan_with_progress, 
        scan_id, 
        recursive, 
        user,
        current_movie_count
    )
    
    return {"scan_id": scan_id, "status": "started"}

async def run_scan_with_progress(scan_id: str, recursive: bool, user, current_movie_count: int):
    """Run scan in background with progress updates."""
    try:
        directories = await db.directories.find({}, {"_id": 0}).to_list(100)
        
        scan_progress[scan_id]["directories_total"] = len(directories)
        scan_progress[scan_id]["status"] = "scanning"
        
        total_files = 0
        new_movies = 0
        skipped_due_to_limit = 0
        
        for dir_idx, directory in enumerate(directories):
            dir_path = directory["path"]
            directory_id = directory["id"]
            
            scan_progress[scan_id]["current_directory"] = dir_path
            scan_progress[scan_id]["directories_scanned"] = dir_idx
            
            # Scan directory for video files
            video_files = scan_directory_for_videos(dir_path, recursive)
            total_files += len(video_files)
            scan_progress[scan_id]["files_found"] = total_files
            
            # Add new movies to database
            for video in video_files:
                # Check if movie already exists
                existing = await db.movies.find_one({"file_path": video["file_path"]}, {"_id": 0})
                if existing:
                    continue
                
                # Check free tier limit
                if user and user.subscription_tier != "pro":
                    current_count = current_movie_count + new_movies
                    if current_count >= FREE_TIER_MOVIE_LIMIT:
                        skipped_due_to_limit += 1
                        scan_progress[scan_id]["skipped_due_to_limit"] = skipped_due_to_limit
                        continue
                
                # Extract title and year from filename
                title, year = clean_movie_name(video["file_name"])
                
                movie = Movie(
                    file_path=video["file_path"],
                    file_name=video["file_name"],
                    directory_id=directory_id,
                    title=title,
                    year=year
                )
                
                doc = movie.model_dump()
                doc['created_at'] = doc['created_at'].isoformat()
                
                await db.movies.insert_one(doc)
                new_movies += 1
                scan_progress[scan_id]["movies_added"] = new_movies
            
            # Update last_scanned
            await db.directories.update_one(
                {"id": directory["id"]},
                {"$set": {"last_scanned": datetime.now(timezone.utc).isoformat()}}
            )
            
            scan_progress[scan_id]["directories_scanned"] = dir_idx + 1
        
        # Update user's movie count
        if user and new_movies > 0:
            await db.users.update_one(
                {"user_id": user.user_id},
                {"$set": {"movies_count": current_movie_count + new_movies}}
            )
        
        # Mark as complete
        scan_progress[scan_id]["status"] = "complete"
        scan_progress[scan_id]["completed_at"] = datetime.now(timezone.utc).isoformat()
        
        # Clean up progress after 5 minutes
        await asyncio.sleep(300)
        if scan_id in scan_progress:
            del scan_progress[scan_id]
            
    except Exception as e:
        logging.error(f"Scan error: {e}")
        scan_progress[scan_id]["status"] = "error"
        scan_progress[scan_id]["error"] = str(e)

@api_router.delete("/movies/{movie_id}")
async def delete_movie(movie_id: str):
    """Delete a movie."""
    result = await db.movies.delete_one({"id": movie_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Movie not found")
    return {"message": "Movie deleted", "id": movie_id}

@api_router.post("/movies/{movie_id}/search-tmdb")
async def search_tmdb_for_movie(movie_id: str, query: str, year: Optional[int] = None):
    """Search TMDB with custom query for a movie."""
    if not TMDB_API_KEY:
        raise HTTPException(status_code=400, detail="TMDB API key not configured")
    
    params = {"query": query}
    if year:
        params["year"] = year
    
    result = await tmdb_request("/search/movie", params)
    
    if not result or not result.get("results"):
        return {"results": []}
    
    return {
        "results": [
            {
                "tmdb_id": r["id"],
                "title": r.get("title"),
                "year": int(r["release_date"][:4]) if r.get("release_date") else None,
                "poster_path": get_poster_url(r.get("poster_path"), "w185"),
                "overview": r.get("overview", "")[:200]
            }
            for r in result["results"][:10]
        ]
    }

@api_router.post("/movies/{movie_id}/set-tmdb")
async def set_movie_tmdb(movie_id: str, tmdb_id: int):
    """Set a specific TMDB ID for a movie and fetch its metadata."""
    movie = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    if not TMDB_API_KEY:
        raise HTTPException(status_code=400, detail="TMDB API key not configured")
    
    details = await get_movie_details(tmdb_id)
    
    if not details:
        raise HTTPException(status_code=404, detail="TMDB movie not found")
    
    # Download and cache poster locally
    poster_local_url = None
    backdrop_local_url = None
    tmdb_poster_path = details.get("poster_path")
    tmdb_backdrop_path = details.get("backdrop_path")
    
    if tmdb_poster_path:
        cached_poster = await download_and_cache_poster(tmdb_poster_path, "w500")
        if cached_poster:
            poster_filename = get_poster_filename(tmdb_poster_path)
            poster_local_url = f"/api/posters/w500/{poster_filename}"
    
    if tmdb_backdrop_path:
        cached_backdrop = await download_and_cache_backdrop(tmdb_backdrop_path, "w1280")
        if cached_backdrop:
            backdrop_filename = get_poster_filename(tmdb_backdrop_path)
            backdrop_local_url = f"/api/posters/backdrops/w1280/{backdrop_filename}"
    
    update_data = {
        "tmdb_id": details["id"],
        "title": details.get("title", movie.get("title")),
        "overview": details.get("overview"),
        "poster_path": poster_local_url or get_poster_url(tmdb_poster_path),
        "backdrop_path": backdrop_local_url or get_backdrop_url(tmdb_backdrop_path),
        "tmdb_poster_path": tmdb_poster_path,
        "tmdb_backdrop_path": tmdb_backdrop_path,
        "rating": details.get("vote_average"),
        "runtime": details.get("runtime"),
        "release_date": details.get("release_date"),
        "genres": [g["name"] for g in details.get("genres", [])],
        "metadata_fetched": True,
        "poster_cached": bool(poster_local_url)
    }
    
    if details.get("release_date"):
        try:
            update_data["year"] = int(details["release_date"][:4])
        except Exception:
            pass
    
    await db.movies.update_one(
        {"id": movie_id},
        {"$set": update_data}
    )
    
    updated = await db.movies.find_one({"id": movie_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

# Stats endpoint
@api_router.get("/stats")
async def get_stats():
    """Get library statistics."""
    total_movies = await db.movies.count_documents({})
    with_metadata = await db.movies.count_documents({"metadata_fetched": True})
    total_directories = await db.directories.count_documents({})
    total_collections = await db.collections.count_documents({})
    favorites_count = await db.movies.count_documents({"is_favorite": True})
    watchlist_count = await db.movies.count_documents({"is_watchlist": True})
    watched_count = await db.movies.count_documents({"watched": True})
    
    return {
        "total_movies": total_movies,
        "with_metadata": with_metadata,
        "without_metadata": total_movies - with_metadata,
        "total_directories": total_directories,
        "total_collections": total_collections,
        "favorites": favorites_count,
        "watchlist": watchlist_count,
        "watched": watched_count
    }

# ============ AUTH ENDPOINTS ============

@api_router.post("/auth/session")
async def process_auth_session(request: Request, response: Response):
    """
    Process session_id from Emergent Auth and create local session.
    REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    """
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Get session data from Emergent Auth
    try:
        async with httpx.AsyncClient() as http_client:
            auth_response = await http_client.get(
                EMERGENT_AUTH_SESSION_URL,
                headers={"X-Session-ID": session_id},
                timeout=10
            )
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            auth_data = auth_response.json()
    except httpx.RequestError as e:
        logging.error(f"Auth request error: {e}")
        raise HTTPException(status_code=500, detail="Auth service unavailable")
    
    email = auth_data.get("email")
    name = auth_data.get("name", "")
    picture = auth_data.get("picture")
    session_token = auth_data.get("session_token")
    
    if not email or not session_token:
        raise HTTPException(status_code=400, detail="Invalid auth data")
    
    # Find or create user
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info if changed
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "subscription_tier": "free",
            "movies_count": 0,
            "collections_count": 0,
            "stripe_customer_id": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    # Create session
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_EXPIRY_DAYS)
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Keep other active sessions (other tabs/devices); prune only expired ones
    now_utc = datetime.now(timezone.utc)
    await db.user_sessions.delete_many({"user_id": user_id, "$or": [{"expires_at": {"$lt": now_utc.isoformat()}}, {"expires_at": {"$lt": now_utc}}]})
    await db.user_sessions.insert_one(session_doc)
    
    # Set httpOnly cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=SESSION_EXPIRY_DAYS * 24 * 60 * 60
    )
    
    # Get user data
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return {
        "user_id": user_doc["user_id"],
        "email": user_doc["email"],
        "name": user_doc["name"],
        "picture": user_doc.get("picture"),
        "subscription_tier": user_doc["subscription_tier"],
        "movies_count": user_doc.get("movies_count", 0),
        "collections_count": user_doc.get("collections_count", 0)
    }

@api_router.get("/auth/me")
async def get_current_user_info(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Get current authenticated user info."""
    user = await get_current_user(request, session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    return UserResponse(
        user_id=user.user_id,
        email=user.email,
        name=user.name,
        picture=user.picture,
        subscription_tier=user.subscription_tier,
        movies_count=user.movies_count,
        collections_count=user.collections_count,
        referral_code=user.referral_code,
        referral_count=user.referral_count,
        created_at=user.created_at
    )

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, session_token: Optional[str] = Cookie(default=None)):
    """Logout and clear session."""
    token = session_token
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if token:
        await db.user_sessions.delete_many({"session_token": token})
    
    response.delete_cookie(
        key="session_token",
        path="/",
        secure=True,
        samesite="none"
    )
    
    return {"message": "Logged out successfully"}

# ============ STRIPE PAYMENT ENDPOINTS ============

@api_router.post("/stripe/create-checkout-session")
async def create_checkout_session(checkout_request: CheckoutRequest, request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Create Stripe checkout session for Pro tier upgrade."""
    user = await get_current_user(request, session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    if user.subscription_tier == "pro":
        raise HTTPException(status_code=400, detail="Already a Pro user")
    
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    origin_url = checkout_request.origin_url.rstrip("/")
    if not _is_own_origin(origin_url, request) or urlparse(origin_url).scheme not in ("https", "http"):
        raise HTTPException(status_code=400, detail="Invalid return address")
    success_url = f"{origin_url}/upgrade/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/upgrade"
    
    # Check for valid referral code and apply discount
    final_price = PRO_TIER_PRICE
    referrer_id = None
    
    if checkout_request.referral_code:
        referral_code = checkout_request.referral_code.strip().upper()
        # Find referrer by code
        referrer = await db.users.find_one(
            {"referral_code": referral_code, "subscription_tier": "pro"},
            {"_id": 0}
        )
        if referrer and referrer["user_id"] != user.user_id:
            final_price = PRO_TIER_DISCOUNTED_PRICE
            referrer_id = referrer["user_id"]
            logging.info(f"Applying referral discount. Code: {referral_code}, Referrer: {referrer_id}")
    
    offer_code = (checkout_request.offer_code or "").strip().upper()
    offer = await _get_offer(offer_code) if offer_code else None
    if offer and _offer_live(offer):
        final_price = min(final_price, _offer_price(offer["percent"]))
    else:
        offer_code = None

    # Initialize Stripe with live key
    stripe.api_key = STRIPE_API_KEY
    
    # Create checkout session
    metadata = {
        "user_id": user.user_id,
        "product": "obsidian_cinema_pro",
        "type": "one_time"
    }
    if offer_code:
        metadata["offer_code"] = offer_code
    if referrer_id:
        metadata["referrer_id"] = referrer_id
        metadata["referral_code"] = checkout_request.referral_code.strip().upper()
    
    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": PRO_TIER_CURRENCY,
                    "product_data": {
                        "name": "Obsidian Cinema Pro",
                        "description": "Unlimited movies, unlimited collections, priority support"
                    },
                    "unit_amount": final_price,
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata=metadata,
        )
        
        # Create payment transaction record
        transaction = {
            "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
            "user_id": user.user_id,
            "session_id": session.id,
            "amount": final_price,
            "currency": PRO_TIER_CURRENCY,
            "payment_status": "pending",
            "metadata": metadata,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.payment_transactions.insert_one(transaction)
        
        return {
            "url": session.url,
            "session_id": session.id,
            "amount": final_price,
            "discount_applied": referrer_id is not None
        }
    except stripe.error.StripeError as e:
        logging.error(f"Stripe checkout error: {e.user_message or e}")
        raise HTTPException(status_code=500, detail=f"Stripe error: {e.user_message or str(e)}")
    except Exception as e:
        logging.error(f"Checkout error: {e}")
        raise HTTPException(status_code=500, detail="Failed to create checkout session")

async def _email_license(email: str, name: Optional[str], license_key: str, idem: Optional[str] = None):
    from html import escape
    html = (
        '<table role="presentation" width="100%" style="background:#0b0b0d"><tr><td align="center" style="padding:32px 16px">'
        '<table role="presentation" width="520" style="max-width:520px;background:#141418;border:1px solid #26262c;border-radius:12px">'
        '<tr><td style="padding:28px;font-family:Arial,sans-serif;color:#e8e8ec">'
        '<p style="margin:0 0 4px;font-size:12px;letter-spacing:2px;color:#c0283c">OBSIDIAN CINEMA PRO</p>'
        f'<p style="margin:0 0 16px;font-size:20px;font-weight:bold">Thank you{", " + escape(name) if name else ""}!</p>'
        '<p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#b8b8c0">Here is your Pro licence key for the desktop app:</p>'
        f'<p style="margin:0 0 20px;padding:14px;background:#0b0b0d;border:1px dashed #c0283c;border-radius:8px;font-family:Consolas,monospace;font-size:18px;text-align:center;color:#ffffff">{escape(license_key)}</p>'
        '<p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:#b8b8c0">To activate: open Obsidian Cinema, go to <strong>License</strong>, paste the key and click <strong>Activate</strong>.</p>'
        '<p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#b8b8c0">You can also see your key any time by signing in at '
        '<a href="https://www.obsidiancinema.com" style="color:#e0475a">www.obsidiancinema.com</a>.</p>'
        '<p style="margin:0;font-size:12px;color:#77777f">Sent by Obsidian Cinema. Keep this key private; it works on one computer at a time.</p>'
        '</td></tr></table></td></tr></table>'
    )
    try:
        from emailer import send_email
        await send_email(to=[email], subject="Your Obsidian Cinema Pro licence key", html=html,
                         idempotency_key=idem or f"license-{license_key}")
        logging.info(f"License email sent to {email}")
        ok = True
    except Exception as e:
        logging.error(f"License email to {email} failed: {e}")
        ok = False
    await db.email_log.insert_one({"email": email.lower(), "license_key": license_key, "subject": "Your Obsidian Cinema Pro licence key",
                                   "sent": ok, "at": datetime.now(timezone.utc).isoformat()})
    return ok


def _request_host(request: Request) -> str:
    return (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(",")[0].strip()


TRUSTED_ORIGINS = {o.strip().rstrip("/") for o in os.environ["SITE_ORIGINS"].split(",") if o.strip()}


def _is_own_origin(origin: str, request: Request) -> bool:
    return origin.rstrip("/") in TRUSTED_ORIGINS or urlparse(origin).netloc == _request_host(request)


def _mask_key(key: Optional[str]) -> str:
    return f"{key[:8]}…" if key else "-"


_SIGNER = Ed25519PrivateKey.from_private_bytes(base64.b64decode(os.environ["LICENSE_SIGNING_KEY"]))


def _sign_licence(license_key: str, machine_id: str, email: Optional[str]) -> dict:
    """Signed proof the desktop app can check offline; editing it breaks the signature."""
    token = json.dumps({"k": license_key, "m": machine_id, "e": email or "", "t": datetime.now(timezone.utc).isoformat()}, separators=(",", ":"))
    return {"token": token, "sig": base64.b64encode(_SIGNER.sign(token.encode())).decode()}


async def ensure_license(user_id: str) -> Optional[dict]:
    """Create the user's licence once (safe to call from success page, webhook and admin) and email it."""
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "email": 1, "name": 1})
    if not user_doc:
        return None
    existing = await db.license_keys.find_one({"user_id": user_id}, {"_id": 0})
    if existing:
        return existing
    new_key = generate_license_key()
    try:
        res = await db.license_keys.update_one(
            {"purchase_owner": user_id},
            {"$setOnInsert": {
                "license_key": new_key, "user_id": user_id, "purchase_owner": user_id, "email": user_doc["email"],
                "is_active": True, "activated_machine_id": None, "activated_at": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }},
            upsert=True,
        )
    except DuplicateKeyError:
        return await db.license_keys.find_one({"user_id": user_id}, {"_id": 0})
    lic = await db.license_keys.find_one({"user_id": user_id}, {"_id": 0})
    if res.upserted_id is not None:
        logging.info(f"License key generated for user {user_id}: {_mask_key(new_key)}")
        sent = await _email_license(user_doc["email"], user_doc.get("name"), new_key)
        upd = {"emailed": sent}
        if sent:
            upd["last_emailed_at"] = datetime.now(timezone.utc).isoformat()
        await db.license_keys.update_one({"user_id": user_id}, {"$set": upd})
        lic.update(upd)
        await _alert_purchase(user_id, user_doc, new_key)
    return lic


async def _alert_purchase(user_id: str, user_doc: dict, license_key: str):
    from html import escape
    txn = await db.payment_transactions.find_one({"user_id": user_id, "payment_status": "paid"}, {"_id": 0, "amount": 1, "currency": 1}, sort=[("created_at", -1)])
    amount = f"${(txn.get('amount') or 0) / 100:.2f} {(txn.get('currency') or '').upper()}" if txn else "amount unknown"
    rows = [("Name", user_doc.get("name") or "—"), ("Email", user_doc["email"]), ("Licence key", license_key), ("Paid", amount),
            ("Time", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"))]
    html = ('<div style="font-family:Arial,sans-serif;color:#222"><p style="font-size:18px;font-weight:bold;margin:0 0 12px">New Pro purchase</p><table style="font-size:14px">'
            + "".join(f'<tr><td style="padding:4px 16px 4px 0;color:#777">{k}</td><td style="padding:4px 0"><strong>{escape(v)}</strong></td></tr>' for k, v in rows)
            + '</table><p style="font-size:12px;color:#999;margin-top:16px">The licence key was emailed to the buyer automatically.</p></div>')
    try:
        from emailer import send_email
        await send_email(to=[ADMIN_EMAIL], subject=f"New Pro purchase: {user_doc.get('name') or user_doc['email']}", html=html,
                         idempotency_key=f"purchase-alert-{license_key}")
    except Exception as e:
        logging.error(f"Purchase alert failed: {e}")


async def _alert_key_sharing(lic: dict, machine_id: str):
    """Email the admin when a key reports from a computer it isn't activated on (max once a day per key)."""
    from html import escape
    now = datetime.now(timezone.utc)
    cutoff = (now - timedelta(hours=24)).isoformat()
    claimed = await db.license_keys.update_one(
        {"license_key": lic["license_key"], "$or": [{"last_sharing_alert_at": {"$exists": False}}, {"last_sharing_alert_at": {"$lt": cutoff}}]},
        {"$set": {"last_sharing_alert_at": now.isoformat()}})
    if not claimed.modified_count:
        return
    week = (now - timedelta(days=7)).isoformat()
    machines = await db.usage_tracking.distinct("machine_id", {"license_key": lic["license_key"], "last_seen": {"$gte": week}})
    rows = [("Email", lic.get("email") or "—"), ("Licence key", lic["license_key"]),
            ("Activated on", lic.get("activated_machine_id") or "—"), ("Also seen on", machine_id),
            ("Computers this week", str(len(set(machines) | {machine_id})))]
    html = ('<div style="font-family:Arial,sans-serif;color:#222"><p style="font-size:18px;font-weight:bold;margin:0 0 12px">Licence used on another computer</p><table style="font-size:14px">'
            + "".join(f'<tr><td style="padding:4px 16px 4px 0;color:#777">{k}</td><td style="padding:4px 0"><strong>{escape(v)}</strong></td></tr>' for k, v in rows)
            + '</table><p style="font-size:12px;color:#999;margin-top:16px">Open Admin › Usage to review this buyer. You get at most one alert per key each day.</p></div>')
    try:
        from emailer import send_email
        await send_email(to=[ADMIN_EMAIL], subject=f"Licence used on another computer: {lic.get('email') or lic['license_key'][:8]}", html=html,
                         idempotency_key=f"sharing-{lic['license_key']}-{now.strftime('%Y%m%d')}")
    except Exception as e:
        logging.error(f"Sharing alert failed: {e}")


async def _send_move_summary():
    """Licences moved 2+ times in the last 30 days, emailed to the admin (skipped when there are none)."""
    from html import escape
    now = datetime.now(timezone.utc)
    since = (now - timedelta(days=30)).isoformat()
    rows = []
    async for lic in db.license_keys.find({"move_history.at": {"$gte": since}}, {"_id": 0, "license_key": 1, "email": 1, "move_history": 1}):
        recent = [m for m in lic.get("move_history", []) if (m.get("at") or "") >= since]
        if len(recent) >= 2:
            rows.append((lic.get("email") or "—", lic["license_key"], len(recent), max(m["at"] for m in recent)[:10],
                         ", ".join(sorted({m.get("by", "?") for m in recent}))))
    if not rows:
        logging.info("Move summary: no licences moved more than once")
        return 0
    rows.sort(key=lambda r: -r[2])
    th = "".join(f'<th style="text-align:left;padding:4px 12px 4px 0;color:#777;font-weight:normal">{h}</th>' for h in ("Email", "Licence key", "Moves (30 days)", "Last move", "Moved by"))
    body = "".join("<tr>" + "".join(f'<td style="padding:4px 12px 4px 0">{escape(str(c))}</td>' for c in r) + "</tr>" for r in rows)
    html = ('<div style="font-family:Arial,sans-serif;color:#222"><p style="font-size:18px;font-weight:bold;margin:0 0 12px">Weekly licence move summary</p>'
            f'<p style="font-size:14px;margin:0 0 12px">{len(rows)} licence(s) moved more than once in the last 30 days.</p>'
            f'<table style="font-size:13px;border-collapse:collapse"><tr>{th}</tr>{body}</table>'
            '<p style="font-size:12px;color:#999;margin-top:16px">Open Admin and click a buyer to see their full move history.</p></div>')
    from emailer import send_email
    await send_email(to=[ADMIN_EMAIL], subject=f"Weekly licence moves: {len(rows)} buyer(s) moved more than once", html=html,
                     idempotency_key=f"move-summary-{now.strftime('%G-W%V')}")
    return len(rows)


@api_router.post("/cron/move-summary")
async def cron_move_summary(request: Request, background_tasks: BackgroundTasks):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    import hmac
    auth = request.headers.get("authorization") or ""
    if not auth.startswith("Bearer ") or not hmac.compare_digest(auth[7:].encode(), os.environ["WEBHOOK_CRON_SECRET"].encode()):
        raise HTTPException(status_code=401, detail="Unauthorized")
    try:
        envelope = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid body")
    run_id = request.headers.get("x-webhook-id") or (envelope or {}).get("run_id") or str(uuid.uuid4())
    try:
        await db.cron_runs.insert_one({"_id": f"move-summary:{run_id}", "at": datetime.now(timezone.utc).isoformat()})
    except DuplicateKeyError:
        return {"ok": True, "duplicate": True}
    background_tasks.add_task(_send_move_summary)
    return {"ok": True}


@api_router.get("/stripe/checkout-status/{session_id}")
async def get_checkout_status(session_id: str, request: Request, background_tasks: BackgroundTasks, session_token: Optional[str] = Cookie(default=None)):
    """Get checkout session status and update user if paid.
    Auth is optional — session_id is the secret token. This allows
    the success page to work even if the cookie is lost during Stripe redirect.
    """
    user = await get_current_user(request, session_token)
    
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    stripe.api_key = STRIPE_API_KEY
    
    try:
        session = stripe.checkout.Session.retrieve(session_id)
        
        payment_status = "paid" if session.payment_status == "paid" else session.payment_status
        
        # Find transaction by session_id (don't filter by user_id since auth may be lost)
        transaction = await db.payment_transactions.find_one(
            {"session_id": session_id},
            {"_id": 0}
        )
        
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        tx_user_id = transaction["user_id"]
        
        # Update transaction and user if paid
        if payment_status == "paid" and transaction["payment_status"] != "paid":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": "paid", "status": session.status}}
            )
            
            # Look up the user who owns this transaction
            tx_user = await db.users.find_one({"user_id": tx_user_id}, {"_id": 0})
            if not tx_user:
                logging.error(f"User {tx_user_id} not found for transaction {session_id}")
                return {"status": session.status, "payment_status": payment_status}
            
            new_referral_code = generate_referral_code()
            
            await ensure_license(tx_user_id)
            
            update_data = {
                "subscription_tier": "pro",
                "referral_code": new_referral_code
            }
            
            referrer_id = transaction.get("metadata", {}).get("referrer_id")
            if referrer_id:
                update_data["referred_by"] = referrer_id
                result = await db.users.find_one_and_update(
                    {"user_id": referrer_id},
                    {"$inc": {"referral_count": 1}},
                    return_document=True,
                    projection={"_id": 0, "email": 1, "name": 1, "referral_count": 1}
                )
                
                if result:
                    logging.info(f"Referral credited to {referrer_id}, count: {result.get('referral_count', 1)}")
                
                logging.info(f"Referral credited to {referrer_id}")
            
            await db.users.update_one(
                {"user_id": tx_user_id},
                {"$set": update_data}
            )
            
            logging.info(f"User {tx_user_id} upgraded to Pro with referral code {new_referral_code}")

        elif session.status == "expired":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": "expired", "status": "expired"}}
            )
        
        return {
            "status": session.status,
            "payment_status": payment_status,
            "amount_total": session.amount_total,
            "currency": session.currency
        }
    except stripe.error.InvalidRequestError:
        raise HTTPException(status_code=404, detail="Checkout session not found")
    except stripe.error.StripeError as e:
        logging.error(f"Stripe status check error: {e}")
        raise HTTPException(status_code=500, detail=f"Stripe error: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Checkout status error: {e}")
        raise HTTPException(status_code=500, detail="Failed to check payment status")

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    """Handle Stripe webhook events."""
    if not STRIPE_API_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    stripe.api_key = STRIPE_API_KEY
    
    try:
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        event = stripe.Webhook.construct_event(
            body, signature, STRIPE_WEBHOOK_SECRET
        )
        
        # Process successful payment
        if event["type"] == "checkout.session.completed":
            session = event["data"]["object"]
            if session.get("payment_status") == "paid":
                user_id = session.get("metadata", {}).get("user_id")
                if user_id:
                    # Update transaction
                    await db.payment_transactions.update_one(
                        {"session_id": session["id"]},
                        {"$set": {"payment_status": "paid"}}
                    )
                    
                    # Upgrade user to Pro
                    await db.users.update_one(
                        {"user_id": user_id},
                        {"$set": {"subscription_tier": "pro"}}
                    )
                    await ensure_license(user_id)
                    
                    logging.info(f"Webhook: User {user_id} upgraded to Pro")
        
        return {"received": True}
    except Exception as e:
        logging.error(f"Webhook error: {e}")
        return {"received": True}  # Always return 200 to Stripe

# ============ USER TIER ENDPOINTS ============

@api_router.get("/user/limits")
async def get_user_limits(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Get user's current usage and limits."""
    user = await get_current_user(request, session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get actual counts from database
    movies_count = await db.movies.count_documents({"user_id": user.user_id})
    collections_count = await db.collections.count_documents({"user_id": user.user_id})
    
    # Update user counts
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"movies_count": movies_count, "collections_count": collections_count}}
    )
    
    return {
        "subscription_tier": user.subscription_tier,
        "movies": {
            "current": movies_count,
            "limit": None if user.subscription_tier == "pro" else FREE_TIER_MOVIE_LIMIT,
            "can_add": user.subscription_tier == "pro" or movies_count < FREE_TIER_MOVIE_LIMIT
        },
        "collections": {
            "current": collections_count,
            "limit": None if user.subscription_tier == "pro" else FREE_TIER_COLLECTION_LIMIT,
            "can_add": user.subscription_tier == "pro" or collections_count < FREE_TIER_COLLECTION_LIMIT
        },
        "pro_price": PRO_TIER_PRICE,
        "referral_code": user.referral_code,
        "referral_count": user.referral_count
    }

@api_router.get("/pricing")
async def get_pricing():
    """Get Pro tier pricing info (public endpoint)."""
    return {
        "pro_tier": {
            "price": PRO_TIER_PRICE / 100,
            "currency": PRO_TIER_CURRENCY,
            "type": "one_time",
            "features": [
                "Unlimited movies",
                "Unlimited collections",
                "Priority support",
                "Early access to new features"
            ]
        },
        "free_tier": {
            "price": 0,
            "features": [
                f"Up to {FREE_TIER_MOVIE_LIMIT} movies",
                f"Up to {FREE_TIER_COLLECTION_LIMIT} collections",
                "Basic features"
            ]
        }
    }

def _offer_price(percent: int) -> int:
    return round(PRO_TIER_PRICE * (100 - percent) / 100)


async def _get_offer(code: str) -> Optional[dict]:
    code = code.strip().upper()
    doc = await db.offers.find_one({"code": code}, {"_id": 0})
    if doc:
        return doc
    if code in UPGRADE_OFFERS:
        return {"code": code, "percent": UPGRADE_OFFERS[code], "ends_at": None, "active": True}
    return None


def _offer_live(offer: dict) -> bool:
    return offer.get("active", True) and not (offer.get("ends_at") and offer["ends_at"] <= datetime.now(timezone.utc).isoformat())


@api_router.get("/offers/{code}")
async def get_offer(code: str):
    offer = await _get_offer(code)
    if not offer:
        return {"valid": False}
    if not _offer_live(offer):
        return {"valid": False, "ended": True, "code": offer["code"]}
    return {"valid": True, "code": offer["code"], "percent": offer["percent"], "ends_at": offer.get("ends_at"),
            "price": PRO_TIER_PRICE / 100, "final_price": _offer_price(offer["percent"]) / 100}


class OfferIn(BaseModel):
    percent: int = Field(ge=1, le=90)
    ends_at: Optional[str] = None
    active: bool = True

    @model_validator(mode="after")
    def _check(self):
        self.ends_at = _iso_utc(self.ends_at, "End")
        return self


@api_router.get("/admin/offers")
async def admin_list_offers(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    offers = [await _get_offer(c) for c in UPGRADE_OFFERS]
    for o in offers:
        o["live"] = _offer_live(o)
        o["final_price"] = _offer_price(o["percent"]) / 100
    return {"offers": offers, "price": PRO_TIER_PRICE / 100}


@api_router.put("/admin/offers/{code}")
async def admin_update_offer(code: str, body: OfferIn, request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    code = code.strip().upper()
    if code not in UPGRADE_OFFERS:
        raise HTTPException(status_code=404, detail="Offer not found")
    await db.offers.update_one({"code": code}, {"$set": {"code": code, **body.model_dump()}}, upsert=True)
    return await _get_offer(code)


@api_router.get("/referral/validate/{code}")
async def validate_referral_code(code: str):
    """Validate a referral code and return discount info."""
    referral_code = code.strip().upper()
    
    # Find referrer by code
    referrer = await db.users.find_one(
        {"referral_code": referral_code, "subscription_tier": "pro"},
        {"_id": 0, "name": 1, "referral_code": 1}
    )
    
    if not referrer:
        return {
            "valid": False,
            "message": "Invalid referral code"
        }
    
    return {
        "valid": True,
        "code": referral_code,
        "referrer_name": referrer.get("name", "A Pro user"),
        "discount": REFERRAL_DISCOUNT,
        "final_price": PRO_TIER_DISCOUNTED_PRICE,
        "message": f"${REFERRAL_DISCOUNT} discount applied!"
    }

# ============ LICENSE KEY ENDPOINTS (Desktop App) ============

class LicenseActivateRequest(BaseModel):
    license_key: str
    machine_id: str  # Unique identifier for the machine

@api_router.post("/license/generate")
async def generate_license_for_user(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Generate a license key for a Pro user. Called after successful Stripe payment."""
    user = await require_user(request, session_token)
    
    if user.subscription_tier != "pro":
        raise HTTPException(status_code=403, detail="Only Pro users can generate license keys")
    
    # Check if user already has a license key
    existing = await db.license_keys.find_one({"user_id": user.user_id}, {"_id": 0})
    if existing:
        return {
            "license_key": existing["license_key"],
            "email": existing["email"],
            "is_activated": existing.get("activated_machine_id") is not None,
            "created_at": existing["created_at"]
        }
    
    # Generate new license key
    license_key = generate_license_key()
    license_doc = {
        "license_key": license_key,
        "user_id": user.user_id,
        "email": user.email,
        "is_active": True,
        "activated_machine_id": None,
        "activated_at": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.license_keys.insert_one(license_doc)
    
    return {
        "license_key": license_key,
        "email": user.email,
        "is_activated": False,
        "created_at": license_doc["created_at"],
        "message": "License key generated! Use this key to activate the desktop app."
    }

@api_router.get("/license/my-license")
async def get_my_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Get the current user's license key (if they have one)."""
    user = await require_user(request, session_token)
    
    license_doc = await _user_license(user)
    
    if not license_doc:
        return {
            "has_license": False,
            "message": "No license key found. Pro subscription required."
        }
    
    return {
        "has_license": True,
        "license_key": license_doc["license_key"],
        "email": license_doc["email"],
        "is_active": license_doc.get("is_active", True),
        "is_activated": license_doc.get("activated_machine_id") is not None,
        "activated_machine_id": license_doc.get("activated_machine_id"),
        "activated_at": license_doc.get("activated_at"),
        "created_at": license_doc.get("created_at")
    }


SELF_MOVE_COOLDOWN_DAYS = 7


async def _user_license(user) -> Optional[dict]:
    return await db.license_keys.find_one({"user_id": user.user_id}, {"_id": 0}) or \
        await db.license_keys.find_one({"email": {"$regex": f"^{re.escape(user.email)}$", "$options": "i"}}, {"_id": 0})


def _next_self_move(lic: dict) -> Optional[str]:
    last = lic.get("last_self_move_at")
    if not last:
        return None
    nxt = datetime.fromisoformat(last) + timedelta(days=SELF_MOVE_COOLDOWN_DAYS)
    return nxt.isoformat() if nxt > datetime.now(timezone.utc) else None


@api_router.get("/license/my-computers")
async def my_computers(request: Request, session_token: Optional[str] = Cookie(default=None)):
    user = await require_user(request, session_token)
    lic = await _user_license(user)
    if not lic:
        return {"computers": [], "next_move_at": None}
    retired = {m["machine_id"] for m in lic.get("retired_machines", [])}
    rows = await db.usage_tracking.find({"license_key": lic["license_key"]}, {"_id": 0, "machine_id": 1, "version": 1, "movie_count": 1, "last_seen": 1, "first_seen": 1}).sort("last_seen", -1).to_list(20)
    for r in rows:
        r["registered"] = r["machine_id"] == lic.get("activated_machine_id")
        r["retired"] = r["machine_id"] in retired
    return {"computers": rows, "next_move_at": _next_self_move(lic), "is_active": lic.get("is_active", True)}


@api_router.post("/license/move-self")
async def move_self(request: Request, session_token: Optional[str] = Cookie(default=None)):
    user = await require_user(request, session_token)
    body = await request.json()
    machine_id = (body.get("machine_id") or "").strip()
    lic = await _user_license(user)
    if not lic or not machine_id:
        raise HTTPException(status_code=400, detail="No licence or computer given")
    nxt = _next_self_move(lic)
    if nxt:
        raise HTTPException(status_code=429, detail=f"You can move your licence again after {nxt[:10]}")
    await _move_license(lic, machine_id, {"last_self_move_at": datetime.now(timezone.utc).isoformat()}, by="website")
    logging.info(f"User {user.email} moved licence {_mask_key(lic['license_key'])} to {machine_id}")
    return {"success": True}


@api_router.post("/license/move-here")
async def move_here(data: LicenseActivateRequest):
    """Desktop app: move the buyer's licence to this computer (same 7-day limit as the website)."""
    license_key, machine_id = data.license_key.strip().upper(), data.machine_id.strip()
    lic = await db.license_keys.find_one({"license_key": license_key}, {"_id": 0})
    if not lic or not machine_id:
        raise HTTPException(status_code=404, detail="Licence not found")
    nxt = _next_self_move(lic)
    if nxt:
        raise HTTPException(status_code=429, detail=f"You can move your licence again after {nxt[:10]}")
    await _move_license(lic, machine_id, {"last_self_move_at": datetime.now(timezone.utc).isoformat()}, by="app")
    await db.usage_tracking.update_one({"machine_id": machine_id}, {"$set": {"license_key": license_key, "is_pro": True}})
    logging.info(f"Licence {_mask_key(license_key)} moved from the app to {machine_id}")
    return {"success": True, **_sign_licence(license_key, machine_id, lic.get("email"))}

@api_router.post("/license/activate")
async def activate_license(data: LicenseActivateRequest):
    """Activate a license key on a specific machine. Used by the desktop app."""
    license_key = data.license_key.strip().upper()
    machine_id = data.machine_id.strip()
    
    if not license_key or not machine_id:
        raise HTTPException(status_code=400, detail="License key and machine ID are required")
    
    # Find the license
    license_doc = await db.license_keys.find_one({"license_key": license_key}, {"_id": 0})
    
    if not license_doc:
        return {
            "success": False,
            "error": "invalid_key",
            "message": "Invalid license key. Please check and try again."
        }
    
    if not license_doc.get("is_active", True):
        return {
            "success": False,
            "error": "deactivated",
            "message": "This license key has been deactivated. Please contact support."
        }
    
    # Check if already activated on a different machine
    existing_machine = license_doc.get("activated_machine_id")
    if existing_machine and existing_machine != machine_id:
        return {
            "success": False,
            "error": "already_activated",
            "message": "This license is already activated on another device. Please deactivate it first or contact support."
        }
    
    # Activate the license on this machine
    await db.license_keys.update_one(
        {"license_key": license_key},
        {"$set": {
            "activated_machine_id": machine_id,
            "activated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    # Show Pro on the admin Usage list right away, not only after the app's next check-in
    await db.usage_tracking.update_one({"machine_id": machine_id}, {"$set": {"license_key": license_key, "is_pro": True}})
    
    # Get user info for response
    user_doc = await db.users.find_one({"user_id": license_doc["user_id"]}, {"_id": 0, "email": 1, "name": 1})
    
    return {
        "success": True,
        "message": "License activated successfully! Enjoy Obsidian Cinema Pro.",
        "email": license_doc.get("email"),
        "user_name": user_doc.get("name") if user_doc else None,
        "subscription_tier": "pro",
        **_sign_licence(license_key, machine_id, license_doc.get("email")),
    }

@api_router.post("/license/validate")
async def validate_license(data: LicenseActivateRequest):
    """Validate a license key for a specific machine. Used by desktop app on startup."""
    license_key = data.license_key.strip().upper()
    machine_id = data.machine_id.strip()
    
    if not license_key or not machine_id:
        return {"valid": False, "error": "missing_data"}
    
    # Find the license
    license_doc = await db.license_keys.find_one({"license_key": license_key}, {"_id": 0})
    
    if not license_doc:
        return {"valid": False, "error": "invalid_key", "message": "License key not found"}
    
    if not license_doc.get("is_active", True):
        return {"valid": False, "error": "deactivated", "message": "License has been deactivated"}
    
    # Check machine ID matches
    activated_machine = license_doc.get("activated_machine_id")
    if activated_machine and activated_machine != machine_id:
        # A new computer gets 7 days of Pro (counted by the server) to move the licence here
        now = datetime.now(timezone.utc)
        await db.licence_grace.update_one({"license_key": license_key, "machine_id": machine_id},
                                          {"$setOnInsert": {"first_seen": now.isoformat()}}, upsert=True)
        g = await db.licence_grace.find_one({"license_key": license_key, "machine_id": machine_id}, {"_id": 0})
        grace_until = datetime.fromisoformat(g["first_seen"]) + timedelta(days=7)
        return {
            "valid": False,
            "error": "machine_mismatch",
            "message": "License is activated on a different device",
            "in_grace": now < grace_until,
            "grace_until": grace_until.isoformat(),
            "next_move": _next_self_move(license_doc),
        }
    
    # If not yet activated on a machine, bind it now (auto-activate on first validate)
    if not activated_machine and machine_id:
        await db.license_keys.update_one(
            {"license_key": license_key},
            {"$set": {
                "activated_machine_id": machine_id,
                "activated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
    
    return {
        "valid": True,
        "email": license_doc.get("email"),
        "subscription_tier": "pro",
        "is_activated": True,
        **_sign_licence(license_key, machine_id, license_doc.get("email")),
    }

@api_router.post("/license/deactivate")
async def deactivate_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Deactivate the license from the current machine. Allows reactivation on another device."""
    user = await require_user(request, session_token)
    
    # Find user's license
    license_doc = await db.license_keys.find_one({"user_id": user.user_id}, {"_id": 0})
    
    if not license_doc:
        raise HTTPException(status_code=404, detail="No license found")
    
    if not license_doc.get("activated_machine_id"):
        return {"message": "License is not currently activated on any device"}
    nxt = _next_self_move(license_doc)
    if nxt:
        raise HTTPException(status_code=429, detail=f"You can move your licence again after {nxt[:10]}")
    
    # Clear the machine activation
    await db.license_keys.update_one(
        {"user_id": user.user_id},
        {"$set": {
            "activated_machine_id": None,
            "activated_at": None,
            "last_self_move_at": datetime.now(timezone.utc).isoformat(),
        },
         "$push": {"move_history": {"from": license_doc["activated_machine_id"], "to": None, "at": datetime.now(timezone.utc).isoformat(), "by": "deactivate"}}}
    )
    
    return {
        "success": True,
        "message": "License deactivated. You can now activate it on another device."
    }

GITHUB_REPO = "Behonkus/obsidian-cinema"

_latest_release_cache = {"data": None, "at": 0.0}

@api_router.get("/latest-version")
async def latest_version():
    """Newest PUBLISHED desktop release and its website download file (drafts are invisible to this GitHub call)."""
    import time
    if _latest_release_cache["data"] and time.time() - _latest_release_cache["at"] < 600:
        return _latest_release_cache["data"]
    try:
        async with httpx.AsyncClient(timeout=8) as client_http:
            resp = await client_http.get(f"https://api.github.com/repos/{GITHUB_REPO}/releases/latest",
                                         headers={"Accept": "application/vnd.github.v3+json"})
        if resp.status_code == 200:
            r = resp.json()
            assets = r.get("assets", [])
            pick = next((x for x in assets if x["name"].endswith(".zip")), None) or next((x for x in assets if x["name"].endswith(".exe")), None)
            data = {"version": (r.get("tag_name") or "").lstrip("v") or None, "published_at": r.get("published_at"),
                    "file_name": pick and pick["name"], "size_bytes": pick and pick["size"],
                    "sha256": pick and (pick.get("digest") or "").replace("sha256:", "") or None}
            if data["version"]:
                _latest_release_cache.update(data=data, at=time.time())
    except Exception:
        pass
    return _latest_release_cache["data"] or {"version": None}

@api_router.get("/download/windows")
async def download_windows():
    """Redirect to the latest Windows installer from GitHub releases."""
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client_http:
            resp = await client_http.get(
                f"https://api.github.com/repos/{GITHUB_REPO}/releases/latest",
                headers={"Accept": "application/vnd.github.v3+json"}
            )
            if resp.status_code == 200:
                assets = resp.json().get("assets", [])
                # Prefer .zip to avoid SmartScreen, fall back to .exe
                for ext in [".zip", ".exe"]:
                    for asset in assets:
                        if asset["name"].endswith(ext):
                            return RedirectResponse(url=asset["browser_download_url"])
        return RedirectResponse(url=f"https://github.com/{GITHUB_REPO}/releases/latest")
    except Exception:
        return RedirectResponse(url=f"https://github.com/{GITHUB_REPO}/releases/latest")

# ===================== AI Movie Suggestions =====================

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

class MovieSummary(BaseModel):
    id: str
    title: str = ""
    year: Optional[Any] = None
    genres: Optional[List[Any]] = None
    overview: Optional[str] = None
    rating: Optional[Any] = None

    @model_validator(mode='before')
    @classmethod
    def normalize_fields(cls, data):
        if not isinstance(data, dict):
            return data
        # Normalize id to string
        if 'id' in data and data['id'] is not None:
            data['id'] = str(data['id'])
        # Normalize genres: TMDB objects to strings
        if 'genres' in data and data['genres']:
            normalized = []
            for g in data['genres']:
                if isinstance(g, dict) and 'name' in g:
                    normalized.append(g['name'])
                elif isinstance(g, str):
                    normalized.append(g)
                else:
                    normalized.append(str(g))
            data['genres'] = normalized
        # Normalize year to int or None
        if 'year' in data and data['year'] is not None:
            try:
                yr = str(data['year']).strip()
                data['year'] = int(yr) if yr else None
            except (ValueError, TypeError):
                data['year'] = None
        # Normalize rating to float or None
        if 'rating' in data and data['rating'] is not None:
            try:
                data['rating'] = float(data['rating'])
            except (ValueError, TypeError):
                data['rating'] = None
        return data

class SuggestionRequest(BaseModel):
    selected_movie: MovieSummary
    library_movies: List[MovieSummary]
    activity_context: Optional[str] = None

class SuggestionItem(BaseModel):
    id: str
    title: str
    reason: str

class SuggestionResponse(BaseModel):
    suggestions: List[SuggestionItem]

_AI_HITS: Dict[str, list] = {}


@api_router.post("/ai/suggestions", response_model=SuggestionResponse)
async def get_ai_suggestions(request: Request):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI service not configured")

    # Per-IP limit and size caps so strangers can't run up the AI bill
    ip = (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "")).split(",")[0].strip()
    now_t = time.time()
    hits = [t for t in _AI_HITS.get(ip, []) if now_t - t < 60]
    if len(hits) >= 10:
        raise HTTPException(status_code=429, detail="Too many suggestion requests, try again in a minute")
    _AI_HITS[ip] = hits + [now_t]
    if int(request.headers.get("content-length") or 0) > 3_000_000:
        raise HTTPException(status_code=413, detail="Request too large")

    # Parse body manually to log validation errors
    try:
        body = await request.json()
        req = SuggestionRequest(**body)
        req.activity_context = (req.activity_context or "")[:2000] or None
        req.library_movies = req.library_movies[:3000]
    except Exception as e:
        logging.error(f"AI suggestions validation error: {e}")
        logging.error(f"Request body keys: {list(body.keys()) if isinstance(body, dict) else 'not a dict'}")
        if isinstance(body, dict) and 'selected_movie' in body:
            sm = body['selected_movie']
            logging.error(f"selected_movie sample: id={sm.get('id')}, title={sm.get('title')}, genres={sm.get('genres', [])[:2]}, year={sm.get('year')}, rating={sm.get('rating')}")
        raise HTTPException(status_code=422, detail=str(e))

    selected = req.selected_movie
    # Filter out the selected movie from candidates
    candidates = [m for m in req.library_movies if m.id != selected.id]
    if not candidates:
        return SuggestionResponse(suggestions=[])

    # Build a compact list of library movies for the prompt
    lib_lines = []
    for m in candidates[:200]:  # cap to avoid token overflow
        parts = [f"ID:{m.id}", f"Title:{m.title}"]
        if m.year: parts.append(f"Year:{m.year}")
        if m.genres: parts.append(f"Genres:{','.join(m.genres[:3])}")
        if m.rating: parts.append(f"Rating:{m.rating}")
        if m.overview: parts.append(f"Synopsis:{m.overview[:80]}")
        lib_lines.append(" | ".join(parts))

    library_text = "\n".join(lib_lines)

    sel_info = f"Title: {selected.title}"
    if selected.year: sel_info += f"\nYear: {selected.year}"
    if selected.genres: sel_info += f"\nGenres: {', '.join(selected.genres)}"
    if selected.rating: sel_info += f"\nRating: {selected.rating}"
    if selected.overview: sel_info += f"\nSynopsis: {selected.overview[:200]}"

    system_msg = (
        "You are a movie recommendation engine. The user has a personal movie library and you know which movies they watch and click on most. "
        "Based on their viewing activity and the selected movie, suggest up to 5 other movies FROM THEIR LIBRARY that they would enjoy. "
        "Prioritize movies that match the user's demonstrated taste through their activity patterns. "
        "Consider title similarity, themes, era, tone, and the types of movies they engage with most. "
        "Genre data may be sparse — rely primarily on titles, ratings, and the activity context provided. "
        "ONLY suggest movies that appear in the provided library list. "
        "Return ONLY valid JSON — an array of objects with keys: id, title, reason. "
        "The reason should be 1 concise sentence explaining why this movie fits their taste. "
        "Example: [{\"id\":\"abc\",\"title\":\"Movie Name\",\"reason\":\"Based on your frequent viewing of action thrillers, this is a great match.\"}]"
    )

    activity_info = ""
    if req.activity_context:
        activity_info = f"\n\nUSER ACTIVITY:\n{req.activity_context}"

    user_text = f"SELECTED MOVIE:\n{sel_info}{activity_info}\n\nMY LIBRARY:\n{library_text}\n\nSuggest up to 5 movies from my library based on my viewing habits and the selected movie. Return ONLY the JSON array."

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"suggest-{uuid.uuid4().hex[:8]}",
            system_message=system_msg,
        ).with_model("openai", "gpt-4.1-mini")

        response = await chat.send_message(UserMessage(text=user_text))

        # Parse JSON from response
        resp_text = response.strip()
        # Handle markdown code fences
        if resp_text.startswith("```"):
            resp_text = resp_text.split("\n", 1)[-1].rsplit("```", 1)[0].strip()

        suggestions_raw = json.loads(resp_text)
        valid_ids = {m.id for m in candidates}
        suggestions = []
        for s in suggestions_raw:
            if isinstance(s, dict) and s.get("id") in valid_ids:
                suggestions.append(SuggestionItem(
                    id=s["id"],
                    title=s.get("title", ""),
                    reason=s.get("reason", "Similar movie from your library")
                ))
        return SuggestionResponse(suggestions=suggestions[:5])
    except json.JSONDecodeError:
        logging.error(f"AI returned non-JSON response: {response[:200] if response else 'empty'}")
        raise HTTPException(status_code=500, detail="AI returned invalid response")
    except Exception as e:
        logging.error(f"AI suggestion error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# Include the router (moved below admin endpoints)

# ── Admin Panel ──────────────────────────────────────────────
ADMIN_EMAIL = "billrules@gmail.com"

async def require_admin(request: Request, session_token: Optional[str] = Cookie(default=None)) -> User:
    user = await require_user(request, session_token)
    if user.email != ADMIN_EMAIL:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

@api_router.get("/admin/users")
async def admin_get_users(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    users = await db.users.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for u in users:
        if isinstance(u.get("created_at"), datetime):
            u["created_at"] = u["created_at"].isoformat()
    return {"users": users}

@api_router.get("/admin/licenses")
async def admin_get_licenses(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    licenses = await db.license_keys.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lic in licenses:
        for field in ["created_at", "activated_at"]:
            if isinstance(lic.get(field), datetime):
                lic[field] = lic[field].isoformat()
    have = {lic.get("user_id") for lic in licenses}
    have_emails = {(lic.get("email") or "").lower() for lic in licenses}
    pro_users = await db.users.find({"subscription_tier": "pro"}, {"_id": 0, "user_id": 1, "email": 1, "name": 1, "created_at": 1}).to_list(5000)
    missing = [u for u in pro_users if u.get("user_id") not in have and (u.get("email") or "").lower() not in have_emails]
    for u in missing:
        if isinstance(u.get("created_at"), datetime):
            u["created_at"] = u["created_at"].isoformat()
    return {"licenses": licenses, "pro_without_license": missing}


@api_router.post("/admin/licenses/resend")
async def admin_resend_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    lic = await db.license_keys.find_one({"license_key": body.get("license_key")}, {"_id": 0})
    if not lic:
        raise HTTPException(status_code=404, detail="License key not found")
    if not lic.get("email"):
        raise HTTPException(status_code=400, detail="This licence has no email address")
    last = lic.get("last_emailed_at")
    if last and (datetime.now(timezone.utc) - datetime.fromisoformat(last)).total_seconds() < 60:
        raise HTTPException(status_code=429, detail="Already sent a minute ago, please wait")
    user_doc = await db.users.find_one({"user_id": lic.get("user_id")}, {"_id": 0, "name": 1}) if lic.get("user_id") else None
    now = datetime.now(timezone.utc).isoformat()
    sent = await _email_license(lic["email"], (user_doc or {}).get("name"), lic["license_key"], idem=f"license-resend-{lic['license_key']}-{now}")
    if not sent:
        raise HTTPException(status_code=422, detail=f"Email could not be delivered to {lic['email']}")
    await db.license_keys.update_one({"license_key": lic["license_key"]}, {"$set": {"emailed": True, "last_emailed_at": now}})
    return {"email": lic["email"], "sent": True}


@api_router.post("/admin/licenses/issue")
async def admin_issue_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    user_id = body.get("user_id")
    if not user_id:
        raise HTTPException(status_code=400, detail="user_id required")
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "subscription_tier": 1, "email": 1})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    if user_doc.get("subscription_tier") != "pro":
        raise HTTPException(status_code=400, detail="User is not Pro")
    same_email = await db.license_keys.find_one({"email": {"$regex": f"^{re.escape(user_doc.get('email') or '')}$", "$options": "i"}, "user_id": {"$ne": user_id}}, {"_id": 0, "license_key": 1})
    if same_email:
        raise HTTPException(status_code=409, detail=f"{user_doc.get('email')} already has licence {same_email['license_key']}")
    lic = await ensure_license(user_id)
    return {"license_key": lic["license_key"], "email": lic["email"], "emailed": lic.get("emailed", False)}

@api_router.post("/admin/licenses/revoke")
async def admin_revoke_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    key = body.get("license_key")
    if not key:
        raise HTTPException(status_code=400, detail="license_key required")
    result = await db.license_keys.update_one({"license_key": key}, {"$set": {"is_active": False}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="License key not found")
    return {"success": True, "message": f"License {key} revoked"}

@api_router.post("/admin/licenses/reactivate")
async def admin_reactivate_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    key = body.get("license_key")
    if not key:
        raise HTTPException(status_code=400, detail="license_key required")
    result = await db.license_keys.update_one({"license_key": key}, {"$set": {"is_active": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="License key not found")
    return {"success": True, "message": f"License {key} reactivated"}

@api_router.post("/admin/licenses/reset-machine")
async def admin_reset_machine(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    key = body.get("license_key")
    if not key:
        raise HTTPException(status_code=400, detail="license_key required")
    result = await db.license_keys.update_one(
        {"license_key": key},
        {"$set": {"activated_machine_id": None, "activated_at": None}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="License key not found")
    return {"success": True, "message": f"Machine lock cleared for {key}"}


@api_router.post("/admin/licenses/move")
async def admin_move_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    key, machine_id = body.get("license_key"), (body.get("machine_id") or "").strip()
    if not key or not machine_id:
        raise HTTPException(status_code=400, detail="license_key and machine_id required")
    lic = await db.license_keys.find_one({"license_key": key}, {"_id": 0, "activated_machine_id": 1, "is_active": 1})
    if not lic:
        raise HTTPException(status_code=404, detail="License key not found")
    old = await _move_license(lic | {"license_key": key}, machine_id)
    return {"success": True, "message": f"Licence {key} moved to the new computer", "retired": old}


async def _move_license(lic: dict, machine_id: str, extra: Optional[dict] = None, by: str = "admin") -> Optional[str]:
    key = lic["license_key"]
    if not lic.get("is_active", True):
        raise HTTPException(status_code=400, detail="This licence is revoked; reactivate it first")
    if not await db.usage_tracking.find_one({"machine_id": machine_id, "license_key": key}, {"_id": 1}):
        raise HTTPException(status_code=400, detail="That computer has never checked in with this key")
    old = lic.get("activated_machine_id")
    if old == machine_id:
        raise HTTPException(status_code=400, detail="Licence is already registered to this computer")
    now = datetime.now(timezone.utc).isoformat()
    await db.license_keys.update_one({"license_key": key}, {"$set": {"activated_machine_id": machine_id, "activated_at": now, **(extra or {})},
                                                           "$pull": {"retired_machines": {"machine_id": machine_id}}})
    await db.license_keys.update_one({"license_key": key}, {"$push": {"move_history": {"from": old, "to": machine_id, "at": now, "by": by}}})
    if old:
        await db.license_keys.update_one({"license_key": key}, {"$push": {"retired_machines": {"machine_id": old, "retired_at": now}}})
    return old


def _email_ci(email: str) -> dict:
    return {"$regex": f"^{re.escape(email)}$", "$options": "i"}


@api_router.get("/admin/customer")
async def admin_customer(email: str, request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    email = email.strip()
    user = await db.users.find_one({"email": _email_ci(email)}, {"_id": 0})
    if user and isinstance(user.get("created_at"), datetime):
        user["created_at"] = user["created_at"].isoformat()
    lic_q = {"$or": [{"email": _email_ci(email)}] + ([{"user_id": user["user_id"]}] if user else [])}
    licenses = await db.license_keys.find(lic_q, {"_id": 0}).to_list(50)
    payments = await db.payment_transactions.find({"user_id": user["user_id"]}, {"_id": 0, "metadata": 0}).sort("created_at", -1).to_list(50) if user else []
    keys = [lic["license_key"] for lic in licenses]
    home = {lic.get("activated_machine_id") for lic in licenses if lic.get("activated_machine_id")}
    retired = {m["machine_id"] for lic in licenses for m in lic.get("retired_machines", [])}
    computers = await db.usage_tracking.find({"$or": [{"license_key": {"$in": keys}}, {"machine_id": {"$in": list(home)}}]}, {"_id": 0}).sort("last_seen", -1).to_list(100)
    for c in computers:
        c["registered"] = c.get("machine_id") in home
        c["retired"] = c.get("machine_id") in retired
    emails = await db.email_log.find({"email": email.lower()}, {"_id": 0}).sort("at", -1).to_list(50)
    note = await db.admin_notes.find_one({"email": email.lower()}, {"_id": 0})
    for c in [user, *licenses, *payments]:
        for f in ("created_at", "activated_at"):
            if c and isinstance(c.get(f), datetime):
                c[f] = c[f].isoformat()
    return {"email": email, "user": user, "licenses": licenses, "payments": payments, "computers": computers,
            "emails": emails, "notes": (note or {}).get("notes", ""), "notes_updated_at": (note or {}).get("updated_at")}


@api_router.put("/admin/customer/notes")
async def admin_customer_notes(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    email = (body.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="email required")
    now = datetime.now(timezone.utc).isoformat()
    await db.admin_notes.update_one({"email": email}, {"$set": {"email": email, "notes": str(body.get("notes", ""))[:5000], "updated_at": now}}, upsert=True)
    return {"success": True, "updated_at": now}

@api_router.post("/admin/licenses/delete")
async def admin_delete_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    key = body.get("license_key")
    if not key:
        raise HTTPException(status_code=400, detail="license_key required")
    result = await db.license_keys.delete_one({"license_key": key})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="License key not found")
    return {"success": True, "message": f"License {key} permanently deleted"}


@api_router.post("/admin/licenses/gift")
async def admin_gift_license(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    body = await request.json()
    email = body.get("email", "gift@obsidiancinema.com")
    note = body.get("note", "")
    license_key = generate_license_key()
    license_doc = {
        "license_key": license_key,
        "user_id": "admin_gift",
        "email": email,
        "is_active": True,
        "activated_machine_id": None,
        "activated_at": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "gift": True,
        "gift_note": note,
    }
    await db.license_keys.insert_one(license_doc)
    return {"success": True, "license_key": license_key, "email": email}

@api_router.get("/admin/stats")
async def admin_get_stats(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    total_users = await db.users.count_documents({})
    pro_users = await db.users.count_documents({"subscription_tier": "pro"})
    free_users = total_users - pro_users
    total_licenses = await db.license_keys.count_documents({})
    active_licenses = await db.license_keys.count_documents({"is_active": True})
    gift_licenses = await db.license_keys.count_documents({"gift": True})
    total_revenue = await db.payment_transactions.count_documents({"payment_status": "paid"})
    revenue_pipeline = db.payment_transactions.aggregate([
        {"$match": {"payment_status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ])
    revenue_total = 0
    async for doc in revenue_pipeline:
        revenue_total = doc.get("total", 0)
    recent_txns = await db.payment_transactions.find(
        {"payment_status": "paid"}, {"_id": 0}
    ).sort("created_at", -1).limit(10).to_list(10)
    for t in recent_txns:
        if isinstance(t.get("created_at"), datetime):
            t["created_at"] = t["created_at"].isoformat()
    return {
        "total_users": total_users,
        "pro_users": pro_users,
        "free_users": free_users,
        "total_licenses": total_licenses,
        "active_licenses": active_licenses,
        "gift_licenses": gift_licenses,
        "total_transactions": total_revenue,
        "total_revenue": revenue_total,
        "recent_transactions": recent_txns,
    }


# ── Changelog (shown in the desktop update pop-up and What's New screen) ──

CHANGELOG = [
    {
        "version": "1.8.0",
        "date": "2026-12",
        "spotlight": [
            {"title": "Now in 12 languages", "text": "Switch the whole app from the flag at the top, and get movie titles, synopses and posters from TMDB in your language too.", "image": "/promo/languages.jpg"},
            {"title": "Library care, all in Tools", "text": "Find cards with missing files, re-link whole drives in one go, see which drives are unplugged, and restore a daily backup.", "image": "/promo/library-care.jpg"},
        ],
        "highlights": [
            "12 languages: English, German, Spanish, French, Ukrainian, Brazilian Portuguese, Italian, Polish, Dutch, Russian, Simplified Chinese and Japanese, with local numbers, dates, genres and plurals",
            "Movie details in your language from TMDB; your English details are kept and come back instantly when you switch back, and your own titles and posters are never replaced",
            "Daily automatic backups when the app opens, the last 5 kept, and any of them can be restored from Tools or Settings",
            "New Tools pages: Find cards with missing files (with a count in the Tools menu), Re-link Moved Files for several drives at once, Duplicate Detection and Update library automatically",
            "Unplugged drives are named in the library with how many cards are waiting on each, plus a Check again button",
            "Manage Folders: point a moved folder at its new drive with a folder picker, and a sample check confirms the files are there",
            "Five new auto-made poster looks: Noir, Pulp, Bold blocks, Film strip and Marquee",
            "Stats: choose the minimum number of films for the Top-Rated Directors and Actors lists",
            "Pro stays unlocked offline indefinitely once activated",
            "Fixed: the first-run welcome screen could flash before a large library loaded; a short branded loading screen now shows instead",
        ],
    },
    {
        "version": "1.7.10",
        "date": "2026-12",
        "highlights": [
            "Fixed: the Stats page could take a long time to open on large libraries with many franchises; it now opens in well under a second",
            "Faster Franchise Vault on big collections: it opens instantly, shows franchises 60 at a time as you scroll, checks TMDB several times faster with a live progress count, and no longer slows the app while it works",
            "New: \"Merge this card into another\" — the Merge parts button on movie cards can now add the open card to another card as a part, as well as merging other cards into it",
        ],
    },
    {
        "version": "1.7.9",
        "date": "2026-12",
        "spotlight": [
            {"title": "Meet the Franchise Vault", "text": "Every series you own in one place: what's complete, what's missing and what's coming next — then watch them in order.", "image": "/promo/franchise-vault.jpg"},
            {"title": "Search by what happens", "text": "Switch on Smart and type \"ocean\", \"heist\" or \"fast cars\" — it finds films by their story, not just their title.", "image": "/promo/smart-search.jpg"},
        ],
        "highlights": [
            "A small glowing reminder now shows when a Quick Filter is on (click it to see your whole library), and the active filter in the sidebar gets a pulsing yellow dot",
            "If a search finds nothing because a Quick Filter is on, the library tells you how many titles match outside the filter and shows them in one click",
            "Tidier library header: the repeated count bubbles are gone (counts live on the library bar) and the folder count now sits beside the Local Library title",
            "Add folder has moved into the Tools menu, at the top next to Add files",
            "The small gear for managing folders is now a clear Manage Folders button, lined up with Update Library and Tools",
            "The library header stays pinned while you scroll and folds into one slim row (search, filters, Tools, Genre, Sort) so more posters fit on screen",
            "The slim row shows your picked type and genre as pills, and a Clear All Filters pill appears whenever two or more filters or a search are on",
            "Resizable sidebar: drag its right edge to make it narrower or wider (double-click the edge to reset); your width is remembered",
            "Auto-make posters on any title: next to Search TMDB, Image URL and Local File, draw a poster from the title and year, shuffle the colours, pick a Classic, Neon, Minimal or Retro look and use it",
            "Shorter Tools menu: Fetch posters, Enrich details and Fix missing info are now one 'Fill in missing info' click, Retry unmatched lives in Match Helper, the User Guide moved to the sidebar, and descriptions show on hover",
            "Opening a title now flips its poster over: the card lifts out of the library, turns around and becomes the details window, then flips back into its spot when closed (in Settings \u203a Library Visual Effects \u203a Card flip choose Both, Opening, Closing or Off, and Quick, Normal or Slow)",
            "The \"Just added\" shelf is now called New Arrivals, and its drawer button reads \"Move Shelf to Side Drawer\"",
            "Confirming an uncertain match with \"Yes, correct\" now closes the details window straight away and offers \"Next uncertain \u2192\" so you can clear them in a row",
            "Match Helper custom entries get the same poster looks (Classic, Neon, Minimal, Retro) and New colours button as the poster editor",
            "Add your own tagline, like \"Summer 2004\", to auto-made posters in any look",
            "New \"Video still\" poster look: the app picks a frame from the video itself (skipping black or washed-out frames), grades it and adds the title, year and tagline. It shows six stills from across the video at once: click the best one, or \"New set of stills\" for six more",
            "Manage Folders now stays open after you rename or remove a folder, so you can make several changes in a row",
            "Remove several folders at once: tick them in Manage Folders and click Remove",
            "Tidier movie card: details, tagline and genres sit beside the poster; file path has copy and open-folder buttons built in; smaller Reset and Remove buttons free up room (about a fifth shorter, nothing hidden)",
            "Cast shows as photo tiles again, now wrapping onto a second row so every actor is visible without scrolling",
            "Poster tools fold into a small bar on the movie card and only open when you pick Search TMDB, Image URL or Auto-make",
            "Collections and AI picks share one line on the movie card; long synopses get a \"more\" link to read them in full",
            "Smaller Play button sharing one row with Merge, Reset and Remove",
            "Movie card size: pick Compact or Comfortable in Settings › Visual Effects, or with the small expand button on the card itself",
            "Tidier Settings page: balanced columns, compact poster size and effects controls, library tools in a neat three-across grid, feature list folded away (about a quarter shorter)",
            "Smoother library: hovering posters no longer redraws the whole page, lighter blur behind the pinned toolbar while scrolling, favourite-star glow and other animations run on the graphics card, and library saves do less work",
            "Lobby Mode effects: posters now arrive with random dissolves, fades, wipes, iris and zoom-through transitions, then slowly zoom, pan or drift while on screen. Choose Random effects or Simple fade when starting Lobby Mode",
            "New \"How fast is my library?\" check in Settings shows load, search, sort and scroll speed with a tip for big collections",
            "Lobby Mode \"Coming Soon\" cards: titles you added this week appear after every three posters under a glowing marquee, like a real cinema foyer (turn on or off when starting Lobby Mode)",
            "Fixed: the movie card flip (and Lobby Mode effects) no longer get switched off when Windows \"Animation effects\" is turned off; the in-app settings now decide",
            "Choose how movie cards open: Flip, Zoom-pop or Slide-up (Settings › Library Visual Effects › Card opening)",
            "Movie cards show the first 10 actors with a \"+N more\" link for the full cast",
            "Pick your favourite Lobby effects: tick or untick each arrival (fade, dissolve, wipes, iris, zoom-through, blinds) and on-screen motion (slow zooms, pans, drift) when starting Lobby Mode",
            "Smoother start-up on big libraries: folder checking now runs in the background without freezing the window, with a clear \"Updating your library\" notice (folder X of Y) and a \"Library updated\" confirmation when done",
            "Quiet start: optionally wait a minute after opening before the automatic library check, so the app is ready instantly (Settings › Library Management)",
            "The start-up library check now waits until you pause clicking, typing or scrolling for a few seconds, so it never gets in the way (runs within 2 minutes regardless)",
            "Lobby Mode now shows a small clock and date in the corner",
            "Smoother Lobby changes: the soft background now arrives together with each poster instead of popping in a moment later",
            "New Manage genres tool (Tools menu): create your own genres, rename or merge genres across the whole library, remove a genre from every title, and add a genre to many titles at once. Your changes stay put when details are refreshed from TMDB",
            "Genre colours: give any genre its own colour in Manage genres; it shows on movie card chips, in the Genre filter and the pinned genre badge",
            "Genres you set by hand on a title are now kept (marked \"Kept\") when its details are refreshed from TMDB; click Kept to unlock",
            "Tiny genre-colour dots under each poster in the library grid, with the genre names on hover. Every genre has a built-in colour you can change in Manage genres",
            "Much lighter auto-update while copying files in: only the folder you are adding to is checked (not every library folder), it waits until copying pauses, and changes that arrive mid-check are bundled into one follow-up check",
            "Tidier notifications: bottom-right messages now stack neatly (up to 4 visible) above the status bar, clear after about 3.5 seconds and have a close button; the library update notice now sits in the toolbar beside the search bar so it never covers buttons",
            "New Franchise Vault (Tools menu, the Franchises sidebar filter, or click a series name on any movie card): every movie series you own as fanned-out poster tiles with a progress ring and a gold Complete badge",
            "Inside each franchise: all parts in release order, the ones you're missing faded and marked Missing, announced sequels marked Coming, a Binge Clock for the whole series, Watch in order and Franchise night (Lobby Mode with just that series)",
            "Missing films list: one place showing every part you don't own yet across all your franchises",
            "\"Next in series\" button on movie cards plays the following part you own; a new Franchises card on the Stats page shows your longest series, the one closest to complete and your biggest binge",
            "Smart Search: switch on Smart in the search bar and describe what you want, like \"shark\", \"fast car movies\" or \"relationships with prisoners\"; it reads synopses, taglines, genres and TMDB story tags, understands related words and lists the best matches first (works offline)",
            "Franchise and story information is gathered quietly in the background a few titles per second, with a small progress pill beside the search bar; it pauses while the library updates",
            "\"Mark as custom entry\" on No Match movie cards: keep the details and poster you've added and take the title off the No Match list in one click (with Undo)",
            "Livelier Stats: numbers count up, colourful charts draw themselves in as you scroll to them, and Marathon Mode is now called Binge Clock",
            "Posters tilt towards your mouse in every Visual Effects mode and press in the instant you click, so you always know a card is opening; open cards glow softly in the poster's colours",
            "A short What's New tour introduces 1.7.9 the first time you open it (replay it from Settings › About)",
            "Fixed: converting a No Match title to a custom entry now keeps a poster you had already added",
        ],
    },
    {
        "version": "1.7.8",
        "date": "2026-12",
        "highlights": [
            "New Tools \u203a Match Helper: go through your no-match titles one by one, or in a table of all of them",
            "Each title shows why it may not have matched, with a tip, and a pick list of likely matches found by trying many spellings, the folder name, and with or without the year",
            "Custom entries for titles that will never match: upload your own poster or use an auto-made one, and fill in title, year, genres, cast, runtime and synopsis",
            "Custom entries leave the No Match list, get their own sidebar filter and are never replaced by automatic matching",
            "No more Load More button: the next 100 posters load on their own as you scroll",
        ],
    },
    {
        "version": "1.7.7",
        "date": "2026-12",
        "spotlight": [
            {"title": "Your library updates itself", "text": "Just drop new files into your library folders \u2014 they appear on their own, no Update Library needed.", "image": "/promo/auto-update.jpg"},
            {"title": "The new \"Just added\" shelf", "text": "Your newest titles stand on a shelf as DVD and Blu-ray cases. Hover to slide one out, or let it pick tonight's film.", "image": "/promo/shelf.jpg"},
        ],
        "highlights": [
            "Smarter title search: when a title with an apostrophe, dash or \"&\" finds nothing, the app automatically retries without them (Ocean's \u2192 Oceans, Spider-Man \u2192 Spider Man, & \u2194 and)",
            "Works everywhere titles are looked up: automatic matching, Enrich details, the online fallback source and the poster/match search box",
            "New Tools \u203a Retry unmatched titles: one click searches again for every title that never found a match, using the smarter search",
            "Your library now updates itself: folders are checked each time the app opens, and new files appear the moment you drop them into a library folder (switch it off in Settings \u203a Library Management)",
            "New \"No Match\" quick filter in the sidebar shows titles that haven't found a match yet",
            "New \"Just added\" shelf: your 24 newest titles stand above the library as DVD and Blu-ray cases \u2014 hover one to slide out its cover, click to open it, fold the shelf away, or switch to a side drawer or hide it (Settings \u203a Library Visual Effects)",
            "\"Pick something for me\" on the shelf: a light runs along the cases, then one slides out and opens \u2014 titles you haven't played yet come first",
            "The app now also checks for new versions every 6 hours while it stays open",
        ],
    },
    {
        "version": "1.7.6",
        "date": "2026-12",
        "highlights": [
            "Fixes and improvements: quieter background updates, in-app news banners, and Free plan limit fixes",
            "Free libraries over 500 titles keep everything, but Lobby Mode, Cast & Director Insights and automatic detail fetching pause until you upgrade",
        ],
    },
    {
        "version": "1.7.5",
        "date": "2026-06",
        "highlights": [
            "New pop-out button on the poster in the details window: view the poster big and sharp, with its title and year",
            "Flip through the posters of everything in your current view with the arrows or the \u2190 \u2192 keys; close with X, Esc or a click outside",
            "Slideshow mode in the enlarged poster view: posters change every 6, 10 or 15 seconds (10 by default) like a cinema lobby display, in library order or shuffled; controls fade away until you move the mouse (Space to play or pause)",
            "Full-screen Lobby Mode turns a spare TV into a cinema lobby display: slow poster zooms over a blurred backdrop of the poster, with a \"Now Showing\" banner (title, year, rating); Esc or X leaves",
            "Lobby playlists: open Lobby Mode from the new sidebar item (or the enlarged poster) and pick All titles, Favourites, the current view, any collection or any genre, with shuffle and speed choices",
            "Updates now download quietly in the background: a small \"Restart to update\" notice appears when ready, or the update installs next time you close the app",
            "Free plan: Update Library and Restore from Recently Deleted now respect the 500-title limit, the same as Add Folder",
            "News banners: occasional announcements from Obsidian Cinema now appear as a slim strip at the top of the app, with an optional link and a close button",
            "Tidier Settings: Library Visual Effects now sits under Appearance, and App Updates sits under License, with no gaps between cards",
        ],
    },
    {
        "version": "1.7.4",
        "date": "2026-06",
        "highlights": [
            "Brighter poster glow: the background takes on richer, more vivid colours from the poster you hover",
            "The colour wash now flows behind the sidebar too, which turns softly see-through so the whole window glows",
            "New Poster glow slider in Settings \u203a Library Visual Effects: choose anything from Off through Subtle to Vivid, with a live sample poster that shows the strength as you drag",
            "New Glow colour choice: follow each poster's colours, or always glow in your accent theme colour (background, details window and Play button)",
            "One-tap glow presets: Cinema, Neon, Calm and Off set strength and colour together, and you can still fine-tune after",
        ],
    },
    {
        "version": "1.7.3",
        "date": "2026-06",
        "highlights": [
            "Add Folder now lists every drive: USB, external and mapped network drives (newer Windows 11 only showed C: and D:)",
            "Typed paths open when you press Enter or Go, including network paths like \\\\NAS\\Media",
            "Clear messages when a folder can't be found or opened, instead of \"empty\"",
            "Folder type is now Step 1 at the top, so Scan is never mysteriously greyed out",
            "New \"Choose with Windows\u2026\" button opens the standard Windows folder picker",
            "Add Folder can now add several folders in one go (\"Add another folder\", or tick several in the Windows picker), every season subfolder included",
            "Folders you drag onto the library now include all their subfolders and are rescanned on Update Library",
            "New welcome guide on an empty library walks you through adding your first folder in three steps",
            "Update Library no longer removes titles from a drive that's unplugged, asleep or unreachable \u2014 it keeps them and tells you which folder it couldn't reach",
            "When Update Library can't open some folders, \"Show which\" lists each one with the reason (offline, access denied\u2026); Windows system folders are now skipped",
            "\"Always skip this folder\" stops private or system folders from being scanned or flagged again (undo in Manage Directories)",
            "Fixed Enrich details getting stuck on a few titles: wrong movie/TV type is corrected automatically, and matches that no longer exist on TMDB are flagged for Fix Match",
            "Titles on a disconnected drive or sleeping NAS show a \"Drive offline\" badge and dimmed poster; Play waits until the drive is back",
            "New Offline Drives filter (sidebar and library bar) lists everything on disconnected drives, grouped by drive, so you know what to plug in",
            "Give your drives nicknames like \"Blue USB\" or \"Living-room NAS\" (in the offline view or Manage Directories) so you know exactly which one to plug in",
            "New User Guide (PDF), opened from Settings or the Tools menu \u2014 the latest online version, or the copy saved with the app when you're offline",
            "Small \"?\" help links next to Add Folder, folder types, Update Library, offline drives and key settings open the User Guide at the right page",
        ],
    },
    {
        "version": "1.7.2",
        "date": "2026-06",
        "highlights": [
            "Cleaner library toolbar: just Add Folder, Update Library and a new Tools menu",
            "Tools menu groups posters, details, fixes, PDF export and more, with a badge when something needs your attention",
            "Search, type filters, genre and sort sit on one bar that stays in view as you scroll",
            "Glowing highlight slides to the category you're viewing; empty categories are hidden",
            "Posters tilt, glow and catch the light on hover, and cards fade in as they load",
            "Library background softly takes on the colours of the poster you hover",
            "Details window and its Play button are tinted with the poster's colours",
            "New Visual Effects setting (Auto, Full or Lite); Auto keeps big libraries smooth",
        ],
    },
    {
        "version": "1.7.1",
        "date": "2026-06",
        "highlights": [
            "Choose Movies, TV Shows, Documentaries or Animations before importing folders or files",
            "Folders full of episodes (e.g. Modern Marvels) become one card named after the folder",
            "Extras merged into a show no longer reappear as separate cards",
            "Fix the type of folders added with Add Files in Manage Directories",
            "AKA titles on movie cards and in the details, and searchable",
            "Cast Insights show film actors only, plus new Director Insights",
            "Click any actor or director to see their films and well-known films you don't own",
            "Duplicate genres like Action & Adventure merged into Action",
            "Click any actor or director in a movie's details to see their films",
            "Fix missing info: fills missing ratings, years and genres from TMDB, then Wikidata",
            "Notice when a file name's year differs, with one-click renaming of just the year",
            "Drag video files or folders onto the library to add them",
            "Small tag on ratings that came from IMDb, Metacritic or Rotten Tomatoes via Wikidata",
            "Recently Added now shows the newest first",
        ],
    },
    {
        "version": "1.7.0",
        "date": "2026-06",
        "highlights": [
            "Whole TV shows in one card: every season plus Specials and Extras, with episode names",
            "Double episodes like S07E12E13 are detected",
            "Shows sorted into year folders are grouped with each year as a season",
            "Show folders with no season folders become one card instead of many",
            "TV Shows quick filter and folder types: Movies, TV Shows, Documentaries, Animations",
            "Stats by type with real total hours for each category",
            "New files are matched with TMDB automatically after Update Library",
            "Missing runtimes and details are filled in quietly in the background",
            "Multi-part titles in one card (Part 1/Part 2, CD1/CD2, documentary episodes)",
            "Unlimited library size for huge collections",
            "Smarter movie matching with director, runtime, age rating and IMDb links",
            "Update pop-up on launch and this What's New screen",
        ],
    },
]


# ── In-app News Banners ──

BANNER_TONES = ("announce", "celebrate", "update", "warning")
BANNER_TARGETS = ("all", "pro", "free", "older", "emails")
BANNER_EVENTS = ("seen", "clicked", "closed")


def _ver_tuple(v: str):
    m = re.match(r"v?(\d+)\.(\d+)\.(\d+)", str(v).strip())
    return tuple(int(x) for x in m.groups()) if m else (0, 0, 0)


def _iso_utc(value: Optional[str], name: str) -> Optional[str]:
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError(f"{name} is not a valid date")
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(timezone.utc).isoformat()


class BannerIn(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    message: str = Field(default="", max_length=240)
    tone: str = "announce"
    button_label: str = Field(default="", max_length=30)
    button_url: str = Field(default="", max_length=500)
    target: str = "all"
    target_version: str = ""
    target_emails: List[str] = []
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    dismissible: bool = True
    active: bool = True

    @model_validator(mode="after")
    def _check(self):
        self.title = self.title.strip()
        if not self.title:
            raise ValueError("Headline is required")
        self.starts_at = _iso_utc(self.starts_at, "Start")
        self.ends_at = _iso_utc(self.ends_at, "End")
        if self.starts_at and self.ends_at and self.ends_at <= self.starts_at:
            raise ValueError("End must be after start")
        if self.tone not in BANNER_TONES:
            raise ValueError("Invalid tone")
        if self.target not in BANNER_TARGETS:
            raise ValueError("Invalid target")
        if self.button_url and not self.button_url.startswith("https://"):
            raise ValueError("Button link must start with https://")
        if self.target == "older" and not re.fullmatch(r"\d+\.\d+\.\d+", self.target_version.strip()):
            raise ValueError("Enter a version like 1.7.5")
        self.target_emails = sorted({e.strip().lower() for e in self.target_emails if e.strip()})
        bad = [e for e in self.target_emails if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", e)]
        if bad:
            raise ValueError(f"Not a valid email: {bad[0]}")
        if self.target == "emails" and not self.target_emails:
            raise ValueError("Add at least one licence email")
        return self


@api_router.get("/admin/banners")
async def admin_list_banners(request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    banners = await db.news_banners.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    counts = {}
    async for row in db.banner_events.aggregate([{"$group": {"_id": {"b": "$banner_id", "e": "$event"}, "n": {"$sum": 1}}}]):
        counts.setdefault(row["_id"]["b"], {})[row["_id"]["e"]] = row["n"]
    for b in banners:
        c = counts.get(b["id"], {})
        b["stats"] = {e: c.get(e, 0) for e in BANNER_EVENTS}
    return {"banners": banners}


@api_router.post("/admin/banners")
async def admin_create_banner(body: BannerIn, request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    doc = {**body.model_dump(), "id": str(uuid.uuid4()), "created_at": datetime.now(timezone.utc).isoformat()}
    await db.news_banners.insert_one(dict(doc))
    return doc


@api_router.put("/admin/banners/{banner_id}")
async def admin_update_banner(banner_id: str, body: BannerIn, request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    res = await db.news_banners.update_one({"id": banner_id}, {"$set": body.model_dump()})
    if not res.matched_count:
        raise HTTPException(status_code=404, detail="Banner not found")
    return await db.news_banners.find_one({"id": banner_id}, {"_id": 0})


@api_router.delete("/admin/banners/{banner_id}")
async def admin_delete_banner(banner_id: str, request: Request, session_token: Optional[str] = Cookie(default=None)):
    await require_admin(request, session_token)
    res = await db.news_banners.delete_one({"id": banner_id})
    if not res.deleted_count:
        raise HTTPException(status_code=404, detail="Banner not found")
    await db.banner_events.delete_many({"banner_id": banner_id})
    return {"ok": True}


class BannerEvent(BaseModel):
    machine_id: str = Field(min_length=1, max_length=200)
    event: str


@api_router.post("/banners/{banner_id}/event")
async def banner_event(banner_id: str, body: BannerEvent):
    """Records that one computer saw, clicked or closed a banner (counted once each)."""
    if body.event not in BANNER_EVENTS:
        raise HTTPException(status_code=422, detail="Invalid event")
    if not await db.news_banners.find_one({"id": banner_id}, {"_id": 1}):
        raise HTTPException(status_code=404, detail="Banner not found")
    key = {"banner_id": banner_id, "machine_id": body.machine_id, "event": body.event}
    await db.banner_events.update_one(key, {"$setOnInsert": {**key, "at": datetime.now(timezone.utc).isoformat()}}, upsert=True)
    return {"ok": True}


class BannerQuery(BaseModel):
    machine_id: str = ""
    version: str = ""
    is_pro: bool = False
    license_key: Optional[str] = None


@api_router.post("/banners/active")
async def active_banners(q: BannerQuery):
    """Desktop app asks which banners apply to it."""
    now = datetime.now(timezone.utc).isoformat()
    email = None
    if q.license_key:
        lic = await db.license_keys.find_one({"license_key": q.license_key}, {"_id": 0, "email": 1})
        email = (lic or {}).get("email", "").lower() or None
    out = []
    async for b in db.news_banners.find({"active": True}, {"_id": 0}).sort("created_at", -1):
        if b.get("starts_at") and b["starts_at"] > now:
            continue
        if b.get("ends_at") and b["ends_at"] < now:
            continue
        t = b.get("target", "all")
        if t == "pro" and not q.is_pro:
            continue
        if t == "free" and q.is_pro:
            continue
        if t == "older" and _ver_tuple(q.version) >= _ver_tuple(b.get("target_version", "0.0.0")):
            continue
        if t == "emails" and (not email or email not in b.get("target_emails", [])):
            continue
        item = {k: b.get(k) for k in ("id", "title", "message", "tone", "button_label", "button_url", "dismissible")}
        m = re.search(r"[?&]offer=([A-Za-z0-9_-]+)", b.get("button_url") or "")
        if m:
            offer = await _get_offer(m.group(1))
            if offer and not _offer_live(offer):
                continue  # offer banners disappear once the offer ends
            item["offer_ends_at"] = (offer or {}).get("ends_at")
            ends = item["offer_ends_at"]
            if ends and ends <= (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat():
                # Final 24 hours: switch to the "Last day!" warning style (same id, so closed banners stay closed)
                item["tone"] = "warning"
                item["title"] = item["title"] if item["title"].lower().startswith("last day") else f"Last day! {item['title']}"
                item["last_day"] = True
        out.append(item)
    return {"banners": out}


@api_router.get("/changelog")
async def get_changelog():
    return {"releases": CHANGELOG}


# ── Usage Tracking ──

@api_router.post("/usage/ping")
async def usage_ping(request: Request):
    """Called by desktop app on startup to record activity."""
    try:
        body = await request.json()
    except Exception:
        return {"ok": True}
    
    if not isinstance(body, dict):
        return {"ok": True}
    machine_id = body.get("machine_id")
    if not isinstance(machine_id, str) or not machine_id.strip():
        return {"ok": True}
    machine_id = machine_id.strip()
    
    if not re.fullmatch(r"[A-Za-z0-9_-]{8,64}", machine_id):
        return {"ok": True}
    version = str(body.get("version") or "unknown")[:20]
    try:
        movie_count = max(0, min(int(body.get("movie_count") or 0), 1_000_000))
    except (TypeError, ValueError):
        movie_count = 0
    license_key = body.get("license_key")
    # Pro only counts when the key really exists and is bound to this computer
    lic = await db.license_keys.find_one({"license_key": str(license_key).strip().upper()}, {"_id": 0}) if license_key else None
    license_key = lic["license_key"] if lic else None
    is_pro = bool(lic and lic.get("is_active", True) and lic.get("activated_machine_id") == machine_id)
    if lic and lic.get("activated_machine_id") and lic["activated_machine_id"] != machine_id:
        asyncio.create_task(_alert_key_sharing(lic, machine_id))
    
    now = datetime.now(timezone.utc).isoformat()
    
    # Upsert into usage_tracking collection
    existing = await db.usage_tracking.find_one({"machine_id": machine_id})
    if existing:
        await db.usage_tracking.update_one(
            {"machine_id": machine_id},
            {"$set": {
                "last_seen": now,
                "version": version,
                "movie_count": movie_count,
                "license_key": license_key,
                "is_pro": is_pro,
            },
            "$inc": {"session_count": 1}}
        )
    else:
        await db.usage_tracking.insert_one({
            "machine_id": machine_id,
            "first_seen": now,
            "last_seen": now,
            "version": version,
            "movie_count": movie_count,
            "license_key": license_key,
            "is_pro": is_pro,
            "session_count": 1,
        })
    
    return {"ok": True}


class UsageRemove(BaseModel):
    machine_ids: List[str]


@api_router.post("/admin/usage/remove")
async def admin_remove_usage(body: UsageRemove, request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Delete free, unlicensed usage records (quarantined computers). Pro or licensed records are never removed."""
    await require_admin(request, session_token)
    ids = [m for m in body.machine_ids if m][:5000]
    res = await db.usage_tracking.delete_many({"machine_id": {"$in": ids}, "is_pro": {"$ne": True}, "license_key": {"$in": [None, ""]}})
    return {"removed": res.deleted_count}


@api_router.get("/admin/usage")
async def admin_get_usage(request: Request, session_token: Optional[str] = Cookie(default=None)):
    """Get usage tracking data for admin panel."""
    await require_admin(request, session_token)
    
    records = await db.usage_tracking.find({}, {"_id": 0}).sort("last_seen", -1).to_list(20000)

    # Attach owner email/name via license key or machine binding
    licenses = await db.license_keys.find({}, {"_id": 0, "license_key": 1, "email": 1, "activated_machine_id": 1, "retired_machines": 1, "gift": 1}).to_list(5000)
    by_key = {lic["license_key"]: lic.get("email") for lic in licenses if lic.get("license_key")}
    by_machine = {lic["activated_machine_id"]: lic.get("email") for lic in licenses if lic.get("activated_machine_id")}
    bound = {lic["license_key"]: lic.get("activated_machine_id") for lic in licenses if lic.get("license_key")}
    gift_keys = {lic["license_key"] for lic in licenses if lic.get("gift")}
    retired = {(lic["license_key"], m["machine_id"]) for lic in licenses for m in lic.get("retired_machines", [])}
    users = await db.users.find({}, {"_id": 0, "email": 1, "name": 1}).to_list(5000)
    names = {u["email"].lower(): u.get("name") for u in users if u.get("email")}
    for r in records:
        email = by_key.get(r.get("license_key")) or by_machine.get(r.get("machine_id"))
        r["email"] = email
        r["name"] = names.get(email.lower()) if email else None
        home = bound.get(r.get("license_key"))
        r["registered"] = bool(home and home == r.get("machine_id"))
        r["retired"] = (r.get("license_key"), r.get("machine_id")) in retired
        r["other_computer"] = bool(home and r.get("machine_id") and home != r["machine_id"] and not r["retired"])
        r["gift"] = r.get("license_key") in gift_keys
    
    # Calculate summary stats
    now = datetime.now(timezone.utc)
    total_installs = len(records)
    active_7d = 0
    active_30d = 0
    pro_users = 0
    free_users = 0
    total_movies = 0
    versions = {}
    
    for r in records:
        last_seen = r.get("last_seen", "")
        if last_seen:
            try:
                ls = datetime.fromisoformat(last_seen.replace("Z", "+00:00"))
                days_ago = (now - ls).days
                if days_ago <= 7:
                    active_7d += 1
                if days_ago <= 30:
                    active_30d += 1
            except Exception:
                pass
        
        if r.get("is_pro"):
            pro_users += 1
        else:
            free_users += 1
        
        total_movies += r.get("movie_count", 0)
        
        v = r.get("version", "unknown")
        versions[v] = versions.get(v, 0) + 1
    
    return {
        "records": records,
        "summary": {
            "total_installs": total_installs,
            "active_7d": active_7d,
            "active_30d": active_30d,
            "pro_users": pro_users,
            "free_users": free_users,
            "total_movies": total_movies,
            "versions": versions,
        }
    }

# Include the router after all endpoints are defined
app.include_router(api_router)


_LEGACY_PREFIXES = ("/api/filesystem", "/api/directories", "/api/collections", "/api/scan", "/api/movies", "/api/settings/test-tmdb", "/api/posters/cache", "/api/stats")
_UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


@app.middleware("http")
async def security_guard(request: Request, call_next):
    path, method = request.url.path, request.method
    if method in _UNSAFE_METHODS:
        origin = request.headers.get("origin")
        # Blank/file origins are only the desktop app, which never carries a website login cookie
        desktop_origin = origin == "null" or (origin or "").startswith("file://")
        if desktop_origin and request.cookies.get("session_token"):
            return JSONResponse({"detail": "Cross-site request blocked"}, status_code=403)
        if origin and not desktop_origin and not _is_own_origin(origin, request):
            return JSONResponse({"detail": "Cross-site request blocked"}, status_code=403)
    legacy = path.startswith(_LEGACY_PREFIXES) or (path == "/api/settings" and method != "GET")
    if legacy and method != "OPTIONS":
        try:
            await require_admin(request, request.cookies.get("session_token"))
        except HTTPException as e:
            return JSONResponse({"detail": e.detail}, status_code=e.status_code)
    return await call_next(request)


# Only our own website addresses may read signed-in data; the desktop app is exempt from CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=sorted(TRUSTED_ORIGINS),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def ensure_indexes():
    # Lookup indexes (non-unique so existing data can never block startup)
    specs = [
        ("users", "user_id"), ("users", "email"),
        ("user_sessions", "session_token"), ("user_sessions", "user_id"),
        ("license_keys", "user_id"), ("license_keys", "license_key"),
        ("usage_tracking", "machine_id"), ("payment_transactions", "session_id"),
        ("movies", "id"), ("movies", "file_path"), ("collections", "id"), ("directories", "id"),
    ]
    for coll, field in specs:
        try:
            await db[coll].create_index(field)
        except Exception as e:
            logger.warning(f"Index {coll}.{field} not created: {e}")
    # One purchase licence per buyer, even if webhook and success page race
    seen = set()
    async for lic in db.license_keys.find({"purchase_owner": {"$exists": False}, "user_id": {"$not": re.compile("^admin")}}, {"_id": 1, "user_id": 1}).sort("created_at", 1):
        if lic.get("user_id") and lic["user_id"] not in seen:
            seen.add(lic["user_id"])
            if not await db.license_keys.find_one({"purchase_owner": lic["user_id"]}, {"_id": 1}):
                await db.license_keys.update_one({"_id": lic["_id"]}, {"$set": {"purchase_owner": lic["user_id"]}})
    try:
        await db.license_keys.create_index("purchase_owner", unique=True, partialFilterExpression={"purchase_owner": {"$exists": True}})
    except Exception as e:
        logger.warning(f"Unique purchase_owner index not created: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
