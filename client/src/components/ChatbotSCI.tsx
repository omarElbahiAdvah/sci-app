import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Loader2,
  FileText,
  History,
  BarChart3,
  Search,
  Sparkles,
  X,
  Maximize2,
  Minimize2,
  HelpCircle
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  sources?: string[];
  type?: "text" | "stats" | "list";
  data?: any;
}

interface ChatbotSCIProps {
  dumId?: number;
  importateurICE?: string;
  context?: string;
}

const suggestedQuestions = [
  { icon: <FileText className="h-4 w-4" />, text: "Quels documents sont manquants pour cette DUM ?" },
  { icon: <History className="h-4 w-4" />, text: "Quel est l'historique de cet importateur ?" },
  { icon: <BarChart3 className="h-4 w-4" />, text: "Combien de dossiers traités ce mois-ci ?" },
  { icon: <Search className="h-4 w-4" />, text: "Quels produits ont été rejetés récemment ?" },
];

export function ChatbotSCI({ dumId, importateurICE, context }: ChatbotSCIProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Bonjour ! Je suis l'assistant SCI. Je peux vous aider à interroger les documents, l'historique des importateurs, et les statistiques de contrôle. Comment puis-je vous aider ?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatMutation = trpc.chatbot.ask.useMutation({
    onSuccess: (response) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: response.answer,
        timestamp: new Date(),
        sources: response.sources,
        type: response.type || "text",
        data: response.data,
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error) => {
      toast.error("Erreur", { description: error.message });
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: "Désolé, je n'ai pas pu traiter votre demande. Veuillez réessayer.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    },
    onSettled: () => {
      setIsLoading(false);
    }
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    chatMutation.mutate({
      question: input.trim(),
      dumId,
      importateurICE,
      context,
    });
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  const renderMessageContent = (message: Message) => {
    if (message.type === "stats" && message.data) {
      return (
        <div className="space-y-3">
          <p>{message.content}</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(message.data).map(([key, value]) => (
              <div key={key} className="p-2 bg-muted rounded text-center">
                <div className="text-lg font-bold">{String(value)}</div>
                <div className="text-xs text-muted-foreground">{key}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (message.type === "list" && message.data) {
      return (
        <div className="space-y-2">
          <p>{message.content}</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            {(message.data as string[]).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      );
    }

    return <p className="whitespace-pre-wrap">{message.content}</p>;
  };

  return (
    <Card className={`flex flex-col ${isExpanded ? 'fixed inset-4 z-50' : 'h-[500px]'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                Assistant SCI
                <Badge variant="secondary" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  KMS/RAG
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Interrogez les documents et l'historique
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <Separator />
      
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        {/* Messages */}
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === "user" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted"
                }`}>
                  {message.role === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div className={`flex-1 max-w-[80%] ${message.role === "user" ? "text-right" : ""}`}>
                  <div className={`inline-block p-3 rounded-lg ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}>
                    {renderMessageContent(message)}
                  </div>
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {message.sources.map((source, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          <FileText className="h-3 w-3 mr-1" />
                          {source}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-1">
                    {message.timestamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Questions suggérées */}
        {messages.length <= 2 && (
          <div className="px-4 pb-2">
            <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <HelpCircle className="h-3 w-3" />
              Questions suggérées
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((q, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  className="text-xs h-auto py-1.5"
                  onClick={() => handleSuggestedQuestion(q.text)}
                >
                  {q.icon}
                  <span className="ml-1 line-clamp-1">{q.text}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Input */}
        <div className="p-4">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              disabled={isLoading}
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-2 text-center">
            L'assistant peut interroger les documents joints, l'historique et les statistiques
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ChatbotSCI;
