import requests

def register():
    url = "http://localhost:8000/api/v1/auth/register"
    data = {
        "email": "admin@ozmar-sport.com",
        "username": "admin",
        "password": "admin123",
        "first_name": "Admin",
        "last_name": "Ozmar"
    }
    try:
        response = requests.post(url, json=data)
        if response.status_code == 201:
            print("SUCCESS: Administrador registrado via API: admin / admin123")
        elif response.status_code == 400:
            print(f"INFO: El usuario ya existe o hay un error de validación: {response.text}")
        else:
            print(f"ERROR: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"FATAL: {e}")

if __name__ == "__main__":
    register()
