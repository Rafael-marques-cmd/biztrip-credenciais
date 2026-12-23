#!/bin/sh
set -e
php artisan migrate --force
php artisan db:seed --force
if [ "$APP_ENV" = "production" ]; then
  php artisan optimize
fi
export SERVER_NAME=":${PORT:-8000}"
exec frankenphp run --config /etc/frankenphp/Caddyfile --adapter caddyfile
