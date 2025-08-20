#!/bin/bash

cd "$(dirname "$0")"

GREEN="\033[0;32m"
CYAN="\033[0;36m"
YELLOW="\033[1;33m"
RESET="\033[0m"

start_backend() {
    OLD_PID=$(lsof -ti:3000)
    if [ ! -z "$OLD_PID" ]; then
        echo -e "${YELLOW}Vecchio backend (PID $OLD_PID) trovato, killo...${RESET}"
        kill -9 $OLD_PID
    fi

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
