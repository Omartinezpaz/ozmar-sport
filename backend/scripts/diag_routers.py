
import sys
import os
import time

# Agregar el directorio backend al path
sys.path.append(os.getcwd())

routers_to_test = [
    "app.api.v1.auth",
    "app.api.v1.matches",
    "app.api.v1.competitions",
    "app.api.v1.predictions",
    "app.api.v1.teams",
    "app.api.v1.users",
    "app.api.v1.payments",
    "app.api.v1.webhooks",
    "app.api.v1.stats",
    "app.api.v1.standings",
    "app.api.v1.billing",
    "app.api.v1.analytics",
    "app.api.v1.endpoints.quiniela",
    "app.api.v1.endpoints.admin",
    "app.api.v1.endpoints.telegram",
    "app.api.v1.endpoints.leaderboard",
    "app.api.v1.endpoints.reasoning",
    "app.api.v1.endpoints.betting",
    "app.api.v1.endpoints.notifications",
    "app.api.v1.endpoints.admin_notifications",
    "app.api.v1.endpoints.value_bets",
    "app.api.v1.endpoints.bankroll",
    "app.api.v1.endpoints.profile",
    "app.api.v1.admin.content",
    "app.api.v1.content",
    "app.api.v1.seo",
    "app.api.v1.endpoints.admin_audit"
]

print(f"{'Router':<40} | {'Time (s)':<10}")
print("-" * 55)

for router in routers_to_test:
    start = time.time()
    try:
        __import__(router)
        print(f"{router:<40} | {time.time() - start:>10.4f}")
    except Exception as e:
        print(f"{router:<40} | ERROR: {e}")
