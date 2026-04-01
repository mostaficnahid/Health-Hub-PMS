import { useState } from "react";
import Layout from "@/components/Layout";
import {
  useListAppointments,
  useCreateAppointment,
  useUpdateAppointment,
  useDeleteAppointment,
  getListAppointmentsQueryKey,
  useListPatients,
  useListDoctors,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Edit, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateTime, statusColor, typeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUSES = ["scheduled", "confirmed", "completed", "cancelled", "no_show"] as const;
const TYPES = ["consultation", "follow_up", "emergency", "routine_checkup"] as const;

export default function AppointmentsPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editAppt, setEditAppt] = useState<{ id: number; status: string } | null>(null);

  const params = {
    status: (status !== "all" ? status : undefined) as typeof STATUSES[number] | undefined,
    page,
    limit: 20,
  };
  const { data, isLoading } = useListAppointments(params, {
    query: { queryKey: getListAppointmentsQueryKey(params) },
  });
  const deleteM = useDeleteAppointment();
  const updateM = useUpdateAppointment();

  function handleDelete(id: number) {
    if (!confirm("Delete this appointment?")) return;
    deleteM.mutate({ id }, { onSuccess() { qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() }); } });
  }

  function handleStatusChange(id: number, newStatus: string) {
    updateM.mutate({ id, data: { status: newStatus as typeof STATUSES[number] } }, {
      onSuccess() { qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() }); },
    });
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Appointments</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{data ? `${data.total} appointments` : "Loading..."}</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />Book Appointment</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Book New Appointment</DialogTitle></DialogHeader>
              <AppointmentForm onSuccess={() => {
                setOpen(false);
                qc.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
              }} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Status filter */}
        <div className="flex gap-2 flex-wrap">
          {["all", ...STATUSES].map(s => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                status === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:bg-muted/50"
              )}
            >
              {s === "all" ? "All" : s.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Table */}
        <Card className="border-card-border shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Patient</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Doctor</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date & Time</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 6 }).map((_, j) => (
                          <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                        ))}
                      </tr>
                    ))
                  ) : data?.data.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No appointments found</td>
                    </tr>
                  ) : data?.data.map(appt => (
                    <tr key={appt.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium">{appt.patient.firstName} {appt.patient.lastName}</p>
                        <p className="text-xs text-muted-foreground">{appt.patient.phone}</p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="font-medium">Dr. {appt.doctor.firstName} {appt.doctor.lastName}</p>
                        <p className="text-xs text-muted-foreground">{appt.doctor.specialization}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{formatDateTime(appt.scheduledAt)}</p>
                        <p className="text-xs text-muted-foreground">{appt.duration} min</p>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-sm">{typeLabel(appt.type)}</td>
                      <td className="px-4 py-3">
                        <Select
                          value={appt.status}
                          onValueChange={v => handleStatusChange(appt.id, v)}
                        >
                          <SelectTrigger className={cn("h-7 text-xs w-36 font-medium border-0 shadow-none px-2", statusColor(appt.status))}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map(s => (
                              <SelectItem key={s} value={s} className="text-xs">
                                {s.replace("_", " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(appt.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <p className="text-xs text-muted-foreground">Page {page} of {data.totalPages}</p>
                <div className="flex gap-1">
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setPage(p => p + 1)} disabled={page === data.totalPages}>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function AppointmentForm({ onSuccess }: { onSuccess: () => void }) {
  const createMutation = useCreateAppointment();
  const { data: patients } = useListPatients({ limit: 100 });
  const { data: doctors } = useListDoctors({ limit: 100 });

  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    scheduledAt: "",
    duration: "30",
    type: "consultation" as typeof TYPES[number],
    reason: "",
    notes: "",
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate({
      data: {
        patientId: parseInt(form.patientId),
        doctorId: parseInt(form.doctorId),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        duration: parseInt(form.duration),
        type: form.type,
        reason: form.reason || undefined,
        notes: form.notes || undefined,
      },
    }, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Patient *</Label>
        <Select value={form.patientId} onValueChange={v => set("patientId", v)}>
          <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
          <SelectContent>
            {patients?.data.map(p => (
              <SelectItem key={p.id} value={p.id.toString()}>{p.firstName} {p.lastName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Doctor *</Label>
        <Select value={form.doctorId} onValueChange={v => set("doctorId", v)}>
          <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
          <SelectContent>
            {doctors?.data.map(d => (
              <SelectItem key={d.id} value={d.id.toString()}>Dr. {d.firstName} {d.lastName} — {d.specialization}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Date & Time *</Label>
        <Input type="datetime-local" value={form.scheduledAt} onChange={e => set("scheduledAt", e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Type *</Label>
          <Select value={form.type} onValueChange={v => set("type", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TYPES.map(t => <SelectItem key={t} value={t}>{typeLabel(t)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Duration (min)</Label>
          <Input type="number" min={5} max={480} value={form.duration} onChange={e => set("duration", e.target.value)} />
        </div>
      </div>
      <div className="space-y-1.5"><Label>Reason</Label><Input value={form.reason} onChange={e => set("reason", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Notes</Label><Input value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending || !form.patientId || !form.doctorId}>
        {createMutation.isPending ? "Booking..." : "Book Appointment"}
      </Button>
    </form>
  );
}
