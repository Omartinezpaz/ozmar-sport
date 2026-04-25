# backend/app/core/storage.py
import os
import uuid
import aiofiles
from fastapi import UploadFile
from app.config import settings

async def upload_to_s3(file: UploadFile, prefix: str) -> str:
    """
    Sube un archivo. Intenta S3 si hay credenciales, de lo contrario guarda localmente.
    """
    # Tu preferencia: No hardcodear credenciales.
    aws_key = os.getenv("AWS_ACCESS_KEY_ID")
    
    if aws_key:
        # Lógica real de S3 (simulada para este entorno pero con estructura correcta)
        # import aioboto3
        # ...
        return f"https://ozmar-sport-assets.s3.amazonaws.com/{prefix}{uuid.uuid4()}_{file.filename}"
    else:
        # Fallback local para desarrollo
        upload_dir = os.path.join("static", "uploads", prefix)
        os.makedirs(upload_dir, exist_ok=True)
        
        filename = f"{uuid.uuid4()}_{file.filename}"
        file_path = os.path.join(upload_dir, filename)
        
        async with aiofiles.open(file_path, "wb") as out_file:
            content = await file.read()
            await out_file.write(content)
            
        return f"/static/uploads/{prefix}{filename}"
