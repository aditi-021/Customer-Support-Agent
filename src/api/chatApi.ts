// // src/api/chatApi.ts

// const API_BASE_URL = "http://127.0.0.1:8000";

// export interface ChatResponse {
//   reply: string;
//   session_id: string;
// }

// /**
//  * Sends a message to the backend FastAPI chatbot.
//  * @param message - The user's message text.
//  * @param sessionId - Current session ID or null.
//  */
// export async function sendMessageToBackend(
//   message: string,
//   sessionId: string | null
// ): Promise<ChatResponse> {
//   const response = await fetch(`${API_BASE_URL}/chat`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ message, session_id: sessionId }),
//   });

//   if (!response.ok) {
//     const errorText = await response.text();
//     throw new Error(`Backend error: ${errorText}`);
//   }

//   return response.json();
// }
