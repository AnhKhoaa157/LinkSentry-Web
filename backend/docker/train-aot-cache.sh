#!/bin/sh
# Runs the application once during the image build and writes a Java AOT cache.
# Usage: train-aot-cache.sh <cache file>. Used only by the Dockerfile.
set -eu

cache=$1
data=/tmp/training-database

install -d -o postgres -g postgres "$data" /run/postgresql
su postgres -s /bin/sh -c "initdb --pgdata=$data --auth=trust --username=linksentry >/dev/null"
su postgres -s /bin/sh -c "pg_ctl --pgdata=$data --wait --silent --options='-c listen_addresses=127.0.0.1' start"
createdb --host=127.0.0.1 --username=linksentry linksentry

java "-XX:AOTCacheOutput=$cache" -jar /app/app.jar &
app=$!

attempts=0
until wget --quiet --output-document=/dev/null http://127.0.0.1:8080/api/v1/health/database; do
    attempts=$((attempts + 1))
    if [ "$attempts" -ge 120 ] || ! kill -0 "$app"; then
        echo "The application did not start during cache training." >&2
        exit 1
    fi
    sleep 1
done

# First-request classes: create a device, as every new visitor does.
wget --quiet --output-document=/dev/null --header='Content-Type: application/json' \
    --post-data='{"clientLabel":"training"}' http://127.0.0.1:8080/api/v1/devices

# Java writes the cache while it shuts down. 143 is the normal exit code after SIGTERM.
kill -TERM "$app"
status=0
wait "$app" || status=$?
[ "$status" -eq 0 ] || [ "$status" -eq 143 ]

su postgres -s /bin/sh -c "pg_ctl --pgdata=$data --silent --mode=immediate stop"
test -s "$cache"
