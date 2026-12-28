import json
import os
import time
import urllib.parse
from pathlib import Path
from typing import Any, Dict, Optional

import httpx
import jwt
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from google.cloud import storage

app = FastAPI(title="Kinetic Routine Cloud Sync API")

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.environ.get("GOOGLE_REDIRECT_URI", "")
JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "kinetic-routine-local-dev-secret")
ALLOWED_EMAILS = {
    e.strip().lower()
    for e in os.environ.get("ALLOWED_EMAILS", "vijaik2k7@gmail.com").split(",")
    if e.strip()
}
GCS_STATE_BUCKET = os.environ.get("GCS_STATE_BUCKET", "kinetic-routine-hackathon0215")
GCS_STATE_OBJECT = os.environ.get("GCS_STATE_OBJECT", "kinetic_state.json")

COOKIE_NAME = "kinetic_session"
COOKIE_MAX_AGE = 30 * 24 * 3600  # 30 days

STATIC_DIR = Path(__file__).resolve().parent.parent / "docs"


def _resolve_redirect_uri(request: Request) -> str:
    if GOOGLE_REDIRECT_URI:
        return GOOGLE_REDIRECT_URI
    proto = request.headers.get("x-forwarded-proto", request.url.scheme)
    host = request.headers.get("x-forwarded-host", request.url.netloc)
    return f"{proto}://{host}/api/auth/callback"


def _get_current_email(request: Request) -> Optional[str]:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        return None
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=["HS256"])
        email = str(payload.get("email", "")).lower()
        if email and email in ALLOWED_EMAILS:
            return email
        return None
    except Exception:
        return None


@app.get("/api/auth/me")
async def auth_me(request: Request):
    email = _get_current_email(request)
    if not email:
        return {"authenticated": False}
    return {"authenticated": True, "email": email}


@app.get("/api/auth/login")
async def auth_login(request: Request):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=500, detail="GOOGLE_CLIENT_ID is not configured")
    redirect_uri = _resolve_redirect_uri(request)
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "online",
        "prompt": "select_account",
    }
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params)
    return RedirectResponse(url)


@app.get("/api/auth/callback")
async def auth_callback(request: Request, code: Optional[str] = None, error: Optional[str] = None):
    if error or not code:
        return RedirectResponse("/?auth_error=cancelled")

    redirect_uri = _resolve_redirect_uri(request)
    async with httpx.AsyncClient(timeout=15.0) as client:
        token_res = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": redirect_uri,
                "grant_type": "authorization_code",
            },
        )
        if token_res.status_code != 200:
            return RedirectResponse("/?auth_error=token_exchange_failed")

        tokens = token_res.json()
        access_token = tokens.get("access_token")
        userinfo_res = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if userinfo_res.status_code != 200:
            return RedirectResponse("/?auth_error=userinfo_failed")

        userinfo = userinfo_res.json()

    email = str(userinfo.get("email", "")).lower()
    if not email or email not in ALLOWED_EMAILS:
        return JSONResponse(
            status_code=403,
            content={"detail": f"Access restricted. {email} is not authorized."},
        )

    now = int(time.time())
    session_jwt = jwt.encode(
        {"email": email, "iat": now, "exp": now + COOKIE_MAX_AGE},
        JWT_SECRET_KEY,
        algorithm="HS256",
    )

    resp = RedirectResponse("/")
    is_https = request.headers.get("x-forwarded-proto", request.url.scheme) == "https"
    resp.set_cookie(
        key=COOKIE_NAME,
        value=session_jwt,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        secure=is_https,
        samesite="lax",
        path="/",
    )
    return resp


@app.post("/api/auth/logout")
async def auth_logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


def _read_gcs_state() -> Optional[Dict[str, Any]]:
    try:
        client = storage.Client()
        bucket = client.bucket(GCS_STATE_BUCKET)
        blob = bucket.blob(GCS_STATE_OBJECT)
        if not blob.exists():
            return None
        raw = blob.download_as_text()
        return json.loads(raw)
    except Exception as exc:
        print(f"[Kinetic GCS Read Warning] {exc}")
        return None


def _write_gcs_state(data: Dict[str, Any]) -> bool:
    try:
        client = storage.Client()
        bucket = client.bucket(GCS_STATE_BUCKET)
        blob = bucket.blob(GCS_STATE_OBJECT)
        blob.upload_from_string(
            json.dumps(data, indent=2),
            content_type="application/json",
        )
        return True
    except Exception as exc:
        print(f"[Kinetic GCS Write Error] {exc}")
        return False


@app.get("/api/state")
async def get_state(request: Request):
    email = _get_current_email(request)
    if not email:
        raise HTTPException(status_code=401, detail="Not authenticated")
    state = _read_gcs_state()
    if state is None:
        return JSONResponse(status_code=404, content={"detail": "No cloud state yet"})
    return state


@app.put("/api/state")
async def put_state(request: Request):
    email = _get_current_email(request)
    if not email:
        raise HTTPException(status_code=401, detail="Not authenticated")
    body = await request.json()
    if not isinstance(body, dict):
        raise HTTPException(status_code=400, detail="Invalid state payload")
    ok = _write_gcs_state(body)
    if not ok:
        raise HTTPException(status_code=500, detail="Failed to persist state to GCS")
    return {"ok": True, "updatedAt": body.get("updatedAt")}


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Support both root paths and /kinetic-routine/ prefixed paths
    cleaned = full_path.removeprefix("kinetic-routine/").lstrip("/")
    if cleaned:
        candidate = (STATIC_DIR / cleaned).resolve()
        if candidate.is_file() and str(candidate).startswith(str(STATIC_DIR.resolve())):
            return FileResponse(candidate)
    index_file = STATIC_DIR / "index.html"
    if index_file.is_file():
        return FileResponse(index_file)
    return JSONResponse(status_code=404, content={"detail": "Frontend build not found"})
