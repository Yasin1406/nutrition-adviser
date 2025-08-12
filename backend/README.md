# AI Nutrition Advisor Backend

FastAPI backend for the AI-Based Nutrition Advisor for Bangladesh.

## Features

- User authentication with JWT tokens
- Food logging with AI-powered parsing (OpenAI integration)
- Nutrient analysis using Decision Tree classifier
- 7-day data TTL with automatic cleanup
- Budget-based shopping list generation
- Market price fetching for Bangladeshi foods

## Setup

1. Install dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

2. Create environment file:
\`\`\`bash
cp .env.example .env
\`\`\`

3. Add your OpenAI API key to `.env`:
\`\`\`
OPENAI_API_KEY=your_api_key_here
\`\`\`

4. Run the server:
\`\`\`bash
chmod +x run.sh
./run.sh
\`\`\`

Or manually:
\`\`\`bash
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
\`\`\`

## API Endpoints

- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /food/log` - Log food intake
- `GET /food/logs` - Get food logs
- `GET /analysis/nutrients` - Analyze nutrition
- `POST /shopping/list` - Generate shopping list
- `GET /health` - Health check

## Database

Uses SQLite with automatic 7-day data retention. Old data is cleaned up daily at 2 AM.

## AI Model

Uses scikit-learn DecisionTreeClassifier trained on Bangladeshi food composition data and WHO nutritional guidelines.
