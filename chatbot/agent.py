from typing import Annotated
from typing_extensions import TypedDict

from langchain.chat_models import init_chat_model
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import InMemorySaver


# Define state type
class State(TypedDict):
    messages: Annotated[list, add_messages]


# Initialize chat model
llm = init_chat_model("openai:gpt-4.1")

# Build LangGraph workflow
graph_builder = StateGraph(State)

def chatbot(state: State):
    return {"messages": [llm.invoke(state["messages"])]}

graph_builder.add_node("chatbot", chatbot)
graph_builder.add_edge(START, "chatbot")
graph_builder.add_edge("chatbot", END)

# Memory backend (InMemory, or SQLite/Postgres for production)
memory = InMemorySaver()
graph = graph_builder.compile(checkpointer=memory)


# Streaming wrapper
def stream_graph_updates(user_input: str, thread_id: str = "default-thread"):
    for event in graph.stream({"messages": [{"role": "user", "content": user_input}]}, 
        config={"configurable": {"thread_id": thread_id}},
    ):
        for value in event.values():
            print("Assistant:", value["messages"][-1].content)
