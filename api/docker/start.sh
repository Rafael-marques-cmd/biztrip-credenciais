#!/bin/sh
set -e
php artisan migrate --force
php artisan db:seed --force          # idempotente
if [ "$APP_ENV" = "production" ]; then
  php artisan optimize               # só em produção: cache de config quebra o isolamento dos testes
fi
export SERVER_NAME=":${PORT:-8000}"  # a hospedagem define PORT e faz o TLS
exec frankenphp run --config /etc/frankenphp/Caddyfile --adapter caddyfile
