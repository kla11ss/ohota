#!/usr/bin/env bash
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y --no-install-recommends \
  ca-certificates \
  curl \
  gnupg \
  nginx \
  openssl \
  postgresql \
  postgresql-contrib \
  ufw

if ! command -v node >/dev/null 2>&1 || [[ "$(node --version)" != v22.* ]]; then
  curl --fail --silent --show-error --location \
    https://deb.nodesource.com/setup_22.x \
    --output /tmp/nodesource-setup.sh
  bash /tmp/nodesource-setup.sh
  rm -f /tmp/nodesource-setup.sh
  apt-get install -y --no-install-recommends nodejs
fi

corepack enable
corepack prepare pnpm@11.9.0 --activate

if ! getent group velikovskoe >/dev/null; then
  groupadd --system velikovskoe
fi
if ! id -u velikovskoe >/dev/null 2>&1; then
  useradd \
    --system \
    --gid velikovskoe \
    --home-dir /opt/velikovskoe \
    --shell /usr/sbin/nologin \
    velikovskoe
fi

install -d -o root -g velikovskoe -m 0750 /etc/velikovskoe
install -d -o velikovskoe -g velikovskoe -m 0755 /opt/velikovskoe/releases
install -d -o postgres -g postgres -m 0700 /var/backups/velikovskoe

systemctl enable --now postgresql
systemctl enable --now nginx

ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow "Nginx Full"
ufw --force enable

install -d -m 0755 /etc/ssh/sshd_config.d
install -m 0644 \
  deploy/99-velikovskoe-hardening.conf \
  /etc/ssh/sshd_config.d/99-velikovskoe-hardening.conf
sshd -t
systemctl reload ssh

node --version
pnpm --version
psql --version
nginx -v
