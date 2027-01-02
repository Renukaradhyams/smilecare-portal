import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Messages({ layout: Layout }: { layout: any }) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<any[] | null>(null);
  const load = useCallback(() => api.getMessages().then(setMessages).catch((err) => {
    setMessages([]);
    toast({ title: "Could not load messages", description: err.message, variant: "destructive" });
  }), [toast]);
  useEffect(() => { load(); }, [load]);

  return (
    <Layout title="Website messages" subtitle="Sent from the Contact page">
      <div className="bg-card border rounded-2xl divide-y">
        {messages?.map((m) => (
          <article key={m.id} className={`p-5 ${m.isHandled ? "bg-muted/50" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{m.name}{m.subject ? `: ${m.subject}` : ""}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(m.createdAt).toLocaleString("en-IN")}
                  {m.phone && <> · <a className="text-primary underline" href={`tel:${m.phone}`}>{m.phone}</a></>}
                  {m.email && <> · <a className="text-primary underline" href={`mailto:${m.email}`}>{m.email}</a></>}
                </p>
              </div>
              <Button size="sm" variant={m.isHandled ? "ghost" : "outline"} className="rounded-lg" onClick={() => api.markMessage(m.id, !m.isHandled).then(load)}>
                {m.isHandled ? "Mark as not done" : "Mark as done"}
              </Button>
            </div>
            <p className="mt-3 whitespace-pre-wrap break-words">{m.message}</p>
          </article>
        ))}
        {!messages?.length && <p className="p-10 text-center text-muted-foreground">{messages ? "No messages yet" : "Loading..."}</p>}
      </div>
    </Layout>
  );
}
