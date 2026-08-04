#!/usr/bin/env bash
set -euo pipefail

readonly backup_directory="/var/backups/velikovskoe"
readonly timestamp="$(date --utc +%Y%m%dT%H%M%SZ)"
readonly final_path="${backup_directory}/velikovskoe-${timestamp}.dump"
readonly temporary_path="${final_path}.tmp"

umask 077
if [[ ! -d "${backup_directory}" ]]; then
  echo "Backup directory is missing: ${backup_directory}" >&2
  exit 1
fi
trap 'rm -f "${temporary_path}"' EXIT

pg_dump --dbname=velikovskoe --format=custom --compress=6 --file="${temporary_path}"
mv -- "${temporary_path}" "${final_path}"
trap - EXIT

find "${backup_directory}" -maxdepth 1 -type f -name 'velikovskoe-*.dump' -mtime +14 -delete
