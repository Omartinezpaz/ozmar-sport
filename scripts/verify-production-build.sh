#!/bin/bash
set -e

echo "🔍 Verificando build de producción..."

# 1. Variables Críticas
if [ -z "$NEXT_PUBLIC_API_URL" ]; then
  echo "❌ Error: NEXT_PUBLIC_API_URL no definida."
  exit 1
fi

# 2. Build Frontend
echo "🔨 Compilando frontend..."
cd frontend && npm run build

# 3. Verificar Archivos
if [ ! -d ".next" ]; then
  echo "❌ Error: Directorio .next no encontrado."
  exit 1
fi

echo "✅ Build verificado exitosamente."
