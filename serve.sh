#!/bin/bash
# Serve the kettlebell app locally
# Access from phone: use your Mac's local IP (shown below)
PORT=${1:-8888}
DIR="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "  Kettlebell Training App"
echo "  ─────────────────────────"
echo "  Local:   http://localhost:$PORT"

# Show local IP for phone access
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || echo "unknown")
echo "  Phone:   http://$LOCAL_IP:$PORT"
echo ""
echo "  Press Ctrl+C to stop"
echo ""

cd "$DIR"
python3 -m http.server $PORT
