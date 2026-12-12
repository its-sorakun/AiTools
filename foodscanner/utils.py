# Implementation: loads repository-level environment variables and creates an OpenAI client for FoodScanner.
import os
from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI

# Resolve .env relative to the repository root so the app works from any directory.
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"

def load_env():
    load_dotenv(dotenv_path=ENV_PATH)

def get_openai_client() -> OpenAI:
    load_env()
    api_key = os.getenv("OPENAI_API_KEY")
    return OpenAI(api_key=api_key)
