"""Quick script to call /start and print the full response."""
import urllib.request
import urllib.error

url = "http://127.0.0.1:8002/start"
try:
    resp = urllib.request.urlopen(url, timeout=120)
    print("HTTP", resp.status)
    print(resp.read().decode())
except urllib.error.HTTPError as e:
    print("HTTP", e.code)
    print(e.read().decode())
except Exception as ex:
    print("ERROR:", ex)
