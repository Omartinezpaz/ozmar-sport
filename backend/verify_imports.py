
import sys
import os

# Add app to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from app.config import settings
    print("OK: Settings imported")
    
    from app.api.v1.billing import router as billing_router
    print("OK: Billing router imported")
    
    from app.services.email_service import HAS_EMAIL_DEPS
    print(f"OK: Email service imported (Has deps: {HAS_EMAIL_DEPS})")
    
    from app.bot.dispatcher import HAS_AIOGRAM
    print(f"OK: Telegram bot imported (Has aiogram: {HAS_AIOGRAM})")
    
    from app.main import app
    print("OK: FastAPI app imported")
    
    print("\nSUCCESS: All critical modules imported successfully!")
except Exception as e:
    print(f"\nERROR: Error during imports: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
