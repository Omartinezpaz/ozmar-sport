FROM python:3.11-slim

WORKDIR /app

# Dependencias de sistema si fueran necesarias (ej: para procesamiento de imagenes)
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "bot/main.py"]
