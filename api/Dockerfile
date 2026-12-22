FROM dunglas/frankenphp:1-php8.4-trixie AS base
RUN install-php-extensions pdo_pgsql intl zip opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app

FROM base AS dev
COPY . .
RUN composer install --no-interaction --prefer-dist
CMD ["composer", "test"]

FROM base AS prod
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --prefer-dist
COPY . .
RUN composer dump-autoload --optimize --no-dev \
 && php artisan l5-swagger:generate \
 && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
 && useradd appuser \
 && setcap -r /usr/local/bin/frankenphp \
 && chown -R appuser:appuser storage bootstrap/cache /config/caddy /data/caddy
USER appuser
CMD ["sh", "docker/start.sh"]
