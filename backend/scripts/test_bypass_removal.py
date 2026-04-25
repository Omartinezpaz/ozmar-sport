import requests

def test_login_bypass_fail():
    url = "http://localhost:8000/api/v1/auth/login"
    # omartinezpaz used to have a bypass
    # We assume he doesn't exist in the DB for this test, or we use a fake name
    data = {
        "username": "fake_user_no_bypass",
        "password": "any_password"
    }
    try:
        response = requests.post(url, data=data)
        if response.status_code == 401:
            print("SUCCESS: Login falló como se esperaba (401) para usuario inexistente.")
        else:
            print(f"FAILED: Login no falló (Status: {response.status_code}). El bypass podría seguir activo.")
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"FATAL: {e}")

if __name__ == "__main__":
    test_login_bypass_fail()
