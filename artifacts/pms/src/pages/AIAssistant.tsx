import { useState, useRef, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useListPatients, useListDoctors } from "@workspace/api-client-react";
import {
  Brain, Send, Sparkles, FileText, Calendar, Bot,
  Loader2, Copy, CheckCheck, Mic, RefreshCw, User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function streamSSE(
  url: string,
  body: object,
  onChunk: (text: string) => void,
  onDone: () => void
) {
  const token = localStorage.getItem("accessToken");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) throw new Error("Request failed");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const parsed = JSON.parse(line.slice(6));
        if (parsed.done) { onDone(); return; }
        if (parsed.content) onChunk(parsed.content);
      } catch { /* skip */ }
    }
  }
  onDone();
}

function MarkdownText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|#{1,3} .+)/g);
  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap space-y-1">
      {parts.map((part, i) => {
        if (part.startsWith("### ")) return <h3 key={i} className="font-bold text-base mt-3 mb-1">{part.slice(4)}</h3>;
        if (part.startsWith("## ")) return <h2 key={i} className="font-bold text-lg mt-4 mb-1">{part.slice(3)}</h2>;
        if (part.startsWith("# ")) return <h1 key={i} className="font-bold text-xl mt-4 mb-2">{part.slice(2)}</h1>;
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost" size="sm"
      className="h-7 px-2 text-xs text-muted-foreground"
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
    >
      {copied ? <CheckCheck className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
    </Button>
  );
}

interface ChatMessage { role: "user" | "assistant"; content: string; }

function ChatTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || streaming) return;
    const userMsg: ChatMessage = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setStreaming(true);
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);
    try {
      await streamSSE(
        `${API_BASE}/api/ai/chat`,
        { messages: newMessages, context: "General medical assistant chat" },
        (chunk) => setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: (updated[updated.length - 1].content ?? "") + chunk };
          return updated;
        }),
        () => setStreaming(false)
      );
    } catch {
      toast.error("AI request failed. Please try again.");
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-[560px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">MediCare AI Assistant</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">Ask me anything about clinical guidelines, drug interactions, diagnosis criteria, or treatment protocols.</p>
            </div>
            <div className="grid grid-cols-1 gap-2 w-full max-w-sm mt-2">
              {[
                "What are the diagnostic criteria for Type 2 Diabetes?",
                "Common drug interactions with warfarin",
                "Hypertension treatment guidelines 2024",
              ].map(q => (
                <button key={q} onClick={() => setInput(q)}
                  className="text-left text-xs px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Brain className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={cn(
              "max-w-[80%] rounded-2xl px-4 py-3",
              msg.role === "user"
                ? "bg-blue-600 text-white"
                : "bg-slate-50 border border-slate-100 text-slate-800"
            )}>
              {msg.role === "assistant" ? (
                <MarkdownText text={msg.content || (streaming && i === messages.length - 1 ? "▋" : "")} />
              ) : (
                <p className="text-sm">{msg.content}</p>
              )}
              {msg.role === "assistant" && msg.content && (
                <div className="flex justify-end mt-1"><CopyButton text={msg.content} /></div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-600" />
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-100 p-3">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask about clinical guidelines, drug interactions, treatment protocols…"
            className="min-h-[44px] max-h-[120px] resize-none text-sm"
            rows={1}
          />
          <Button onClick={send} disabled={!input.trim() || streaming} size="sm" className="h-11 px-4 bg-blue-600 hover:bg-blue-700">
            {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 text-center">AI responses are for clinical support only — always apply your own professional judgment.</p>
      </div>
    </div>
  );
}

function DiagnoseTab() {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [history, setHistory] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!symptoms.trim()) return;
    setResult("");
    setLoading(true);
    try {
      await streamSSE(
        `${API_BASE}/api/ai/diagnose`,
        { symptoms, patientAge: age, patientGender: gender, medicalHistory: history },
        (chunk) => setResult(prev => prev + chunk),
        () => setLoading(false)
      );
    } catch {
      toast.error("Diagnosis analysis failed.");
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[560px]">
      <div className="space-y-3 overflow-y-auto">
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Patient Symptoms *</label>
          <Textarea
            value={symptoms}
            onChange={e => setSymptoms(e.target.value)}
            placeholder="e.g., Chest pain radiating to left arm, shortness of breath, diaphoresis for 2 hours…"
            className="min-h-[100px] text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-700 mb-1.5 block">Age</label>
            <Input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g., 58" className="text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 mb-1.5 block">Gender</label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger className="text-sm"><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Relevant Medical History</label>
          <Textarea
            value={history}
            onChange={e => setHistory(e.target.value)}
            placeholder="e.g., Hypertension, Type 2 Diabetes, family history of CAD…"
            className="min-h-[80px] text-sm"
          />
        </div>
        <Button onClick={analyze} disabled={!symptoms.trim() || loading} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
          Analyze Symptoms
        </Button>
        <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl">
          <p className="text-xs text-amber-700 font-medium">⚕️ Clinical Decision Support</p>
          <p className="text-xs text-amber-600 mt-0.5">This tool aids clinical reasoning. Final diagnosis must be made by a qualified clinician.</p>
        </div>
      </div>

      <div className="border border-slate-100 rounded-xl bg-slate-50 overflow-y-auto">
        {result ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-slate-800">AI Clinical Assessment</span>
              </div>
              <CopyButton text={result} />
            </div>
            <MarkdownText text={result} />
            {loading && <span className="animate-pulse text-blue-500">▋</span>}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Brain className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm font-medium text-slate-700">AI Diagnosis Assistant</p>
            <p className="text-xs text-muted-foreground max-w-xs">Enter patient symptoms and press "Analyze Symptoms" to get differential diagnoses, recommended tests, and management steps.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function NotesTab() {
  const [rawNotes, setRawNotes] = useState("");
  const [patientName, setPatientName] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [visitType, setVisitType] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!rawNotes.trim()) return;
    setResult("");
    setLoading(true);
    try {
      await streamSSE(
        `${API_BASE}/api/ai/generate-notes`,
        { doctorNotes: rawNotes, patientName, diagnosis, visitType },
        (chunk) => setResult(prev => prev + chunk),
        () => setLoading(false)
      );
    } catch {
      toast.error("Notes generation failed.");
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[560px]">
      <div className="space-y-3 overflow-y-auto">
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Raw Doctor Notes *</label>
          <Textarea
            value={rawNotes}
            onChange={e => setRawNotes(e.target.value)}
            placeholder="Type or paste your raw notes here…&#10;e.g., 58yo male, c/o chest pain x2hrs, BP 150/90, HR 98, ECG changes, gave aspirin, starting heparin…"
            className="min-h-[120px] text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-700 mb-1.5 block">Patient Name</label>
            <Input value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="Optional" className="text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 mb-1.5 block">Visit Type</label>
            <Select value={visitType} onValueChange={setVisitType}>
              <SelectTrigger className="text-sm"><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="initial">Initial Visit</SelectItem>
                <SelectItem value="follow-up">Follow-Up</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
                <SelectItem value="procedure">Procedure</SelectItem>
                <SelectItem value="consultation">Consultation</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Primary Diagnosis</label>
          <Input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g., NSTEMI" className="text-sm" />
        </div>
        <Button onClick={generate} disabled={!rawNotes.trim() || loading} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          Generate SOAP Notes
        </Button>
        <Button variant="outline" onClick={() => { setRawNotes(""); setResult(""); setPatientName(""); setDiagnosis(""); setVisitType(""); }} className="w-full text-sm gap-2">
          <RefreshCw className="w-3.5 h-3.5" /> Clear All
        </Button>
      </div>

      <div className="border border-slate-100 rounded-xl bg-slate-50 overflow-y-auto">
        {result ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-slate-800">Structured SOAP Notes</span>
              </div>
              <CopyButton text={result} />
            </div>
            <MarkdownText text={result} />
            {loading && <span className="animate-pulse text-blue-500">▋</span>}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <FileText className="w-6 h-6 text-emerald-500" />
            </div>
            <p className="text-sm font-medium text-slate-700">Auto Notes Generator</p>
            <p className="text-xs text-muted-foreground max-w-xs">Enter your raw clinical notes and let AI convert them into properly structured SOAP format with a discharge summary.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ScheduleTab() {
  const { data: patients } = useListPatients({ limit: 100 });
  const { data: doctors } = useListDoctors({ limit: 100 });
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [reason, setReason] = useState("");
  const [preferredDate, setPreferredDate] = useState(new Date().toISOString().split("T")[0]);
  const [result, setResult] = useState<{ slots: any[]; notes: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const suggest = async () => {
    if (!patientId || !doctorId) return;
    setResult(null);
    setLoading(true);
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch(`${API_BASE}/api/ai/smart-schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ patientId, doctorId, reason, preferredDate }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      toast.error("Smart scheduling failed.");
    } finally {
      setLoading(false);
    }
  };

  const PRIORITY_COLORS: Record<string, string> = {
    high: "bg-red-50 text-red-700 border-red-200",
    medium: "bg-amber-50 text-amber-700 border-amber-200",
    low: "bg-green-50 text-green-700 border-green-200",
  };

  return (
    <div className="space-y-4 h-[560px] overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Patient *</label>
          <Select value={patientId} onValueChange={setPatientId}>
            <SelectTrigger className="text-sm"><SelectValue placeholder="Select patient…" /></SelectTrigger>
            <SelectContent>
              {patients?.data?.map(p => (
                <SelectItem key={p.id} value={String(p.id)}>{p.firstName} {p.lastName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Doctor *</label>
          <Select value={doctorId} onValueChange={setDoctorId}>
            <SelectTrigger className="text-sm"><SelectValue placeholder="Select doctor…" /></SelectTrigger>
            <SelectContent>
              {doctors?.data?.map(d => (
                <SelectItem key={d.id} value={String(d.id)}>Dr. {d.firstName} {d.lastName} — {d.specialization}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Reason for Visit</label>
          <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g., Follow-up for hypertension" className="text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 mb-1.5 block">Preferred Date</label>
          <Input type="date" value={preferredDate} onChange={e => setPreferredDate(e.target.value)} className="text-sm" />
        </div>
      </div>

      <Button onClick={suggest} disabled={!patientId || !doctorId || loading} className="w-full bg-blue-600 hover:bg-blue-700 gap-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
        {loading ? "Analyzing schedules…" : "Suggest Optimal Slots"}
      </Button>

      {result && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold">AI Recommended Slots</span>
          </div>
          {result.slots.map((slot: any, i: number) => (
            <div key={i} className="border border-slate-100 bg-white rounded-xl p-4 flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-bold text-sm flex items-center justify-center flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {new Date(slot.datetime).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border", PRIORITY_COLORS[slot.priority] ?? PRIORITY_COLORS.low)}>
                    {slot.priority}
                  </span>
                  <span className="text-xs text-muted-foreground">{slot.duration}</span>
                </div>
                <p className="text-xs text-slate-500">{slot.reason}</p>
              </div>
            </div>
          ))}
          {result.notes && (
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
              <p className="text-xs text-blue-800 font-medium mb-1">Scheduling Notes</p>
              <p className="text-xs text-blue-700">{result.notes}</p>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="border border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-violet-500" />
          </div>
          <p className="text-sm font-medium text-slate-700">Smart Scheduling AI</p>
          <p className="text-xs text-muted-foreground max-w-sm">Select a patient and doctor to get AI-powered optimal appointment slot recommendations based on doctor availability and patient needs.</p>
        </div>
      )}
    </div>
  );
}

export default function AIAssistantPage() {
  return (
    <Layout>
      <div className="space-y-6 max-w-6xl">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-200">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              MediCare AI
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs font-medium">Beta</Badge>
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Intelligent clinical decision support — diagnosis assistance, auto-documentation, and smart scheduling</p>
          </div>
        </div>

        <Card className="border-slate-100 shadow-sm">
          <CardContent className="p-0">
            <Tabs defaultValue="chat" className="w-full">
              <div className="border-b border-slate-100 px-4">
                <TabsList className="h-12 bg-transparent gap-1 rounded-none border-0 p-0">
                  {[
                    { value: "chat", label: "AI Chat", icon: Bot },
                    { value: "diagnose", label: "Symptom Analysis", icon: Brain },
                    { value: "notes", label: "SOAP Notes", icon: FileText },
                    { value: "schedule", label: "Smart Scheduling", icon: Calendar },
                  ].map(({ value, label, icon: Icon }) => (
                    <TabsTrigger
                      key={value}
                      value={value}
                      className="flex items-center gap-2 text-sm h-12 px-4 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=active]:bg-transparent text-muted-foreground"
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="p-4">
                <TabsContent value="chat" className="mt-0"><ChatTab /></TabsContent>
                <TabsContent value="diagnose" className="mt-0"><DiagnoseTab /></TabsContent>
                <TabsContent value="notes" className="mt-0"><NotesTab /></TabsContent>
                <TabsContent value="schedule" className="mt-0"><ScheduleTab /></TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
