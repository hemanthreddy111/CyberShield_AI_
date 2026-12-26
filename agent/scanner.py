import hashlib, json, os, platform, socket, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path
import psutil
import requests

SUSPICIOUS_NAMES = {
    "mimikatz.exe", "psexec.exe", "nc.exe", "ncat.exe", "netcat",
    "xmrig", "keylogger"
}
def run_command(args):
    try:
        return subprocess.run(args, capture_output=True, text=True, timeout=8).stdout.strip()
    except Exception:
        return ""

def severity_rank(s):
    return {"Info": 0, "Low": 1, "Medium": 2, "High": 3, "Critical": 4}.get(s, 0)

def collect_processes(findings):
    rows = []
    for p in psutil.process_iter(["pid", "name", "username", "exe", "cmdline"]):
        try:
            info = p.info
            name = (info.get("name") or "").lower()
            rows.append({"pid": info.get("pid"), "name": info.get("name") or "Unknown"})
            if name in SUSPICIOUS_NAMES:
                findings.append({
                    "severity": "Medium", "title": "Process name requires review",
                    "description": f"A process named {info.get('name')} matches a basic review list.",
                    "evidence": f"PID {info.get('pid')}; process name match only.",
                    "recommendation": "Verify the executable path, publisher, hash and business purpose before taking action."
                })
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue
    return rows

def collect_connections(findings):
    rows = []
    try:
        for c in psutil.net_connections(kind="inet"):
            if not c.raddr:
                continue
            ip = c.raddr.ip
            try:
                is_public = not (ipaddress_is_private(ip))
            except Exception:
                is_public = None
            rows.append({"pid": c.pid, "remote_ip": ip, "remote_port": c.raddr.port,
                         "status": c.status, "public_ip": is_public})
    except (psutil.AccessDenied, PermissionError):
        findings.append({"severity":"Info","title":"Connection inventory limited",
                         "description":"The operating system restricted access to some connection details.",
                         "evidence":"psutil connection inventory returned AccessDenied.",
                         "recommendation":"Run only the specific approved diagnostic with appropriate permissions if deeper visibility is required."})
    return rows[:500]

def ipaddress_is_private(ip):
    import ipaddress
    return ipaddress.ip_address(ip).is_private

def collect_startup():
    items = []
    if sys.platform == "win32":
        base = os.environ.get("APPDATA", "")
        startup = Path(base) / "Microsoft/Windows/Start Menu/Programs/Startup"
        if startup.exists():
            items = [p.name for p in startup.iterdir()]
    elif sys.platform == "darwin":
        for base in [Path.home() / "Library/LaunchAgents", Path("/Library/LaunchAgents")]:
            if base.exists():
                items.extend(p.name for p in base.glob("*.plist"))
    else:
        base = Path.home() / ".config/autostart"
        if base.exists():
            items = [p.name for p in base.iterdir()]
    return items[:200]

def patch_visibility():
    # Best-effort display only. This does not prove patch compliance.
    if sys.platform == "win32":
        return {"method": "Windows update history query", "detail": "Use Windows Settings > Windows Update to verify current status.",
                "status": "Manual verification recommended"}
    if sys.platform == "darwin":
        out = run_command(["softwareupdate", "--list"])
        return {"method": "softwareupdate --list", "detail": (out[:1200] if out else "No update details returned."),
                "status": "Review required"}
    return {"method": "unsupported platform", "detail": "Check the distribution's update manager.", "status": "Manual verification"}

def hash_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def build_report(device_name):
    findings = []
    processes = collect_processes(findings)
    connections = collect_connections(findings)
    startup = collect_startup()
    patch = patch_visibility()
    if len(connections) > 100:
        findings.append({"severity":"Low","title":"Large connection inventory",
                         "description":"The scan observed many active remote connections; this can be normal for modern systems.",
                         "evidence":f"{len(connections)} remote connection records collected.",
                         "recommendation":"Review destination ownership and process associations; volume alone is not malicious."})
    findings.append({"severity":"Info","title":"Patch status needs verification",
                     "description":patch["detail"][:500],
                     "evidence":patch["method"],
                     "recommendation":"Open the operating system update settings and install supported security updates."})
    return {
        "device_name": device_name,
        "platform": f"{platform.system()} {platform.release()} ({platform.machine()})",
        "scanned_at": datetime.now(timezone.utc).isoformat(),
        "summary": {"processes_reviewed": len(processes), "remote_connections": len(connections),
                    "startup_items": len(startup), "assessment": "Review findings; this scan cannot certify a device as clean."},
        "findings": findings,
        "inventory": {"processes": processes[:300], "connections": connections, "startup_items": startup,
                      "patch_visibility": patch}
    }

