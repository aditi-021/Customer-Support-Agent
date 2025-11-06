import { useState } from "react";
import { Leaf, Recycle, Droplet } from "lucide-react";
import { ChatBot } from "@/components/ChatBot";
import { ChatBotButton } from "@/components/ChatBotButton";

const Index = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 opacity-20">
          <Leaf className="w-32 h-32 text-primary animate-pulse" />
        </div>
        <div className="absolute bottom-20 right-10 opacity-20">
          <Recycle className="w-32 h-32 text-accent animate-pulse" style={{ animationDelay: "1s" }} />
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-8 animate-in fade-in-0 slide-in-from-top-4 duration-700">
            <Droplet className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-primary">ServCare Assistant</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-in fade-in-0 slide-in-from-bottom-6 duration-700 delay-100">
            Plastic Pollutes.
            <br />
            We Reduce.
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto animate-in fade-in-0 slide-in-from-bottom-6 duration-700 delay-300">
            Call us — we help communities segregate waste at the source and make recycling easy for everyone. 🌱
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-in fade-in-0 slide-in-from-bottom-6 duration-700 delay-500">
            <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:scale-105">
              <Leaf className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Book a Service</h3>
              <p className="text-sm text-muted-foreground">Schedule pickup for your recyclables</p>
            </div>
            
            <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:scale-105">
              <Recycle className="w-8 h-8 text-accent mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Check Availability</h3>
              <p className="text-sm text-muted-foreground">See if we serve your area</p>
            </div>
          </div>
        </div>
      </section>

      {/* Chat Interface */}
      <ChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <ChatBotButton onClick={() => setIsChatOpen(true)} />
    </div>
  );
};

export default Index;
