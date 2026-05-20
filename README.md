# Aura CRM — AI-First HCP Interaction Log Screen

A complete, production-grade split-screen CRM module designed for Healthcare Professionals (HCPs) and pharmaceutical sales representatives. The module leverages an AI-First design system: the structured CRM form on the left side is read-only and **entirely AI-controlled**, populated dynamically by talking to the conversational Copilot on the right side.

## 🚀 Tech Stack
- **Frontend**: React UI with Redux for state management (Vite).
- **Backend**: Python with FastAPI.
- **AI Agent Framework**: LangGraph (powered by Groq models like llama-3.1-8b-instant).
- **Database**: PostgreSQL (SQLAlchemy ORM).

---


## 🏗️ Architecture & Data Flow

```mermaid
graph TD
    User([Sales Representative]) -->|Natural Language Prompt| React[React Frontend]
    React -->|Dispatches Chat Action| Redux[Redux Toolkit Store]
    Redux -->|API Call with Current Form State| FastAPI[FastAPI Backend]
    FastAPI -->|Initializes AgentState| LangGraph[LangGraph Orchestrator]
    
    subgraph LangGraph Workflow
        START --> AgentNode[1. Agent Node<br>Injects current form context]
        AgentNode -->|LLM Reasoning / Tool Decision| Route{Tool Call Present?}
        Route -->|Yes| ToolNode[2. Tool Node<br>Executes specific tool]
        ToolNode -->|Updates Form & Logs| AgentNode
        Route -->|No| END
    end
    
    LangGraph -->|Returns final state + logs| FastAPI
    FastAPI -->|JSON response| Redux
    Redux -->|Updates state.currentForm| React
    React -->|Reflects changes| UI[Auto-filled CRM Form]
```

### LangGraph Workflow Details
- **State Definition**: The LangGraph state holds `messages` (chat history), `form_state` (current CRM form fields), and `tool_logs` (logs of executed tools).
- **System Prompt Injection**: Every time the agent runs, the current form state is serialized and injected into the LLM system prompt. This ensures the LLM has complete context on what fields are already filled or empty.
- **LLM Tool Binding**: We bind 5 tools to the `llama-3.3-70b-versatile` model on Groq. The LLM decides which tool to call and extracts parameters automatically.

---

## 🛠️ The 5 LangGraph Tools

1. **`log_interaction_tool`**: Used when a user reports a new interaction. Extracts: HCP name, clinic/location, date, sentiment, products discussed, brochures shared, and notes.
2. **`edit_interaction_tool`**: Used when editing or correcting specific fields. Modifies only the requested fields (e.g., correcting a spelling error in a name) and preserves the rest.
3. **`summarize_interaction_tool`**: Uses Groq LLM to generate a concise, 3-sentence professional medical CRM summary based on discussion notes and products.
4. **`followup_recommendation_tool`**: Uses Groq LLM to suggest next actions (e.g., "Schedule clinical trial data follow-up in 2 weeks") based on sentiment and products.
5. **`compliance_checker_tool`**: Audits notes and discussions for compliance warnings (e.g., off-label promotion, promising cures, bribery/kickbacks) and flags warnings or non-compliance.

---

## 📂 Project Folder Structure

```text
Log Interaction/
├── .env                          # Root Environment variables
├── README.md                     # Documentation
├── backend/
│   ├── .env                      # Backend specific Env variables
│   ├── requirements.txt          # Python dependencies
│   └── app/
│       ├── __init__.py
│       ├── main.py               # FastAPI server entry point
│       ├── config.py             # Settings configurations
│       ├── database.py           # SQLAlchemy setup
│       ├── models.py             # SQLite Interaction schema
│       ├── schemas.py            # Pydantic schemas (forms & requests)
│       ├── routers/
│       │   ├── __init__.py
│       │   └── interaction.py    # APIs (Chat & CRUD)
│       ├── graph/
│       │   ├── __init__.py
│       │   ├── state.py          # LangGraph state definition
│       │   ├── nodes.py          # Agent and tool nodes
│       │   └── workflow.py       # Compiled StateGraph
│       └── tools/
│           ├── __init__.py
│           ├── llm_util.py       # Helper for calling Groq from tools
│           ├── log_tool.py       # Tool 1: Log Interaction
│           ├── edit_tool.py      # Tool 2: Edit Interaction
│           ├── summarize_tool.py # Tool 3: Summarize
│           ├── followup_tool.py  # Tool 4: Recommend Follow-up
│           └── compliance_tool.py# Tool 5: Compliance Checker
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx              # React mounting with Redux Provider
        ├── App.jsx               # Dashboard split-screen UI
        ├── App.css               # Component layout CSS
        ├── index.css             # Design tokens & global layout CSS
        └── store/
            ├── index.js          # Redux Store configuration
            └── interactionSlice.js# Redux Slice for form, chat, and thunks
```

---

## ⚙️ Setup & Execution

### Prerequisites
- Python 3.9+
- Node.js 18+
- Groq API Key (get one from [Groq Console](https://console.groq.com/))

### 1. Backend Setup & Run

1. Open your terminal in the `backend/` directory.
2. In the `.env` file (located in both root and `backend/`), replace `YOUR_GROQ_API_KEY_HERE` with your actual Groq API key:
   ```env
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
   ```
3. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows PowerShell:
   .\venv\Scripts\Activate.ps1
   # On Linux/macOS:
   source venv/bin/activate
   ```
4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
The backend API documentation will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup & Run

1. Open another terminal in the `frontend/` directory.
2. Install packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the address shown (usually `http://localhost:5173/`).

---

## 🔗 LangGraph AI Agent & Tools & Sample Prompts

Use the clickable **Demo Scenario Shortcuts** located directly above the chat input to automatically load and test these prompts:

### 1. Log a New Interaction
- **Prompt**: `"Today I met Dr Smith at Mayo Clinic and discussed Product X efficacy. Sentiment was positive and brochures were shared."`
- **Action**: LangGraph calls `log_interaction_tool` extracting doctor details, product, and sentiment. The form fields auto-fill immediately.

### 2. Edit Existing Fields
- **Prompt**: `"Actually the doctor was Dr John and sentiment negative."`
- **Action**: LangGraph calls `edit_interaction_tool`. The doctor's name updates to "Dr John" and the sentiment badge turns red/negative, while all other fields (Product X, brochures, Mayo Clinic) remain intact.

### 3. Generate medical summary
- **Prompt**: `"Summarize this interaction."`
- **Action**: LangGraph calls `summarize_interaction_tool`, which reads the current details and populates the **AI Generated Summary** text area with a concise medical summary.

### 4. Get Follow-Up Actions
- **Prompt**: `"What follow-up action do you recommend?"`
- **Action**: LangGraph calls `followup_recommendation_tool` and fills in the **Follow-Up Action Plan** field based on Dr John's negative sentiment and Product X discussion.

### 5. Run Compliance Check
- **Prompt**: `"Check this interaction for compliance issues."`
- **Action**: LangGraph calls `compliance_checker_tool` to audit the text notes. The compliance card at the bottom will display the warning status and detail report.

*Once the interaction is finalized, click the **"Save Interaction to CRM"** button at the bottom of the form to commit the record to the PostgreSQL database. You can review all saved records under the **"Logged Interactions"** tab!*
