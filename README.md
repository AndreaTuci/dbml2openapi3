# dbml2openapi3
`dbml2openapi3` is a web application that allows you to convert a database schema written in DBML into an OpenAPI 3 specification.
It provides a simple frontend for uploading or pasting your DBML, and a backend that parses the DBML and generates the corresponding OpenAPI 3 schema.

## Features
Frontend: User-friendly interface built with Vue 3 and Vuetify.
Backend: Express.js server that handles DBML file uploads or text input and returns the OpenAPI 3 schema.
Automatic conversion: Supports basic DBML types and generates CRUD endpoints for each table.

## Project Structure
### Getting Started
#### Prerequisites
Node.js (v18 or higher recommended)
npm

### Start in Development Mode
To start both the backend and frontend in development mode, simply run: 

```bash
./run.sh
```

It will install the necessary dependencies for both the backend and frontend, and then start both servers concurrently.

The backend will be available at http://localhost:3000
The frontend will be available at http://localhost:5173
The script will also allow you to:

Press S to restart the backend
Press F to restart the frontend
Press Ctrl+C to stop both


```
dbml2openapi3
├─ README.md
├─ backend
│  ├─ package.json
│  ├─ server.js
│  └─ uploads
├─ frontend
│  ├─ index.html
│  ├─ package.json
│  ├─ src
│  │  ├─ App.vue
│  │  ├─ main.js
│  │  └─ plugins
│  │     └─ vuetify.js
│  └─ vite.config.js
├─ .gitignore
├─ logger.js
└─ run.sh
```