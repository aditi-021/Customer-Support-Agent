import { MessageCircle, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatBotButtonProps {
  onClick: () => void;
}

export function ChatBotButton({ onClick }: ChatBotButtonProps) {
  return (
    <Button
      onClick={onClick}
      size="icon"
      className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 bg-gradient-to-br from-primary to-accent z-40"
    >
      <div className="relative">
        <MessageCircle className="w-7 h-7 text-primary-foreground" />
        {/* <Leaf className="w-4 h-4 text-primary-foreground absolute -top-1 -right-1 animate-pulse" /> */}
      </div>
    </Button>
  );
}
