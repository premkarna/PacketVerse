#!/bin/sh
# =============================================================================
# PacketVerse — Nginx Environment Variable Substitution
# Called by nginx entrypoint to inject runtime environment variables
# into the frontend configuration.
# =============================================================================

set -e

# Substitute VITE_API_URL in all JS files if set
if [ -n "$VITE_API_URL" ]; then
    echo "Substituting VITE_API_URL with: $VITE_API_URL"
    find /usr/share/nginx/html -type f -name "*.js" -exec \
        sed -i "s|__VITE_API_URL__|$VITE_API_URL|g" {} +
fi

# Substitute any other VITE_ environment variables
env | grep "^VITE_" | while IFS='=' read -r name value; do
    echo "Setting runtime env: $name=$value"
    find /usr/share/nginx/html -type f \( -name "*.js" -o -name "*.html" \) -exec \
        sed -i "s|__${name}__|$value|g" {} +
done

exit 0
