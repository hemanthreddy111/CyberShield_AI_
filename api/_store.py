"""Scan storage: Upstash Redis when configured, memory otherwise (local testing)."""
import json, os, urllib.request

URL = os.getenv("KV_REST_API_URL") or os.getenv("UPSTASH_REDIS_REST_URL")
TOKEN = os.getenv("KV_REST_API_TOKEN") or os.getenv("UPSTASH_REDIS_REST_TOKEN")
MEMORY: dict[str, str] = {}
PERSISTENT = bool(URL and TOKEN)

def _redis(*command):
    req = urllib.request.Request(URL, json.dumps(command).encode(),
                                 {"Authorization": f"Bearer {TOKEN}"})
    with urllib.request.urlopen(req, timeout=8) as res:
        return json.load(res)["result"]

def load(key):
    raw = _redis("GET", key) if PERSISTENT else MEMORY.get(key)
    return json.loads(raw) if raw else []

def save(key, scans):
    raw = json.dumps(scans)
    if PERSISTENT:
        _redis("SET", key, raw, "EX", 2592000)
    else:
        MEMORY[key] = raw
