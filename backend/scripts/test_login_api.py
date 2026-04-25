import requests

def test_login():
    url = "http://localhost:8000/api/v1/auth/login"
    data = {
        "username": "admin",
        "password": "admin123"
    }
    try:
        response = requests.post(url, data=data) # OAuth2 uses form data
        if response.status_code == 200:
            print(f"SUCCESS: Login exitoso para 'admin'. Token: {response.json().get('access_token')[:20]}...")
        else:
            print(f"FAILED: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"FATAL: {e}")

if __name__ == "__main__":
    test_login()
