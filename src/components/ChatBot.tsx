// import { useState, useRef, useEffect } from "react";
// import { X, Send, Leaf, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { cn } from "@/lib/utils";
// import { sendMessageToBackend } from "@/api/chatApi";
// import {sendMessageToBot } from "@/api/chatService";

// type MessageRole = "bot" | "user";

// interface Message {
//   role: MessageRole;
//   content: string;
//   options?: string[];
// }

// type ConversationStep = 
//   | "greeting" 
//   | "intent" 
//   | "service-selection" 
//   | "pincode" 
//   | "availability-check" 
//   | "booking-confirmation"
//   | "further-queries"
//   | "end";

// interface ChatBotProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// const services = [
//   "Plastic Collection",
//   "E-Waste Pickup",
//   "General Recycling"
// ];

// export function ChatBot({ isOpen, onClose }: ChatBotProps) {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [sessionId, setSessionId] = useState<string | null>(null);

//   const [currentStep, setCurrentStep] = useState<ConversationStep>("greeting");
//   const [inputValue, setInputValue] = useState("");
//   const [selectedService, setSelectedService] = useState("");
//   const [pincode, setPincode] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   useEffect(() => {
//     const startChat = async () => {
//       try {
//         const response = await sendMessageToBot("[greeting]");
//         if (response) {
//           setMessages([{ role: "bot", content: response.reply }]);
//           setSessionId(response.session_id);
//         }
//       } catch (error) {
//         console.error("Error starting chat:", error);
//       }
//     };
//     startChat();
//   }, []);


//   // const handleSendMessage = async (e: React.FormEvent) => {
//   //   e.preventDefault();
    
//   //   if (!inputValue.trim()) return;

//   //   const userMessage = inputValue.trim();
//   //   addUserMessage(userMessage);
//   //   setInputValue("");
//   //   setIsTyping(true);

//   //   try {
//   //     const data = await sendMessageToBackend(userMessage, sessionId);

//   //     if (data.session_id && !sessionId) {
//   //       setSessionId(data.session_id);
//   //       localStorage.setItem("servcare_session_id", data.session_id);
//   //     }

//   //     setTimeout(() => {
//   //       addBotMessage(data.reply);
//   //       setIsTyping(false);
//   //     }, 600);
//   //   } catch (err) {
//   //     console.error(err);
//   //     setIsTyping(false);
//   //     addBotMessage("Sorry, I'm having trouble connecting to the server.");

//   //   }
    
//   // };

//   const handleSendMessage = async () => {
//     if (!inputValue.trim()) return;

//     const userMsg: Message = { role: "user", content: inputValue };
//     setMessages((prev) => [...prev, userMsg]);

//     setIsTyping(true);
//     try {
//       const response = await sendMessageToBot(inputValue, sessionId);
//       if (response) {
//         setMessages((prev) => [...prev, { role: "bot", content: response.reply }]);
//         if (response.session_id && !sessionId) {
//           setSessionId(response.session_id);
//           localStorage.setItem("servcare_session_id", response.session_id);
//         }
//       }
//     } catch (err) {
//       console.error(err);
//       setMessages((prev) => [...prev, { role: "bot", content: "Sorry, I'm having trouble connecting to the server." }]);
//     } finally {
//       setIsTyping(false);
//     }

//     setInputValue("");
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6 pointer-events-none">
//       <div className="w-full max-w-md h-[600px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col pointer-events-auto animate-in slide-in-from-bottom-5 duration-300">
//         {/* Header */}
//         <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-t-2xl">
//           <div className="flex items-center gap-2">
//             <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
//               <Leaf className="w-6 h-6" />
//             </div>
//             <div>
//               <h3 className="font-semibold text-sm">ServCare Assistant</h3>
//               <p className="text-xs opacity-90">Reducing waste, one chat at a time 🌱</p>
//             </div>
//           </div>
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={onClose}
//             className="hover:bg-white/20 text-primary-foreground"
//           >
//             <X className="w-5 h-5" />
//           </Button>
//         </div>

//         {/* Messages */}
//         <div className="flex-1 overflow-y-auto p-4 space-y-4">
//           {messages.map((message, index) => (
//             <div
//               key={index}
//               className={cn(
//                 "flex gap-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
//                 message.role === "user" ? "justify-end" : "justify-start"
//               )}
//             >
//               {message.role === "bot" && (
//                 <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
//                   <Leaf className="w-4 h-4 text-primary" />
//                 </div>
//               )}
//               <div className="flex flex-col gap-2 max-w-[80%]">
//                 <div
//                   className={cn(
//                     "px-4 py-2 rounded-2xl text-sm",
//                     message.role === "user"
//                       ? "bg-primary text-primary-foreground ml-auto"
//                       : "bg-muted text-foreground"
//                   )}
//                 >
//                   {message.content}
//                 </div>
//               </div>
//             </div>
//           ))}
          
//           {isTyping && (
//             <div className="flex gap-2 items-center">
//               <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
//                 <Leaf className="w-4 h-4 text-primary" />
//               </div>
//               <div className="bg-muted px-4 py-2 rounded-2xl">
//                 <div className="flex gap-1">
//                   <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
//                   <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
//                 </div>
//               </div>
//             </div>
//           )}
          
//           <div ref={messagesEndRef} />
//         </div>

//         {/* Input */}
//         <form onSubmit={handleSendMessage} className="p-4 border-t border-border">
//           <div className="flex gap-2">
//             <Input
//               value={inputValue}
//               onChange={(e) => setInputValue(e.target.value)}
//               placeholder={
//                 currentStep === "pincode"
//                   ? "Enter your 6-digit pincode..."
//                   : "Type your message..."
//               }
//               className="flex-1"
//             />
//             <Button type="submit" size="icon" className="flex-shrink-0">
//               <Send className="w-4 h-4" />
//             </Button>
//           </div>
//           {currentStep === "pincode" && (
//             <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
//               <MapPin className="w-3 h-3" />
//               Please enter a valid 6-digit pincode
//             </p>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// }

import { useState, useRef, useEffect } from "react";
import { X, Send, Leaf, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { sendMessageToBot } from "@/api/chatService";

type MessageRole = "bot" | "user";

interface Message {
  role: MessageRole;
  content: string;
}

type ConversationStep =
  | "greeting"
  | "intent"
  | "service-selection"
  | "pincode"
  | "availability-check"
  | "booking-confirmation"
  | "further-queries"
  | "end";

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChatBot({ isOpen, onClose }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem("servcare_session_id") || null
  );
  const [currentStep, setCurrentStep] =
    useState<ConversationStep>("greeting");
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial greeting (only once)
  useEffect(() => {
    const startChat = async () => {
      try {
        // const savedSession = localStorage.getItem("servcare_session_id");
        // if (savedSession) {
        //   setSessionId(savedSession);
        //   return; // skip greeting if session exists
        // }

        const response = await sendMessageToBot("[greeting]");
        if (response) {
          setMessages([{ role: "bot", content: response.reply }]);
          setSessionId(response.session_id);
          localStorage.setItem("servcare_session_id", response.session_id);
        }
      } catch (error) {
        console.error("Error starting chat:", error);
      }
    };
    startChat();
  }, []);

  // Handle sending user message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: Message = { role: "user", content: inputValue };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await sendMessageToBot(inputValue, sessionId);
      if (response) {
        setMessages((prev) => [
          ...prev,
          { role: "bot", content: response.reply },
        ]);
        if (response.session_id && !sessionId) {
          setSessionId(response.session_id);
          localStorage.setItem("servcare_session_id", response.session_id);
        }
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          content: "Sorry, I'm having trouble connecting to the server.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6 pointer-events-none">
      <div className="w-full max-w-md h-[600px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col pointer-events-auto animate-in slide-in-from-bottom-5 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">ServCare Assistant</h3>
              <p className="text-xs opacity-90">
                Reducing waste, one chat at a time 🌱
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-white/20 text-primary-foreground"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex gap-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              )}
            >
              {message.role === "bot" && (
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-4 h-4 text-primary" />
                </div>
              )}
              <div className="flex flex-col gap-2 max-w-[80%]">
                <div
                  className={cn(
                    "px-4 py-2 rounded-2xl text-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground ml-auto"
                      : "bg-muted text-foreground"
                  )}
                >
                  {message.content}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2 items-center">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Leaf className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-muted px-4 py-2 rounded-2xl">
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <div
                    className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-border">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                currentStep === "pincode"
                  ? "Enter your 6-digit pincode..."
                  : "Type your message..."
              }
              className="flex-1"
            />
            <Button type="submit" size="icon" className="flex-shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
          {currentStep === "pincode" && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Please enter a valid 6-digit pincode
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
