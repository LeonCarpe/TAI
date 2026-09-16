import requests

url = "https://oposiciontai.com/api/usuario/login"
payload = {
    "email": "pcms5qbrsp@privaterelay.appleid.com",
    "password": "12345678",
    "DeviceToken": "fake_token_123"
}
headers = {
    "User-Agent": "Mozilla/5.0",
    "Content-Type": "application/json"
}

try:
    r = requests.post(url, json=payload, headers=headers, timeout=10)
    print("Status:", r.status_code)
    print("Response:", r.text[:500])
except Exception as e:
    print("Error:", e)
