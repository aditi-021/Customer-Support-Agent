import chatbot.config
from chatbot.agent import stream_graph_updates
from chatbot.session_manager import SessionManager


def main():
    #initialize session manager
    session_manager = SessionManager()
    session = session_manager.get_or_create()
    
    print("Chatbot ready! Type 'quit' or 'exit' to stop.\n")
    while True:
        user_input = input("User: ")
        if user_input.lower() in ["quit", "exit", "q"]:
            print("Goodbye!")
            break
        
        #store user message
        session_manager.add_message(session.session_id, "user", user_input)
        #send to chatbot core
        response = stream_graph_updates(user_input, thread_id=session.session_id)
        
        #store bot reply 
        session_manager.add_message(session.session_id, "bot", response)
        


if __name__ == "__main__":
    main()
