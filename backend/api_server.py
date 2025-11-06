# # backend/api_server.py
# import chatbot.config
# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware
# from chatbot.agent import servcare_support_agent
# from chatbot.session_manager import SessionManager

# app = FastAPI()
# session_manager = SessionManager()

# # Allow frontend on localhost:5173 (Vite default)
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],  # or specify ["http://localhost:5173"]
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# @app.post("/chat")
# async def chat_with_bot(data: dict):
#     user_input = data.get("message", "")
#     session_id = data.get("session_id", "")

#     reply = servcare_support_agent(
#         user_query=user_input,
#         session_manager=session_manager,
#         session_id=session_id,
#         return_messages=False,
#     )
#     return {"reply": reply}

import chatbot.config
from fastapi import FastAPI
from pydantic import BaseModel
from chatbot.agent import servcare_support_agent
from chatbot.session_manager import SessionManager
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

session_manager = SessionManager()

# Allow frontend on localhost:5173 (Vite default)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or specify ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    session_id: str | None = None
    user_input: str

@app.post("/api/chat")
def chat(request: ChatRequest):
    # create or load session
    if not request.session_id:
        session = session_manager.create_new()
    else:
        session = session_manager.get(request.session_id) or session_manager.create_new()
    
    # handle greeting or normal input
    if request.user_input == "[greeting]":
        reply = servcare_support_agent(
            user_query="[greeting]",
            session_manager=session_manager,
            session_id=session.session_id,
            return_messages=False,
        )
    else:
        session_manager.add_message(session.session_id, "user", request.user_input)
        reply = servcare_support_agent(
            user_query=request.user_input,
            session_manager=session_manager,
            session_id=session.session_id,
            return_messages=False,
        )

    return {
        "session_id": session.session_id,
        "reply": reply
    }
    
@app.post("/api/session/new")
async def new_session():
    session = session_manager.create_new()
    return {"session_id": session.session_id}

