#!/usr/bin/env bash
set -euo pipefail

idea="${IDEA_HOME:?Point IDEA_HOME at an IntelliJ IDEA install}"
root="$(cd "$(dirname "$0")/.." && pwd)"
report="${1:-$root/build/intellij}"
state="$(mktemp -d)"
plant="$root/engine/src/commonMain/kotlin/gg/thinice/Planted.kt"
trap 'rm -rf "$state" "$plant"' EXIT

printf 'idea.system.path=%s/system\nidea.config.path=%s/config\nidea.log.path=%s/log\n' "$state" "$state" "$state" > "$state/idea.properties"
export IDEA_PROPERTIES="$state/idea.properties"

rm -rf "$report"
cp "$root/scripts/planted/Planted.kt" "$plant"
"$idea/bin/inspect.sh" "$root" -e "$report" -d "$root/engine/src" -v1
rm "$plant"

for inspection in CanBeVal UnusedSymbol unused; do
    if ! grep -qs "Planted.kt" "$report/$inspection.xml"; then
        echo "IntelliJ missed the planted $inspection mistake, so this report can't be trusted." >&2
        exit 1
    fi
done
"$idea/bin/format.sh" -d -r -s "$root/.idea/codeStyles/Project.xml" -m '*.kt' "$root/engine/src"
