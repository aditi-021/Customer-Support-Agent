import chatbot.config  # ensures API key is loaded
from chatbot.agent import stream_graph_updates


def main():
    print("Chatbot ready! Type 'quit' or 'exit' to stop.\n")
    while True:
        user_input = input("User: ")
        if user_input.lower() in ["quit", "exit", "q"]:
            print("Goodbye!")
            break
        stream_graph_updates(user_input)


if __name__ == "__main__":
    main()
