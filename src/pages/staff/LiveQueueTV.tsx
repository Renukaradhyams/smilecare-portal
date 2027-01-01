import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Maximize2, Volume2, VolumeX } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { clinic } from "@/lib/clinic";
import { doctorTitle } from "@/lib/dates";
import { getToken, getTvToken, saveTvToken } from "@/lib/session";

interface Person { id: string; token: number; name: string; doctorName: string; status: string; calledAt: string | null; waitMinutes: number | null }

const chime = (ctx: AudioContext) => {
  [880, 660].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = ctx.currentTime + i * 0.35;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.35, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.6);
  });
};

export default function LiveQueueTV() {
  const [serving, setServing] = useState<Person[]>([]);
  const [waiting, setWaiting] = useState<Person[]>([]);
  const [upcoming, setUpcoming] = useState(0);
  const [now, setNow] = useState(new Date());
  const [state, setState] = useState<"loading" | "ok" | "offline" | "login">("loading");
  const [sound, setSound] = useState(false);
  const [flash, setFlash] = useState<Person | null>(null);
  const seen = useRef<Map<string, string> | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const announce = useCallback((p: Person) => {
    setFlash(p);
    setTimeout(() => setFlash((f) => (f?.id === p.id ? null : f)), 12000);
    if (!audio.current) return;
    chime(audio.current);
    if ("speechSynthesis" in window) {
      const text = new SpeechSynthesisUtterance(`Token number ${p.token}. Please go to ${doctorTitle(p.doctorName).replace(/^Dr\.?/i, "Doctor")}.`);
      text.lang = "en-IN";
      text.rate = 0.85;
      setTimeout(() => window.speechSynthesis.speak(text), 1100);
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      // The TV needs a reception login once; after that it keeps its own view-only pass.
      if (!getTvToken()) {
        if (!getToken("staff") && !getToken("admin")) return setState("login");
        saveTvToken(await api.createTvToken());
      }
      const data = await api.getTvQueue();
      const people: Person[] = [...data.serving, ...data.waiting];
      const called = new Map(people.filter((p) => p.calledAt).map((p) => [p.id, p.calledAt as string]));
      // Nothing is announced on the first load, only calls made after that.
      if (seen.current) {
        people.filter((p) => p.calledAt && seen.current!.get(p.id) !== p.calledAt).forEach(announce);
      }
      seen.current = called;
      setServing(data.serving);
      setWaiting(data.waiting);
      setUpcoming(data.upcoming);
      setState("ok");
    } catch (err) {
      setState(err instanceof ApiError && err.status === 401 ? "login" : "offline");
    }
  }, [announce]);

  useEffect(() => {
    refresh();
    const poll = setInterval(refresh, 5000);
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(poll); clearInterval(clock); };
  }, [refresh]);

  const toggleSound = () => {
    if (sound) { audio.current?.close(); audio.current = null; window.speechSynthesis?.cancel(); return setSound(false); }
    audio.current = new AudioContext();
    chime(audio.current);
    setSound(true);
  };

  if (state === "login") {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-5 text-center p-8">
        <h1 className="text-3xl font-bold">Set up this TV</h1>
        <p className="text-lg text-slate-300 max-w-md">Log in once as reception on this screen, then open the TV display from the queue page. The TV stays connected after that.</p>
        <Link to="/staff/login" className="bg-teal-500 text-slate-950 font-semibold rounded-xl px-6 py-3">Log in as reception</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 lg:p-10 flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold">{clinic.clinicName}</h1>
          <p className="text-lg text-slate-300">Please wait for your token number</p>
        </div>
        <div className="text-right">
          <p className="text-4xl lg:text-5xl font-bold tabular-nums">{now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
          <p className="text-lg text-slate-300">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
      </header>

      {flash && (
        <div role="status" className="bg-amber-400 text-slate-950 rounded-3xl p-6 lg:p-8 mb-8 flex flex-wrap items-center gap-x-10 gap-y-2 animate-pulse">
          <p className="text-6xl lg:text-8xl font-bold">Token {flash.token}</p>
          <p className="text-3xl lg:text-4xl font-bold">{flash.name}<br /><span className="font-semibold">Please go to {doctorTitle(flash.doctorName)}</span></p>
        </div>
      )}

      <main className="grid lg:grid-cols-2 gap-8 flex-1">
        <section>
          <h2 className="text-2xl font-semibold text-emerald-300 mb-4">Now with the doctor</h2>
          <div className="space-y-4">
            {serving.map((p) => (
              <div key={p.id} className="bg-emerald-500/15 border border-emerald-400/40 rounded-3xl p-6 flex items-center gap-6">
                <p className="text-6xl lg:text-7xl font-bold tabular-nums min-w-[6rem] text-center">{p.token}</p>
                <div><p className="text-3xl font-bold">{p.name}</p><p className="text-2xl text-slate-200">{doctorTitle(p.doctorName)}</p></div>
              </div>
            ))}
            {!serving.length && <p className="text-2xl text-slate-300 bg-white/5 rounded-3xl p-8">{state === "loading" ? "Loading..." : "No one is with the doctor right now"}</p>}
          </div>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-sky-300 mb-4">Coming up next</h2>
          <div className="space-y-3">
            {waiting.slice(0, 6).map((p) => (
              <div key={p.id} className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-6">
                <p className="text-4xl font-bold tabular-nums min-w-[4rem] text-center">{p.token}</p>
                <div className="flex-1"><p className="text-2xl font-semibold">{p.name}</p><p className="text-xl text-slate-300">{doctorTitle(p.doctorName)}</p></div>
                <p className="text-xl text-slate-200">{p.waitMinutes ? `~${p.waitMinutes} min` : "Next"}</p>
              </div>
            ))}
            {!waiting.length && state === "ok" && <p className="text-2xl text-slate-300 bg-white/5 rounded-3xl p-8">No one is waiting</p>}
          </div>
        </section>
      </main>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 text-lg text-slate-300">
        <p>{state === "offline" ? <span className="text-amber-300">Connection lost. Trying again...</span> : `Waiting: ${waiting.length} · Still to arrive: ${upcoming}`}</p>
        <div className="flex gap-3">
          <button onClick={toggleSound} className={`rounded-xl px-4 py-2 flex items-center gap-2 border ${sound ? "border-white/20" : "border-amber-300 text-amber-300"}`}>
            {sound ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />} {sound ? "Sound on" : "Tap to turn on voice"}
          </button>
          <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())} className="rounded-xl px-4 py-2 flex items-center gap-2 border border-white/20">
            <Maximize2 className="w-5 h-5" /> Full screen
          </button>
        </div>
      </footer>
    </div>
  );
}
