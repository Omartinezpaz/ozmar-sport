FROM python:3.11-slim

WORKDIR /app

# Dependencias del sistema necesarias para pg y build
RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# El comando se sobreescribe en docker-compose para backend/worker/beat
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
