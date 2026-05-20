import os
from dotenv import load_dotenv
from groq import Groq
from ..config import settings

def get_groq_client():
    load_dotenv(override=True)
    api_key = os.getenv("GROQ_API_KEY", "") or settings.GROQ_API_KEY
    if not api_key:
        # Fallback/warning, but we will expect it to be set
        pass
    return Groq(api_key=api_key)

def call_groq_llm(prompt: str, model: str = "llama-3.1-8b-instant", temperature: float = 0.1) -> str:
    client = get_groq_client()
    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "user", "content": prompt}
            ],
            model=model,
            temperature=temperature,
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"Error calling Groq API: {str(e)}"
