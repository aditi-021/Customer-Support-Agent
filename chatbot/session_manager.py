# chatbot/session_manager.py
import time
import uuid
from dataclasses import dataclass, field
from typing import List, Dict, Optional

@dataclass
class Message:
    role: str  # 'user' or 'bot'
    text: str
    ts: float = field(default_factory=time.time)

@dataclass
class Session:
    session_id: str
    created_at: float = field(default_factory=time.time)
    last_active: float = field(default_factory=time.time)
    messages: List[Message] = field(default_factory=list)

class SessionManager:
    def __init__(self, timeout=1800):  # 30 min
        self.sessions: Dict[str, Session] = {}
        self.timeout = timeout
    
    def list_sessions(self) -> List[str]:
        """Return all active session IDs."""
        return list(self.sessions.keys())

    def create_new(self) -> Session:
        """Create and store a new session."""
        new_id = str(uuid.uuid4())
        session = Session(session_id=new_id)
        self.sessions[new_id] = session
        return session

    def get(self, session_id: str) -> Optional[Session]:
        """Retrieve a session by ID if it exists."""
        return self.sessions.get(session_id)


    def get_or_create(self, session_id=None) -> Session:
        if session_id and session_id in self.sessions:
            s = self.sessions[session_id]
            s.last_active = time.time()
            return s
        new_id = session_id or str(uuid.uuid4())
        s = Session(session_id=new_id)
        self.sessions[new_id] = s
        return s

    def add_message(self, session_id: str, role: str, text: str):
        s = self.sessions[session_id]
        s.messages.append(Message(role=role, text=text))
        s.last_active = time.time()

    def get_history(self, session_id: str) -> List[Message]:
        return self.sessions[session_id].messages
