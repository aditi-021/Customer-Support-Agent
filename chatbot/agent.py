from typing import Annotated
from typing_extensions import TypedDict

from langchain.chat_models import init_chat_model
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import InMemorySaver
from chatbot.retriever import find_best_faq 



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
    
    #step 1: try FAQ retrieval
    faq_result = find_best_faq(user_input)
    
    if faq_result:
                
        #Wrap FAQ with LLM for natural response
        final_answer = None
        for event in graph.stream(
    {
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a friendly customer service agent representing ServCare - Digital Waste Management Platform. "
                    "Always respond as if you are part of Servcare's  official support team. "
                    "If a relevant FAQ answer is provided, use it as the basis of your response "
                    "but phrase it naturally and conversationally for the customer. "
                    "If no FAQ answer is available, do your best to help politely."
                ),
            },
            {"role": "user", "content": user_input},
            # Inject FAQ only if found
            *(
                [{
                    "role": "system",
                    "content": f"Relevant FAQ answer (score: {faq_result['score']:.2f}): {faq_result['answer']}"
                }]
                if faq_result else []
            )
        ]
    },
    config={"configurable": {"thread_id": thread_id}},
    ):
            for value in event.values():
                final_answer = value["messages"][-1].content
                print("Assistant:", final_answer)

    return final_answer

    
    # #Step 2: Fallback -> normal LLM
    # final_answer = None
    # for event in graph.stream({"messages": [{"role": "user", "content": user_input}]}, 
    #     config={"configurable": {"thread_id": thread_id}},
    # ):
    #     for value in event.values():
    #         final_answer = value["messages"][-1].content
    #         print("Assistant:", final_answer)
        
    # return final_answer
