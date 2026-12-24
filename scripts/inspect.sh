#!/usr/bin/env bash
set -euo pipefail

idea="${IDEA_HOME:?Point IDEA_HOME at an IntelliJ IDEA install}"
root="$(cd "$(dirname "$0")/.." && pwd)"
report="${1:-$root/build/intellij}"
state="$(mktemp -d)"
trap 'rm -rf "$state"' EXIT

printf 'idea.system.path=%s/system\nidea.config.path=%s/config\nidea.log.path=%s/log\n' "$state" "$state" "$state" > "$state/idea.properties"
export IDEA_PROPERTIES="$state/idea.properties"

rm -rf "$report"
"$idea/bin/inspect.sh" "$root" -e "$report" -d "$root/engine/src" -v1
"$idea/bin/format.sh" -d -r -s "$root/.idea/codeStyles/Project.xml" -m '*.kt' "$root/engine/src"
