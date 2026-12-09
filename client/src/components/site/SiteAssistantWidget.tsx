import { useState } from "react";
import { Bot, ChevronDown, Send, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

type Message = { role: "assistant" | "user"; text: string };

const initialMessage: Message = {
  role: "assistant",
  text: "Bonjour, je suis le conseiller automajorelle. Je peux vous renseigner sur le stock, le financement, la reprise, les services et la visite du showroom à Marrakech.",
};

export default function SiteAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const reply = trpc.automajorel.assistant.reply.useMutation({
    onSuccess: (data) => setMessages(current => [...current, { role: "assistant", text: data.answer }]),
    onError: () => setMessages(current => [...current, { role: "assistant", text: "Je n’ai pas pu charger cette information. Vous pouvez appeler le showroom ou écrire à l’équipe sur WhatsApp." }]),
  });

  const send = (value = input) => {
    const question = value.trim();
    if (!question || reply.isPending) return;
    setInput("");
    setMessages(current => [...current, { role: "user", text: question }]);
    reply.mutate({ message: question });
  };

  return <div className="site-assistant">
    {open && <section className="site-assistant-panel" aria-label="Conseiller automajorelle">
      <header className="site-assistant-header"><div><span className="assistant-kicker">CONSEILLER AUTOMOBILE</span><strong>automajorelle</strong><small>Informations du site · Marrakech</small></div><button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Fermer"><X size={17} /></button></header>
      <div className="site-assistant-messages">{messages.map((message, index) => <div className={`site-assistant-message ${message.role}`} key={`${message.role}-${index}`}><span>{message.text}</span></div>)}{reply.isPending && <div className="site-assistant-message assistant"><span className="assistant-typing">Je vérifie les informations…</span></div>}</div>
      <div className="assistant-quick-actions"><button type="button" onClick={() => send("Quels véhicules sont disponibles ?")}>Stock disponible</button><button type="button" onClick={() => send("Comment fonctionne le financement ?")}>Financement</button><button type="button" onClick={() => send("Où se trouve le showroom ?")}>Visiter le showroom</button></div>
      <form className="site-assistant-form" onSubmit={event => { event.preventDefault(); send(); }}><input value={input} onChange={event => setInput(event.target.value)} placeholder="Posez votre question…" aria-label="Votre question" maxLength={500} /><button type="submit" disabled={!input.trim() || reply.isPending} aria-label="Envoyer"><Send size={16} /></button></form>
    </section>}
    <button type="button" className={`site-assistant-trigger ${open ? "is-open" : ""}`} onClick={() => setOpen(value => !value)} aria-expanded={open}><span className="assistant-trigger-icon">{open ? <ChevronDown size={19} /> : <Bot size={19} />}</span><span>{open ? "Fermer" : "Besoin d’aide ?"}</span></button>
  </div>;
}
