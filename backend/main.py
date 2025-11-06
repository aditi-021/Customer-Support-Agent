# main.py
import chatbot.config  # ensure environment variables are loaded
from chatbot.agent import servcare_support_agent
from chatbot.session_manager import SessionManager

def main():
    session_manager = SessionManager()

    print("Welcome to ServCare multi-session chatbot!")
    print("Commands: 'new' -> new session, 'list' -> list sessions, session-id -> load session, 'quit' to exit.\n")

    # choose or create session
    while True:
        choice = input("Enter session ID / 'new' / 'list' / 'quit': ").strip()
        if choice.lower() == "quit":
            print("Goodbye!")
            return
        if choice.lower() == "list":
            sessions = session_manager.list_sessions()
            if sessions:
                print("Sessions:")
                for s in sessions:
                    print("  ", s)
            else:
                print("No sessions found.")
            continue
        if choice.lower() == "new":
            session = session_manager.create_new()
            print(f"Created new session: {session.session_id}")
            break
        # try to load existing session
        session = session_manager.get(choice)
        if session:
            print(f"Loaded session: {session.session_id}")
            break
        print("Invalid input. Try again.")

    print("\nChatbot ready! Type 'quit' to stop or 'switch' to pick another session.\n")
    
    #For greeting
    greeting = servcare_support_agent(
        user_query="[greeting]" ,
        session_manager=session_manager,
        session_id=session.session_id,
        return_messages=False,
    )
    print("Servcare Agent:", greeting)

    while True:
        user_input = input("User: ").strip()
        if not user_input:
            continue
        
        if user_input.lower() in ["quit", "exit", "q"]:
            print("Goodbye!")
            break
        if user_input.lower() == "switch":
            # go back to session chooser
            main()
            return

        # persist user's message
        session_manager.add_message(session.session_id, "user", user_input)

        # call the agent - it will read & write to session memory
        reply = servcare_support_agent(
            user_query=user_input,
            session_manager=session_manager,
            session_id=session.session_id,
            return_messages=False,
        )

        # agent already stored its messages; show reply
        print("Servcare Agent:", reply)


if __name__ == "__main__":
    main()
