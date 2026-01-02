import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, Send, Loader2, FileText, BarChart3, List, HelpCircle, Search, History, Package, AlertTriangle } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "text" | "stats" | "list";
  data?: any;
  sources?: string[];
  timestamp: Date;
}

const suggestedQuestions = [
  { icon: FileText, text: "Quels documents sont manquants ?", category: "Documents" },
  { icon: History, text: "Quel est l'historique de cet importateur ?", category: "Historique" },
  { icon: BarChart3, text: "Combien de dossiers traités ce mois ?", category: "Statistiques" },
  { icon: AlertTriangle, text: "Quels produits ont été rejetés ?", category: "Non-conformités" },
];

export default function ChatbotSCI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Bonjour ! Je suis l'assistant SCI. Je peux vous aider à :\n\n• Vérifier les documents manquants d'une DUM\n• Consulter l'historique d'un importateur\n• Obtenir des statistiques de contrôle\n• Identifier les produits rejetés\n\nPosez-moi une question ou sélectionnez une suggestion ci-dessous.",
      type: "text",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [dumId, setDumId] = useState<string>("");
  const [importateurICE, setImportateurICE] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const askMutation = trpc.chatbot.ask.useMutation({
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: data.answer,
        type: data.type as "text" | "stats" | "list",
        data: data.data,
        sources: data.sources,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    },
    onError: (error) => {
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: `Désolé, une erreur s'est produite : ${error.message}`,
        type: "text",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (question?: string) => {
    const text = question || input.trim();
    if (!text) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    askMutation.mutate({
      question: text,
      dumId: dumId ? parseInt(dumId) : undefined,
      importateurICE: importateurICE || undefined,
    });
  };

  const renderMessageContent = (message: Message) => {
    if (message.type === "stats" && message.data) {
      return (
        <div className="space-y-3">
          <p className="text-sm">{message.content}</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(message.data).map(([key, value]) => (
              <div key={key} className="bg-muted/50 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">{key}</p>
                <p className="text-lg font-bold">{String(value)}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (message.type === "list" && message.data) {
      return (
        <div className="space-y-3">
          <p className="text-sm">{message.content}</p>
          <ul className="space-y-1">
            {(message.data as string[]).map((item, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    return <p className="text-sm whitespace-pre-wrap">{message.content}</p>;
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Bot className="h-8 w-8 text-primary" />
          Assistant SCI
        </h1>
        <p className="text-muted-foreground">
          Posez vos questions sur les DUM, importateurs, documents et statistiques
        </p>
      </div>

      {/* Contexte optionnel */}
      <Card className="mb-4">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Search className="h-4 w-4" />
            Contexte de recherche (optionnel)
          </CardTitle>
        </CardHeader>
        <CardContent className="py-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">ID de la DUM</label>
              <Input
                placeholder="Ex: 1, 2, 3..."
                value={dumId}
                onChange={(e) => setDumId(e.target.value)}
                className="h-9"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">ICE de l'importateur</label>
              <Input
                placeholder="Ex: 001234567890123"
                value={importateurICE}
                onChange={(e) => setImportateurICE(e.target.value)}
                className="h-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Zone de chat */}
      <Card className="mb-4">
        <ScrollArea className="h-[400px] p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" && (
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {renderMessageContent(message)}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border/50">
                      <p className="text-xs text-muted-foreground">
                        Sources: {message.sources.join(", ")}
                      </p>
                    </div>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))}
            {askMutation.isPending && (
              <div className="flex gap-3 justify-start">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="border-t p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              placeholder="Posez votre question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={askMutation.isPending}
              className="flex-1"
            />
            <Button type="submit" disabled={askMutation.isPending || !input.trim()}>
              {askMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </Card>

      {/* Suggestions */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            Questions suggérées
          </CardTitle>
        </CardHeader>
        <CardContent className="py-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {suggestedQuestions.map((q, index) => (
              <Button
                key={index}
                variant="outline"
                className="justify-start h-auto py-3 px-4"
                onClick={() => handleSend(q.text)}
                disabled={askMutation.isPending}
              >
                <q.icon className="h-4 w-4 mr-3 text-muted-foreground" />
                <div className="text-left">
                  <p className="text-sm">{q.text}</p>
                  <p className="text-xs text-muted-foreground">{q.category}</p>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
