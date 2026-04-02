import { useState, useRef, useEffect, useCallback } from "react";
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
  Loader2, Copy, CheckCheck, RefreshCw, User, Square,
  Stethoscope, Pill, FlaskConical, Heart, BookOpen,
  MessageSquare, Zap, Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function streamSSE(
  url: string,
  body: object,
  onChunk: (text: string) => void,
  onDone: () => void,
  signal?: AbortSignal
) {
  const token = localStorage.getItem("accessToken");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Request failed: ${res.status}`);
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

let _mkKey = 0;
function renderMarkdown(text: string): React.ReactNode {
  if (!text) return null;
  _mkKey = 0;

  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  function inlineFormat(str: string, _prefix: string | number): React.ReactNode {
    const parts: React.ReactNode[] = [];
    const regex = /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__|_[^_]+_)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(str)) !== null) {
      if (m.index > last) parts.push(<span key={_mkKey++}>{str.slice(last, m.index)}</span>);
      const raw = m[0];
      if (raw.startsWith("```") || (raw.startsWith("`") && raw.endsWith("`"))) {
        parts.push(<code key={_mkKey++} className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[0.85em] font-mono">{raw.slice(1, -1)}</code>);
      } else if (raw.startsWith("***") || raw.startsWith("___")) {
        parts.push(<strong key={_mkKey++}><em>{raw.slice(3, -3)}</em></strong>);
      } else if (raw.startsWith("**") || raw.startsWith("__")) {
        parts.push(<strong key={_mkKey++} className="font-semibold">{raw.slice(2, -2)}</strong>);
      } else if (raw.startsWith("*") || raw.startsWith("_")) {
        parts.push(<em key={_mkKey++}>{raw.slice(1, -1)}</em>);
      }
      last = m.index + raw.length;
    }
    if (last < str.length) parts.push(<span key={_mkKey++}>{str.slice(last)}</span>);
    return parts.length === 1 ? parts[0] : <>{parts}</>;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre key={_mkKey++} className="bg-slate-900 text-slate-100 rounded-xl p-4 my-3 overflow-x-auto text-[0.85em] font-mono leading-relaxed">
          {lang && <div className="text-slate-400 text-[0.75em] mb-2 uppercase tracking-wider">{lang}</div>}
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      i++;
      continue;
    }

    if (/^#{1,4} /.test(line)) {
      const level = line.match(/^(#{1,4}) /)?.[1].length ?? 1;
      const content = line.replace(/^#{1,4} /, "");
      const cls = [
        "text-xl font-bold mt-5 mb-2 text-slate-900",
        "text-lg font-bold mt-4 mb-1.5 text-slate-800",
        "text-base font-semibold mt-3 mb-1 text-slate-800",
        "text-sm font-semibold mt-2 mb-1 text-slate-700",
      ][level - 1];
      elements.push(<div key={_mkKey++} className={cls}>{inlineFormat(content, "")}</div>);
      i++; continue;
    }

    if (line.startsWith("> ")) {
      elements.push(
        <blockquote key={_mkKey++} className="border-l-4 border-blue-300 pl-4 py-1 my-2 bg-blue-50/50 rounded-r-lg text-slate-700 italic text-sm">
          {inlineFormat(line.slice(2), "")}
        </blockquote>
      );
      i++; continue;
    }

    if (/^[-*] /.test(line) || /^\d+\. /.test(line)) {
      const isOrdered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (/^[-*] /.test(lines[i]) || /^\d+\. /.test(lines[i]))) {
        items.push(lines[i].replace(/^[-*] /, "").replace(/^\d+\. /, ""));
        i++;
      }
      if (isOrdered) {
        elements.push(
          <ol key={_mkKey++} className="list-decimal list-outside pl-5 my-2 space-y-1">
            {items.map((it) => (
              <li key={_mkKey++} className="text-sm leading-relaxed text-slate-700">
                {inlineFormat(it, "")}
              </li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={_mkKey++} className="list-none pl-0 my-2 space-y-1">
            {items.map((it) => (
              <li key={_mkKey++} className="flex items-start gap-2 text-sm leading-relaxed text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0 mt-2" />
                <span>{inlineFormat(it, "")}</span>
              </li>
            ))}
          </ul>
        );
      }
      continue;
    }

    if (line.match(/^---+$/) || line.match(/^\*\*\*+$/)) {
      elements.push(<hr key={_mkKey++} className="border-slate-200 my-4" />);
      i++; continue;
    }

    if (line.trim() === "") {
      if (elements.length > 0) elements.push(<div key={_mkKey++} className="h-2" />);
      i++; continue;
    }

    elements.push(
      <p key={_mkKey++} className="text-sm leading-relaxed text-slate-700 my-0.5">
        {inlineFormat(line, "")}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5">{elements}</div>;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost" size="sm"
      className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
    >
      {copied ? <><CheckCheck className="w-3 h-3 text-green-500 mr-1" />Copied</> : <><Copy className="w-3 h-3 mr-1" />Copy</>}
    </Button>
  );
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTED_QUESTIONS = [
  { icon: Heart, label: "Cardiology", q: "What are the 2024 ACC/AHA guidelines for hypertension management?" },
  { icon: Pill, label: "Pharmacology", q: "What are the major drug interactions with warfarin I should know about?" },
  { icon: Stethoscope, label: "Diagnosis", q: "Walk me through the workup for a patient with unexplained weight loss" },
  { icon: FlaskConical, label: "Lab Interpretation", q: "How do I interpret an elevated troponin in the context of CKD?" },
  { icon: BookOpen, label: "Guidelines", q: "Summarize the CURB-65 score and when to use it for pneumonia" },
  { icon: Zap, label: "Emergency", q: "What is the step-by-step management of anaphylaxis?" },
];

function ChatTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, []);

  const send = useCallback(async (overrideInput?: string) => {
    const text = (overrideInput ?? input).trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = { role: "user", content: text, timestamp: new Date() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "44px";
    setStreaming(true);

    const assistantMsg: ChatMessage = { role: "assistant", content: "", timestamp: new Date() };
    setMessages(prev => [...prev, assistantMsg]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamSSE(
        `${API_BASE}/api/ai/chat`,
        {
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          context: "MediCare PMS — General medical assistant",
        },
        (chunk) => setMessages(prev => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last?.role === "assistant") {
            updated[updated.length - 1] = { ...last, content: last.content + chunk };
          }
          return updated;
        }),
        () => setStreaming(false),
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== "AbortError") {
        toast.error("AI request failed. Please try again.");
      }
      setStreaming(false);
    }
  }, [input, messages, streaming]);

  const clearChat = () => {
    stop();
    setMessages([]);
    setInput("");
  };

  return (
    <div className="flex flex-col h-[600px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-5 pb-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-200">
                <Bot className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-base">MediCare AI Assistant</p>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
                  Powered by GPT-5. Ask anything — clinical guidelines, drug info, diagnosis support, or any general question.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
              {SUGGESTED_QUESTIONS.map(({ icon: Icon, label, q }) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="group text-left px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-200 transition-all duration-150 text-xs text-slate-600 hover:text-blue-700"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Icon className="w-3 h-3 text-slate-400 group-hover:text-blue-500" />
                    <span className="font-semibold text-slate-500 group-hover:text-blue-600">{label}</span>
                  </div>
                  <span className="line-clamp-2">{q}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                  <Brain className="w-3.5 h-3.5 text-white" />
                </div>
              )}
              <div className={cn(
                "rounded-2xl",
                msg.role === "user"
                  ? "bg-blue-600 text-white px-4 py-2.5 max-w-[75%]"
                  : "bg-white border border-slate-100 shadow-sm px-4 py-3 max-w-[88%] min-w-0 w-full"
              )}>
                {msg.role === "assistant" ? (
                  <div className="min-w-0">
                    {msg.content
                      ? renderMarkdown(msg.content)
                      : streaming && i === messages.length - 1
                        ? <span className="inline-flex items-center gap-1 text-sm text-slate-400">
                            <span className="w-1.5 h-4 bg-blue-400 rounded-sm animate-pulse" />
                            Thinking…
                          </span>
                        : null
                    }
                    {streaming && i === messages.length - 1 && msg.content && (
                      <span className="inline-block w-1.5 h-4 bg-blue-500 rounded-sm animate-pulse ml-0.5 align-middle" />
                    )}
                    {msg.content && !streaming && (
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400">
                          <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                          {msg.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        <CopyButton text={msg.content} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    <p className="text-[10px] text-blue-200 mt-1 text-right">
                      {msg.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5 text-slate-600" />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-slate-100 bg-white px-4 py-3 space-y-2">
        {messages.length > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-muted-foreground">{messages.filter(m => m.role === "user").length} messages</span>
            <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground" onClick={clearChat}>
              <RefreshCw className="w-3 h-3 mr-1" />Clear chat
            </Button>
          </div>
        )}
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => { setInput(e.target.value); autoResize(); }}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask anything — clinical guidelines, drug interactions, diagnosis support, general questions… (Shift+Enter for new line)"
            className="flex-1 min-h-[44px] max-h-[160px] resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400"
            rows={1}
            style={{ height: "44px" }}
          />
          {streaming ? (
            <Button onClick={stop} size="sm" variant="outline" className="h-11 px-3 flex-shrink-0 border-red-200 text-red-600 hover:bg-red-50">
              <Square className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={() => send()}
              disabled={!input.trim()}
              size="sm"
              className="h-11 px-4 flex-shrink-0 bg-blue-600 hover:bg-blue-700 shadow-sm"
            >
              <Send className="w-4 h-4" />
            </Button>
          )}
        </div>
        <p className="text-[10px] text-slate-400 text-center">
          MediCare AI · GPT-5 · For clinical support only — always apply professional judgment
        </p>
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
  const abortRef = useRef<AbortController | null>(null);

  const analyze = async () => {
    if (!symptoms.trim()) return;
    setResult("");
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await streamSSE(
        `${API_BASE}/api/ai/diagnose`,
        { symptoms, patientAge: age, patientGender: gender, medicalHistory: history },
        (chunk) => setResult(prev => prev + chunk),
        () => setLoading(false),
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== "AbortError") toast.error("Diagnosis analysis failed. Please try again.");
      setLoading(false);
    }
  };

  const stop = () => { abortRef.current?.abort(); setLoading(false); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[600px]">
      <div className="space-y-3 overflow-y-auto pr-1">
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Presenting Symptoms / Chief Complaint *</label>
          <Textarea
            value={symptoms}
            onChange={e => setSymptoms(e.target.value)}
            placeholder="Describe the symptoms in detail…&#10;e.g., 58-year-old male presenting with 2 hours of crushing chest pain radiating to the left jaw, diaphoresis, nausea, and mild shortness of breath. Pain is 8/10, not relieved by nitroglycerin."
            className="min-h-[120px] text-sm resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Patient Age</label>
            <Input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g., 58" className="text-sm" type="number" min={0} max={120} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Biological Sex</label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger className="text-sm"><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other/Non-binary</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Relevant Medical History / Medications / Allergies</label>
          <Textarea
            value={history}
            onChange={e => setHistory(e.target.value)}
            placeholder="e.g., PMHx: Hypertension, Type 2 Diabetes, prior MI (2019)&#10;Medications: Metformin 1000mg BID, Lisinopril 10mg, Aspirin 81mg&#10;Allergies: Penicillin (rash)"
            className="min-h-[90px] text-sm resize-none"
          />
        </div>
        {loading ? (
          <Button onClick={stop} variant="outline" className="w-full gap-2 border-red-200 text-red-600 hover:bg-red-50">
            <Square className="w-4 h-4" />Stop Analysis
          </Button>
        ) : (
          <Button onClick={analyze} disabled={!symptoms.trim()} className="w-full bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm">
            <Brain className="w-4 h-4" />Analyze Symptoms
          </Button>
        )}
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2">
          <span className="text-amber-600 text-sm flex-shrink-0">⚕️</span>
          <div>
            <p className="text-xs text-amber-800 font-semibold">Clinical Decision Support Tool</p>
            <p className="text-xs text-amber-700 mt-0.5">AI-generated differentials are evidence-based suggestions to aid clinical reasoning. Final diagnosis must be made by a qualified clinician.</p>
          </div>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl bg-slate-50/50 overflow-y-auto">
        {result || loading ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3 sticky top-0 bg-slate-50/95 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-sm font-semibold text-slate-800">AI Clinical Assessment</span>
                {loading && <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />}
              </div>
              {result && <CopyButton text={result} />}
            </div>
            <div>
              {renderMarkdown(result)}
              {loading && <span className="inline-block w-1.5 h-4 bg-blue-500 rounded-sm animate-pulse ml-0.5 align-middle" />}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Brain className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">AI Diagnosis Support</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">Fill in the patient's symptoms and press "Analyze" to get a detailed differential diagnosis with recommended workup and management steps.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {["Chest pain", "Dyspnea", "Headache", "Fever + Rash"].map(s => (
                <button key={s} onClick={() => setSymptoms(s)}
                  className="text-xs px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors">
                  {s}
                </button>
              ))}
            </div>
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
  const abortRef = useRef<AbortController | null>(null);

  const generate = async () => {
    if (!rawNotes.trim()) return;
    setResult("");
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await streamSSE(
        `${API_BASE}/api/ai/generate-notes`,
        { doctorNotes: rawNotes, patientName, diagnosis, visitType },
        (chunk) => setResult(prev => prev + chunk),
        () => setLoading(false),
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== "AbortError") toast.error("Notes generation failed. Please try again.");
      setLoading(false);
    }
  };

  const stop = () => { abortRef.current?.abort(); setLoading(false); };

  const clear = () => {
    stop();
    setRawNotes(""); setResult(""); setPatientName(""); setDiagnosis(""); setVisitType("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[600px]">
      <div className="space-y-3 overflow-y-auto pr-1">
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Raw Clinical Notes *</label>
          <Textarea
            value={rawNotes}
            onChange={e => setRawNotes(e.target.value)}
            placeholder="Paste or type raw notes here…&#10;&#10;e.g., 58yo M c/o chest pain x2hrs, crushing, radiating to L jaw, 8/10. BP 158/95, HR 102, SpO2 96%. Diaphoretic. ECG: ST elevation in V1-V4. Trop pending. Gave ASA 325mg, heparin drip, called cath lab."
            className="min-h-[140px] text-sm resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Patient Name</label>
            <Input value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="Optional" className="text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Visit Type</label>
            <Select value={visitType} onValueChange={setVisitType}>
              <SelectTrigger className="text-sm"><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="initial">Initial Visit</SelectItem>
                <SelectItem value="follow-up">Follow-Up</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
                <SelectItem value="procedure">Procedure Note</SelectItem>
                <SelectItem value="consultation">Consultation</SelectItem>
                <SelectItem value="discharge">Discharge Summary</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Primary Diagnosis</label>
          <Input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g., STEMI, Type 2 DM, Community-Acquired Pneumonia" className="text-sm" />
        </div>
        <div className="flex gap-2">
          {loading ? (
            <Button onClick={stop} variant="outline" className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50">
              <Square className="w-4 h-4" />Stop
            </Button>
          ) : (
            <Button onClick={generate} disabled={!rawNotes.trim()} className="flex-1 bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm">
              <FileText className="w-4 h-4" />Generate SOAP Notes
            </Button>
          )}
          <Button variant="outline" onClick={clear} className="gap-2">
            <RefreshCw className="w-3.5 h-3.5" />Clear
          </Button>
        </div>
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex gap-2">
          <span className="text-emerald-600 text-sm flex-shrink-0">📋</span>
          <div>
            <p className="text-xs text-emerald-800 font-semibold">Auto-Structured Documentation</p>
            <p className="text-xs text-emerald-700 mt-0.5">AI converts raw notes into SOAP format with ICD-10 codes, CPT suggestions, and a patient-friendly visit summary.</p>
          </div>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl bg-slate-50/50 overflow-y-auto">
        {result || loading ? (
          <div className="p-4">
            <div className="flex items-center justify-between mb-3 sticky top-0 bg-slate-50/95 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <FileText className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-sm font-semibold text-slate-800">Structured SOAP Notes</span>
                {loading && <Loader2 className="w-3.5 h-3.5 text-emerald-500 animate-spin" />}
              </div>
              {result && <CopyButton text={result} />}
            </div>
            <div>
              {renderMarkdown(result)}
              {loading && <span className="inline-block w-1.5 h-4 bg-emerald-500 rounded-sm animate-pulse ml-0.5 align-middle" />}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <FileText className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">SOAP Notes Generator</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">Enter raw clinical notes and AI will convert them into properly structured SOAP format, including ICD-10 codes, CPT suggestions, and a discharge summary.</p>
            </div>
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
      toast.error("Smart scheduling failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const PRIORITY_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
    high: { bg: "bg-red-50 border-red-200", text: "text-red-700", dot: "bg-red-400" },
    medium: { bg: "bg-amber-50 border-amber-200", text: "text-amber-700", dot: "bg-amber-400" },
    low: { bg: "bg-emerald-50 border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-400" },
  };

  return (
    <div className="space-y-4 h-[600px] overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Patient *</label>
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
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Doctor *</label>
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
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Reason for Visit</label>
          <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g., Follow-up for hypertension management" className="text-sm" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Preferred Date</label>
          <Input type="date" value={preferredDate} onChange={e => setPreferredDate(e.target.value)} className="text-sm" min={new Date().toISOString().split("T")[0]} />
        </div>
      </div>

      <Button onClick={suggest} disabled={!patientId || !doctorId || loading} className="w-full bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm">
        {loading
          ? <><Loader2 className="w-4 h-4 animate-spin" />Analyzing optimal slots…</>
          : <><Calendar className="w-4 h-4" />Suggest Optimal Appointment Slots</>
        }
      </Button>

      {result && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 pb-1">
            <div className="w-6 h-6 rounded-lg bg-violet-600 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold">AI-Recommended Appointment Slots</span>
            <Badge variant="secondary" className="text-xs">{result.slots.length} slots</Badge>
          </div>
          {result.slots.map((slot: any, i: number) => {
            const style = PRIORITY_STYLES[slot.priority] ?? PRIORITY_STYLES.low;
            return (
              <div key={i} className={cn("border rounded-xl p-4 flex items-start gap-4 transition-all hover:shadow-sm", style.bg)}>
                <div className="w-9 h-9 rounded-full bg-white border border-slate-200 font-bold text-sm flex items-center justify-center flex-shrink-0 text-slate-700 shadow-sm">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900">
                      {new Date(slot.datetime).toLocaleString("en-US", {
                        weekday: "long", month: "short", day: "numeric",
                        hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                    <div className="flex items-center gap-1">
                      <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
                      <span className={cn("text-[10px] font-semibold capitalize", style.text)}>{slot.priority} priority</span>
                    </div>
                    {slot.duration && <span className="text-xs text-muted-foreground">· {slot.duration}</span>}
                    {slot.type && <span className="text-xs text-muted-foreground">· {slot.type.replace(/_/g, " ")}</span>}
                  </div>
                  <p className="text-xs text-slate-600">{slot.reason}</p>
                </div>
              </div>
            );
          })}
          {result.notes && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-2">
              <MessageSquare className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-800 mb-1">Scheduling Notes & Recommendations</p>
                <p className="text-xs text-blue-700 leading-relaxed">{result.notes}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="border border-dashed border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center">
            <Calendar className="w-7 h-7 text-violet-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700">Smart Scheduling AI</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Select a patient and doctor to get AI-optimized appointment slot recommendations, factoring in doctor availability, visit urgency, and specialty-appropriate duration.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AIAssistantPage() {
  return (
    <Layout>
      <div className="space-y-5 max-w-6xl">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-200">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                MediCare AI
                <Badge className="bg-gradient-to-r from-blue-100 to-violet-100 text-blue-700 border-blue-200 text-xs font-semibold">GPT-5</Badge>
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">AI-powered clinical support — diagnosis, documentation, scheduling, and more</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="chat">
          <TabsList className="grid grid-cols-4 w-full max-w-xl">
            <TabsTrigger value="chat" className="text-xs gap-1.5">
              <Bot className="w-3.5 h-3.5" />AI Chat
            </TabsTrigger>
            <TabsTrigger value="diagnose" className="text-xs gap-1.5">
              <Brain className="w-3.5 h-3.5" />Symptoms
            </TabsTrigger>
            <TabsTrigger value="notes" className="text-xs gap-1.5">
              <FileText className="w-3.5 h-3.5" />SOAP Notes
            </TabsTrigger>
            <TabsTrigger value="schedule" className="text-xs gap-1.5">
              <Calendar className="w-3.5 h-3.5" />Scheduling
            </TabsTrigger>
          </TabsList>

          <Card className="border-card-border shadow-sm mt-3 overflow-hidden">
            <TabsContent value="chat" className="m-0">
              <ChatTab />
            </TabsContent>
            <TabsContent value="diagnose" className="m-0 p-4">
              <DiagnoseTab />
            </TabsContent>
            <TabsContent value="notes" className="m-0 p-4">
              <NotesTab />
            </TabsContent>
            <TabsContent value="schedule" className="m-0 p-4">
              <ScheduleTab />
            </TabsContent>
          </Card>
        </Tabs>
      </div>
    </Layout>
  );
}
