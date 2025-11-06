//The second method
export const sendMessageToBot = async (userInput, sessionId = null) => {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_input: userInput, session_id: sessionId }),
    });

    if (!response.ok) throw new Error("Failed to send message");

    return await response.json();
  } catch (err) {
    console.error("Chat error:", err);
    return null;
  }
};

export const createNewSession = async () => {
  try {
    const response = await fetch("http://127.0.0.1:8000/api/session/new", {
      method: "POST",
    });

    if (!response.ok) throw new Error("Failed to create session");
    return await response.json(); // { session_id: "xyz123" }
  } catch (err) {
    console.error("Session creation error:", err);
    return null;
  }
};
