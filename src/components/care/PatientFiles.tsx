import { useState } from "react";
import { Download, FileText, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { roleFromPath } from "@/lib/session";

const KINDS = ["Lab report", "X-ray", "Scan", "Consent form", "Other"];
const LIMIT = 5 * 1024 * 1024;
const ENDINGS: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function PatientFiles({ patientId, files, onChange }: { patientId?: string; files: any[]; onChange?: () => void }) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState(KINDS[0]);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<{ file: any; url: string } | null>(null);
  const fail = (err: any) => toast({ title: "That did not work", description: err.message, variant: "destructive" });

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !patientId) return;
    if (file.size > LIMIT) return fail({ message: "The file is too big. The limit is 5 MB." });
    setBusy(true);
    try {
      await api.uploadFile(patientId, file, title, kind);
      toast({ title: "File added" });
      setFile(null); setTitle(""); (e.target as HTMLFormElement).reset(); onChange?.();
    } catch (err) { fail(err); } finally { setBusy(false); }
  };
  const open = async (f: any) => { try { setShown({ file: f, url: URL.createObjectURL(await api.openFile(f.id)) }); } catch (err) { fail(err); } };
  const close = () => { if (shown) URL.revokeObjectURL(shown.url); setShown(null); };
  const remove = async (f: any) => {
    if (!confirm(`Delete "${f.title}"? This cannot be undone.`)) return;
    try { await api.deleteFile(f.id); onChange?.(); } catch (err) { fail(err); }
  };

  return (
    <>
      {patientId && (
        <form onSubmit={upload} className="p-4 grid sm:grid-cols-2 gap-3 border-b">
          <div className="space-y-1.5"><Label htmlFor="pf">File (PDF or photo, up to 5 MB)</Label>
            <Input id="pf" type="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className="rounded-xl" onChange={(e) => { const f = e.target.files?.[0] || null; setFile(f); if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, "").slice(0, 120)); }} /></div>
          <div className="space-y-1.5"><Label htmlFor="pt">Name</Label><Input id="pt" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl" /></div>
          <div className="space-y-1.5"><Label htmlFor="pk">Kind</Label><select id="pk" value={kind} onChange={(e) => setKind(e.target.value)} className="w-full h-10 rounded-xl border bg-background px-3 text-sm">{KINDS.map((k) => <option key={k}>{k}</option>)}</select></div>
          <Button type="submit" disabled={busy} className="rounded-xl self-end"><Upload className="w-4 h-4 mr-2" /> {busy ? "Adding..." : "Add file"}</Button>
          <p className="sm:col-span-2 text-sm text-muted-foreground">The patient can see these files in their portal.</p>
        </form>
      )}
      <div className="divide-y">
        {files?.map((f) => (
          <div key={f.id} className="p-4 flex items-center gap-3">
            {f.mime === "application/pdf" ? <FileText className="w-5 h-5 text-primary shrink-0" /> : <ImageIcon className="w-5 h-5 text-primary shrink-0" />}
            <div className="flex-1 min-w-0"><p className="font-medium break-words">{f.title}</p><p className="text-sm text-muted-foreground">{f.category} · {f.date}</p></div>
            <Button size="sm" variant="outline" className="rounded-lg" aria-label={`Open ${f.title}`} onClick={() => open(f)}>Open</Button>
            {roleFromPath() === "admin" && <Button size="sm" variant="ghost" className="text-destructive" aria-label={`Delete ${f.title}`} onClick={() => remove(f)}><Trash2 className="w-4 h-4" /></Button>}
          </div>
        ))}
        {!files?.length && <p className="p-8 text-center text-muted-foreground">No files yet</p>}
      </div>
      <Dialog open={!!shown} onOpenChange={close}>
        <DialogContent className="rounded-2xl max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{shown?.file.title}</DialogTitle></DialogHeader>
          {shown && (shown.file.mime === "application/pdf"
            ? <p className="text-sm text-muted-foreground">This is a PDF. Save it to open it.</p>
            : <img src={shown.url} alt={shown.file.title} className="w-full rounded-xl" />)}
          {shown && <a href={shown.url} download={`${shown.file.title.replace(/[\\/:*?"<>|]/g, " ")}.${ENDINGS[shown.file.mime]}`} className="inline-flex items-center justify-center h-11 rounded-xl bg-primary text-primary-foreground font-medium"><Download className="w-4 h-4 mr-2" /> Save file</a>}
        </DialogContent>
      </Dialog>
    </>
  );
}
