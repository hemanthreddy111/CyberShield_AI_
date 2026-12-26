import json, os, secrets, socket, threading, webbrowser
import tkinter as tk
from pathlib import Path
import requests
from config import SITE_URL
from scanner import build_report

HOME = Path(os.getenv("APPDATA", Path.home())) / "CyberShield"

def device_key():
    HOME.mkdir(parents=True, exist_ok=True)
    f = HOME / "device.key"
    if not f.exists():
        f.write_text(secrets.token_hex(24))
    return f.read_text().strip()

def scan():
    button.config(state="disabled")
    status.set("Scanning this PC…")
    threading.Thread(target=work, daemon=True).start()

def work():
    try:
        key = device_key()
        report = build_report(socket.gethostname())
        (HOME / "last-report.json").write_text(json.dumps(report, indent=2))
        report.pop("inventory")  # the full inventory never leaves the PC
        report["device_id"] = key[:12]
        requests.post(f"{SITE_URL}/api/scans", json=report, timeout=20,
                      headers={"X-Device-Key": key}).raise_for_status()
        webbrowser.open(f"{SITE_URL}/#key={key}")
        done("Done. Your dashboard is open in the browser.")
    except Exception as e:
        done(f"Scan failed: {e}")

def done(message):
    root.after(0, lambda: (status.set(message), button.config(state="normal")))

root = tk.Tk()
root.title("CyberShield AI")
root.geometry("440x300")
root.configure(bg="#14060a")
def label(**kw):
    tk.Label(root, bg="#14060a", wraplength=380, **kw).pack(pady=8)
label(text="CyberShield AI", fg="#ff2d63", font=("Segoe UI", 22, "bold"))
label(text="Sends your PC name, system version, scan summary and findings to "
           f"{SITE_URL}. Runs only when you click.", fg="#d9c5ca")
button = tk.Button(root, text="Scan this PC", command=scan, bg="#8a0f35",
                   fg="white", font=("Segoe UI", 12, "bold"), padx=24, pady=8, bd=0)
button.pack(pady=10)
status = tk.StringVar(value="Ready")
label(textvariable=status, fg="#ffffff")
root.mainloop()
