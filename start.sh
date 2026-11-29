#!/usr/bin/env zsh
# Shortcut script to launch Simplifier dev server and open in default browser

# Change to project directory
cd "$(dirname "$0")"

# Install npm dependencies if needed (skip if already installed)
if ! npm ls > /dev/null 2>&1; then
  echo "Installing npm dependencies..."
  npm install
fi

# Start Vite dev server in background
echo "Starting Vite dev server..."
npx vite --port 5173 &
DEV_PID=$!

# Give the server a moment to start
sleep 3

# Open the site in default browser (macOS)
open http://localhost:5173

# Wait for the dev server process; press Ctrl+C to stop both
wait $DEV_PID
