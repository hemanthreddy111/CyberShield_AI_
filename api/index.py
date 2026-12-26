import hashlib, os, sys
from typing import Any
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

sys.path.insert(0, os.path.dirname(__file__))
import _store as store

app = FastAPI(title="CyberShield AI API")

class Scan(BaseModel):
    device_id: str = Field(max_length=64)
    device_name: str = Field(max_length=100)
    platform: str = Field(max_length=200)
    scanned_at: str = Field(max_length=40)
    summary: dict[str, Any]
    findings: list[dict[str, Any]] = Field(default=[], max_length=50)

def bucket(key: str) -> str:
    if len(key) < 32:
        raise HTTPException(401, "Missing device key")
    return "cs:" + hashlib.sha256(key.encode()).hexdigest()

@app.get("/api/health")
def health():
    return {"status": "ok", "persistent": store.PERSISTENT}

@app.post("/api/scans")
def ingest(scan: Scan, x_device_key: str = Header("")):
    key, data = bucket(x_device_key), scan.model_dump()
    if len(str(data)) > 50_000:
        raise HTTPException(413, "Scan too large")
    store.save(key, [data, *store.load(key)][:10])
    return {"accepted": True}

@app.get("/api/dashboard")
def dashboard(x_device_key: str = Header("")):
    scans = store.load(bucket(x_device_key))
    return {"scans": scans, "persistent": store.PERSISTENT}
