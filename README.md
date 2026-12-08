# NYX — AI Merchant Operating System

An AI-powered merchant operating system designed to help businesses understand revenue, identify growth opportunities, improve customer retention, and make smarter operational decisions.

## Features

- **Dashboard:** Business performance and revenue overview.
- **AI Agents:** Revenue, Recovery, Growth, Campaign, Retention, and Strategy agents.
- **Intelligence Center:** AI-powered business insights.
- **Revenue Analytics:** Revenue trends and customer metrics.
- **Payments:** Payment operations and Razorpay integration.
- **Action Center:** Business recommendations and actions.

## Technology Stack

**Frontend**
- React 19
- Vite
- Tailwind CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy

**AI and Machine Learning**
- LangGraph
- LangChain
- Scikit-learn
- XGBoost
- Groq
- Google Gemini

**Infrastructure**
- Docker
- Docker Compose

## Project Structure

```text
NYX/
├── Backend/
│   ├── ML/
│   ├── agents/
│   ├── data/
│   ├── routes/
│   ├── services/
│   └── main.py
├── frontend/
│   └── src/
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites
- Docker Desktop
- Docker Compose
- Git

### Clone the repository

```bash
git clone https://github.com/ven420-ai/NYX.git
cd NYX
```

### Configure environment variables

Create `Backend/.env` with your local database and API credentials. Never commit real credentials.

### Run with Docker

```bash
docker compose build
docker compose up -d
```

### Access NYX

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

### Stop NYX

```bash
docker compose down
```

## Development Status

NYX is actively under development. Features, integrations, and deployment configurations are evolving.

## Future Improvements

- Production deployment
- Enhanced ML model performance
- Expanded AI agent orchestration
- Advanced merchant analytics
- Automated business recommendations

## License

No license has been specified yet.