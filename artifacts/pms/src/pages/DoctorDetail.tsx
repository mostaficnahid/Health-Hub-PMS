import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import {
  useGetDoctor,
  getGetDoctorQueryKey,
  useUpdateDoctor,
  useListAppointments,
  getListAppointmentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Stethoscope, Calendar } from "lucide-react";
import { formatDate, formatDateTime, statusColor, typeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const doctorId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);

  const { data: doctor, isLoading } = useGetDoctor(doctorId, {
    query: { enabled: !!doctorId, queryKey: getGetDoctorQueryKey(doctorId) },
  });
  const { data: appointments } = useListAppointments({ doctorId, limit: 10 }, {
    query: { queryKey: getListAppointmentsQueryKey({ doctorId }) },
  });

  if (isLoading) return (
    <Layout>
      <Skeleton className="h-64 w-full" />
    </Layout>
  );

  if (!doctor) return (
    <Layout>
      <div className="text-center py-20">
        <p className="text-muted-foreground">Doctor not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => setLocation("/doctors")}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to doctors
        </Button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/doctors")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Dr. {doctor.firstName} {doctor.lastName}</h1>
              <p className="text-sm text-primary font-medium">{doctor.specialization}</p>
            </div>
          </div>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-2" />Edit</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Edit Doctor</DialogTitle></DialogHeader>
              <DoctorEditForm doctor={doctor} onSuccess={() => {
                setEditOpen(false);
                qc.invalidateQueries({ queryKey: getGetDoctorQueryKey(doctorId) });
              }} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Stethoscope className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Dr. {doctor.firstName} {doctor.lastName}</CardTitle>
                  <p className="text-sm text-primary">{doctor.specialization}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                { label: "License", value: doctor.licenseNumber },
                { label: "Qualification", value: doctor.qualification ?? "—" },
                { label: "Experience", value: doctor.experience ? `${doctor.experience} years` : "—" },
                { label: "Phone", value: doctor.phone },
                { label: "Email", value: doctor.email },
                { label: "Availability", value: doctor.availability ?? "—" },
                { label: "Registered", value: formatDate(doctor.createdAt) },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-right max-w-[60%]">{value}</span>
                </div>
              ))}
              {doctor.bio && (
                <div className="pt-2 border-t border-border">
                  <p className="text-muted-foreground mb-1">Bio</p>
                  <p>{doctor.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-base">Recent Appointments ({appointments?.total ?? 0})</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {appointments?.data.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No appointments yet</p>
                ) : (
                  <div className="space-y-2">
                    {appointments?.data.map(appt => (
                      <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                        <div>
                          <p className="text-sm font-medium">{appt.patient.firstName} {appt.patient.lastName}</p>
                          <p className="text-xs text-muted-foreground">{formatDateTime(appt.scheduledAt)} · {typeLabel(appt.type)}</p>
                        </div>
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColor(appt.status))}>
                          {appt.status.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function DoctorEditForm({ doctor, onSuccess }: { doctor: { id: number; firstName: string; lastName: string; email: string; phone: string; specialization: string; licenseNumber: string; qualification?: string | null; experience?: number | null; availability?: string | null; bio?: string | null }; onSuccess: () => void }) {
  const updateMutation = useUpdateDoctor();
  const [form, setForm] = useState({
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    email: doctor.email,
    phone: doctor.phone,
    specialization: doctor.specialization,
    licenseNumber: doctor.licenseNumber,
    qualification: doctor.qualification ?? "",
    experience: doctor.experience?.toString() ?? "",
    availability: doctor.availability ?? "",
    bio: doctor.bio ?? "",
  });

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({
      id: doctor.id,
      data: { ...form, experience: form.experience ? parseInt(form.experience) : undefined },
    }, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Last Name</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
      </div>
      <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Specialization</Label><Input value={form.specialization} onChange={e => set("specialization", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>License Number</Label><Input value={form.licenseNumber} onChange={e => set("licenseNumber", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Qualification</Label><Input value={form.qualification} onChange={e => set("qualification", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Experience (yrs)</Label><Input type="number" value={form.experience} onChange={e => set("experience", e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label>Availability</Label><Input value={form.availability} onChange={e => set("availability", e.target.value)} /></div>
      <div className="space-y-1.5"><Label>Bio</Label><Input value={form.bio} onChange={e => set("bio", e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
