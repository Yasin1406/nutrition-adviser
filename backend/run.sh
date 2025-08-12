#!/bin/bash

# Install dependencies
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Created .env file. Please add your OpenAI API key."
fi

# Run the FastAPI server
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
