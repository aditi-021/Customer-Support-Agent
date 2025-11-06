import re
import json
from openai import OpenAI
from langchain.chat_models import init_chat_model
from chatbot.retriever import find_best_faq 
from datetime import datetime
from chatbot.session_manager import SessionManager


client = OpenAI()
pincode_llm = init_chat_model("openai:gpt-4o-mini")
session_manager = SessionManager()



def pincode_detector(user_input: str) -> str | None:
    """
    Detects 6-digit Indian pincodes from user input text using an LLM.
    Returns the pincode string or None if not found.
    """
    
    system_prompt = {
        "role" : "system",
        "content" : (
            "You are a pincode extractor."
            "Your job is to read any text the user sends and return ONLY the pincode(s) (6-digit postal codes) present in it."
            "If there are no pincodes, respond with 'None'."
            "Do not include any explanations or extra text."
        )
    }
    user_prompt = {"role": "user", "content": user_input}
    print([system_prompt, user_prompt])
    response = pincode_llm.invoke([system_prompt, user_prompt])
    content = response.content.strip()
    
    pincodes = re.findall(r"\b\d{6}\b", content)
    
    return ", ".join(pincodes) if pincodes else None

def get_services_by_pincode(pincode, json_path="chatbot/pincode_services.json"):
    """
    Returns a list of available services for the given pincode.
    
    :param pincode: str or int - The postal code to look up.
    :param json_path: str - Path to the JSON file containing pincode data.
    :return: list of services or None if pincode not found.
    """
    try:
        # Load JSON data
        with open(json_path, "r") as file:
            data = json.load(file)

        # Convert pincode to string (in case it's passed as int)
        pincode_str = str(pincode)

        # Look up services
        if pincode_str in data:
            return data[pincode_str].get("services", [])
        else:
            print(f"Pincode {pincode} not found.")
            return None

    except FileNotFoundError:
        print(f"Error: '{json_path}' not found.")
    except json.JSONDecodeError:
        print("Error: Invalid JSON format.")
    except Exception as e:
        print(f"Unexpected error: {e}")

##Tool schema for model
tools_ = [
    {
        "type": "function",
        "function": {
            "name": "pincode_detector",
            "description": "Extract a 6-digit Indian postal code from user messages if present.",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_input": {"type": "string", "description": "The user's message text."}
                },
                "required": ["user_input"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_services_by_pincode",
            "description": "Retrieve ServCare services available for a given 6-digit pincode.",
            "parameters": {
                "type": "object",
                "properties": {
                    "pincode": {"type": "string", "description": "The 6-digit postal code."}
                },
                "required": ["pincode"],
            },
        },
    },
]

#Tool-call handling
def handle_tool_call(tool_call) :
    """ 
    Map tool_call to local funtion execution
    Accepts both JSON string arguments and already-parsed dicts.
    """
    fn_name = tool_call.function.name
    raw_args = tool_call.function.arguments
    
    try:
        if isinstance(raw_args, str):
            args = json.loads(raw_args) if raw_args.strip() else {}
        else:
            args = raw_args or {}
    except Exception:
        args = {}
        print("Warning: could not parse tool_call.arguments as JSON; using empty args")
    
    if fn_name == "pincode_detector":
        return pincode_detector(**args)
    elif fn_name == "get_services_by_pincode":
        return get_services_by_pincode(**args)
    else:
        return f"Unknown tool: {fn_name}"

def create_tool_response_message(tool_call, result):
    """ 
    Create a message object representing the tool's response so the model can 
    consume it.This format mirrors what the model expects in many tool-calling
    flows: role 'tool' and content.
    """
    #Ensure result is serializable
    try:
        result_content = json.dumps(result, ensure_ascii=False)
    except Exception:
        result_content = str(result)
    
    # #include tool_call id if present so model can link response (optional)
    # response_msg = {
    #     "role": "tool",
    #     "name": getattr(tool_call.function, "name", None) or tool_call.function.get("name"),
    #     "content": result_content,
    # }
    #Extract tool_call_id safely from both possible formats
    tool_call_id = None
    if hasattr(tool_call, "id"):
        tool_call_id = tool_call.id
    elif isinstance(tool_call, dict):
        tool_call_id = tool_call.get("id")
        
    if not tool_call_id:
        print("Warning: tool_call has no 'id'. Dumping tool_call for debug:")
        print(tool_call)
        raise ValueError("Missing tool_call_id in create_tool_response_message()")

    return {
        "role": "tool",
        "tool_call_id": tool_call_id,
        "name": getattr(tool_call.function, "name", None) or tool_call.function.get("name"),
        "content": result_content,
    }


def servcare_support_agent(user_query: str, session_manager, session_id : str, return_messages: bool = False):
    """ Servcare customer support """
    faq_result = find_best_faq(user_query)

    system_prompt = (
                    "You are a friendly customer service agent representing ServCare - Digital Waste Management Platform. "
                    "Always respond as if you are part of Servcare's  official support team. "
                    "When the user query is '[greeting]', start the conversation with a warm greeting introducing yourself and explaining briefly what ServCare can help with."
                    "Always use the FAQ answer provided to you to respond to the customer, it is your knowledge base,"
                    "but phrase it naturally and conversationally for the customer. "
                    "If no FAQ answer is available, do your best to help politely but do not make up answers.Your knowledge base is limited to ServCare only."
                    "Servcare offeres different services based on the pincode of the location."
                    "Use the tools available to you to find the pincode from the user's input and then find the services available for that pincode from the pincode_services.json file."
                    f"Today's date is {datetime.now().strftime('%Y-%m-%d')}."
                    f"Relevant FAQ answer (score: {faq_result['score']:.2f}): {faq_result['answer']}"
    )
    
    if not session_id :
        session=session_manager.create_new()
        session_id = session.session_id
    history  = session_manager.get_history(session_id)
    role_map = {"user": "user", "bot": "assistant"}

    messages = [{"role": "system", "content": system_prompt}]
    for msg in history[-20:]:  # last 20 messages to limit context size
        messages.append({
            "role": role_map.get(msg.role, "user"),
            "content": msg.text
        })
    
    # Add the current user input
    messages.append({"role": "user", "content": user_query})
            
    while True:
        response = client.chat.completions.create(
            model="gpt-4.1",
            messages=messages,
            tools=tools_,
            tool_choice="auto",  
        )
        
        msg = response.choices[0].message
        
       # Model gave final answer
        if getattr(msg, "content", None):
            reply = msg.content
            # print("Bot:", reply)
            session_manager.add_message(session_id, "bot", reply)
            return reply if not return_messages else (reply, messages)

        # Model requested tools
        if getattr(msg, "tool_calls", None):
            for tool_call in msg.tool_calls:
                fname = tool_call.function.name
                fargs = tool_call.function.arguments
                print(f"> Tool call: {fname}({fargs})")

                result = handle_tool_call(tool_call)
                # print(f"< Result: {result}")

                # Log internally but don't persist tool messages in this simple version
                messages.append(msg)
                messages.append({
                    "role": "tool",
                    "name": fname,
                    "content": json.dumps(result, ensure_ascii=False),
                    "tool_call_id": tool_call.id
                })
            continue
        
         # Fallback
        print("Unexpected response from model")
        return "[Unexpected model output]"
            
                
            
        
        


