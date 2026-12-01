# AI Workspace

[![CI](https://github.com/Talha668/AI-Workspace/actions/workflows/ci.yml/badge.svg)](https://github.com/Talha668/AI-Workspace/actions/workflows/ci.yml)

An AI-powered document workspace where users can upload documents, organize them into workspaces, and chat with their content using AI.

## 📸 Preview

<table>
  <tr>
    <td align="center"><img src="screenshots/dashboard.png" width="400"/><br/><i>Dashboard</i></td>
    <td align="center"><img src="screenshots/workspaces.png" width="400"/><br/><i>Workspaces</i></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/chat.png" width="400"/><br/><i>AI Chat</i></td>
    <td align="center"><img src="screenshots/upload.png" width="400"/><br/><i>Document Upload</i></td>
  </tr>
</table>

*(Note: Make sure to add your actual screenshot images to a `screenshots/` folder in the root of your repo, or update the image paths above.)*

## ✨ Features

- 📄 Upload PDF, DOCX, and TXT files
- 📁 Organize documents in workspaces
- 🤖 AI-powered Q&A with document content (Google Gemini)
- 💬 Real-time chat with WebSockets
- 🔍 Semantic search using embeddings (stored as JSON)
- ⚡ Background processing with Celery
- 🎨 Modern React frontend with TypeScript

## 🧱 Tech Stack

**Backend:** 
- Django + Django REST Framework
- PostgreSQL (using `JSONField` for vector embeddings)
- Redis + Celery for background tasks
- Channels + Daphne for WebSockets
- JWT Authentication
- Google Gemini API for AI

**Frontend:** 
- React + TypeScript
- Vite
- Tailwind CSS
- TanStack Query
- React Router

## 📦 Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 16+
- Redis

## 🚀 Setup

### 1. Clone the repository
```bash
 git clone https://github.com/Talha668/AI-Workspace.git
 cd AI-Workspace


2. Backend Setup

 cd backend
 
 # Create virtual environment
 python -m venv venv

 # Activate virtual environment
 # Windows:
 venv\Scripts\activate
 # Mac/Linux:
 source venv/bin/activate

 # Install dependencies
 pip install -r requirements.txt

 # Create and configure .env file
 cp .env.example .env
 # (Edit .env with your database, Gemini API, and secret key settings)

 # Create PostgreSQL database
 createdb workspace

 # Run migrations
 python manage.py migrate

 # Create superuser (optional)
 python manage.py createsuperuser

 # Start development server
 python manage.py runserver


3. Frontend Setup

 cd ../frontend

 # Install dependencies
 npm install

 # Create .env file
 echo "VITE_API_URL=http://localhost:8000/api" > .env

 # Start development server
 npm run dev


4. Redis & Celery (For background tasks & WebSockets)

 # Start Redis server
 redis-server

 # In a new terminal, start Celery worker
 cd backend
 celery -A config worker -l info  pool=solo

 # (Optional) Start Daphne for WebSockets
 daphne -p 8000 config.asgi:application


🔌 API Endpoints

Authentication

 Method                  Endpoint                        Description
 POST                    /api/auth/register/             Register user
 POST                    /api/auth/login/                Login
 POST                    /api/auth/token/refresh/        Refresh token

Workspaces & Documents

 Method                  Endpoint                                    Description
 GET/POST                /api/workspaces/                            List/Create workspaces
 GET/PUT/DELETE          /api/workspaces/{id}/                       Manage workspace
 POST                    /api/workspaces/{id}/upload_document/       Upload document
 GET                     /api/workspaces/{id}/documents/             List documents
 DELETE                  /api/documents/{id}/                        Delete document

AI & Conversations

 Method                  Endpoint                                    Description
 POST                    /api/ai/query/                              Query documents with AI
 POST                    /api/ai/process_documents/                  Process documents for AI
 GET/POST                /api/conversations/                         List/Create conversations
 POST                    /api/conversations/{id}/send_message/       Send message


📖 Usage

 1. Open http://localhost:5173 (or the port Vite provides).
 2. Register a new account or log in.
 3. Create a new Workspace.
 4. Upload PDF, DOCX, or TXT files to the workspace.
 5. Click "Process Documents" to generate JSON embeddings for AI.
 6. Start chatting with your documents!


🧪 Testing
 
 cd backend
 pytest


📁 Project Structure

 ai-workspace/
 ├── .github/workflows/       # CI pipeline
 ├── backend/
 │   ├── apps/
 │   │   ├── ai/              # AI & RAG service
 │   │   ├── conversations/   # Chat & messages
 │   │   ├── users/           # User management
 │   │   └── workspaces/      # Workspace & documents
 │   ├── config/              # Django settings & Celery
 │   ├── manage.py
 │   └── requirements.txt
 ├── frontend/
 │   ├── src/
 │   │   ├── components/      # React components
 │   │   ├── hooks/           # Custom hooks
 │   │   ├── pages/           # Page components
 │   │   └── services/        # API services
 │   └── package.json
 ├── screenshots/             # UI previews
 └── README.md 


📄 License

MIT


🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
```