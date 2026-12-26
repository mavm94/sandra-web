#!/bin/sh
# Sirve la web con nginx y la pone al día desde GitHub cada minuto.
#   Puerto 80: web y panel (red local)
#   Puerto 81: solo la web, sin panel (el que se puede abrir a internet)
CARPETA=${CARPETA:-/web}
RAMA=${RAMA:-main}
CONF=${CONF:-/etc/nginx/conf.d/default.conf}

servidor() {
  cat <<FIN
server {
  listen $1;
  server_name _;
  root $CARPETA;
  absolute_redirect off;
  server_tokens off;
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
  add_header Cache-Control "no-cache";
  add_header X-Content-Type-Options "nosniff";
  add_header X-Frame-Options "SAMEORIGIN";
  location ~ /\. { return 404; }
  location ^~ /unraid { return 404; }
  $2
}
FIN
}
{ servidor "${PUERTO_PANEL:-80}" ""; servidor "${PUERTO_WEB:-81}" "location ^~ /admin { return 404; }"; } > "$CONF"

(
  while sleep "${CADA:-60}"; do
    git -C "$CARPETA" fetch -q --depth 1 origin "$RAMA" && git -C "$CARPETA" reset -q --hard "origin/$RAMA"
  done
) &

exec nginx -g 'daemon off;'
