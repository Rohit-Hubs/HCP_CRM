import os
from dotenv import load_dotenv
from groq import Groq

# Load environment variables
load_dotenv()
api_key = os.getenv("GROQ_API_KEY")
print("=== Diagnostic Check ===")
print("Loaded Key Length:", len(api_key) if api_key else 0)
print("Key Starts With:", api_key[:10] if api_key else "None")

try:
    client = Groq(api_key=api_key)
    chat_completion = client.chat.completions.create(
        messages=[
            {"role": "user", "content": "Hello"}
        ],
        model="llama-3.3-70b-versatile",
    )
    print("API Status: ACTIVE")
    print("Response snippet:", chat_completion.choices[0].message.content[:50])
except Exception as e:
    print("API Status: REJECTED")
    print("Detailed Error:", str(e))
