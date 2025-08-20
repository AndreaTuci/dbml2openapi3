#!/bin/bash

cd "$(dirname "$0")"

GREEN="\033[0;32m"
CYAN="\033[0;36m"
YELLOW="\033[1;33m"
RED="\033[0;31m"
RESET="\033[0m"

# Check Node version
NODE_VERSION=$(node -v | sed 's/v//')
NODE_MAJOR=$(echo $NODE_VERSION | cut -d. -f1)

if [ "$NODE_MAJOR" -lt 20 ]; then
    echo -e "${RED}Errore: Node.js >= 20 richiesto. Versione corrente: $NODE_VERSION${RESET}"
    exit 1
fi

# Check and install dependencies
install_deps() {
    SERVICE_DIR=$1
    if [ ! -d "$SERVICE_DIR/node_modules" ]; then
        echo -e "${YELLOW}Installando dipendenze in $SERVICE_DIR...${RESET}"
        cd $SERVICE_DIR
        npm install
        cd ..
    fi
}

start_backend() {
    OLD_PID=$(lsof -ti:3000)
    if [ ! -z "$OLD_PID" ]; then
        echo -e "${YELLOW}Vecchio backend (PID $OLD_PID) trovato, killo...${RESET}"
        kill -9 $OLD_PID
    fi

    install_deps "backend"

    cd backend
    npm run start &
    BACKEND_PID=$!
    cd ..
}

start_frontend() {
    OLD_PID=$(lsof -ti:5173)
    if [ ! -z "$OLD_PID" ]; then
        echo -e "${YELLOW}Vecchio frontend (PID $OLD_PID) trovato, killo...${RESET}"
        kill -9 $OLD_PID
    fi

    install_deps "frontend"

    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
}

cleanup() {
    echo -e "\n${YELLOW}Stopping backend and frontend...${RESET}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup INT

start_backend
start_frontend

echo -e "\n${CYAN}Premi ${GREEN}S${CYAN} per restart backend | ${GREEN}F${CYAN} per restart frontend | Ctrl+C per uscire${RESET}\n"

while true; do
    read -n 1 key
    case "$key" in
        S|s)
            echo -e "\n${CYAN}Restarting backend...${RESET}"
            kill $BACKEND_PID 2>/dev/null
            start_backend
            ;;
        F|f)
            echo -e "\n${CYAN}Restarting frontend...${RESET}"
            kill $FRONTEND_PID 2>/dev/null
            start_frontend
            ;;
    esac
done
