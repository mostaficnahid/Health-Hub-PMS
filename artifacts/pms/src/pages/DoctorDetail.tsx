import { useParams, useLocation } from "wouter";
import Layout from "@/components/Layout";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  useGetDoctor,
  getGetDoctorQueryKey,
  useUpdateDoctor,
  useDeleteDoctor,
  useListAppointments,
  getListAppointmentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Stethoscope, Calendar, Phone, Mail, Award, ShieldCheck, Clock, Trash2 } from "lucide-react";
import { formatDate, formatDateTime, statusColor, typeLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const doctorId = parseInt(id ?? "0");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: doctor, isLoading } = useGetDoctor(doctorId, {
    query: { enabled: !!doctorId, queryKey: getGetDoctorQueryKey(doctorId) },
  });
  const { data: appointments } = useListAppointments({ doctorId, limit: 10 }, {
    query: { queryKey: getListAppointmentsQueryKey({ doctorId }) },
  });

  const deleteM = useDeleteDoctor();

  function handleDelete() {
    deleteM.mutate({ id: doctorId }, {
      onSuccess() {
        toast.success("Doctor removed from staff");
        setLocation("/doctors");
      },
      onError() { toast.error("Failed to remove doctor"); },
    });
  }

  if (isLoading) return (
    <Layout>
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Skeleton className="h-80 w-full" />
          <div className="lg:col-span-2"><Skeleton className="h-80 w-full" /></div>
        </div>
      </div>
    </Layout>
  );

  if (!doctor) return (
    <Layout>
      <div className="text-center py-20">
        <Stethoscope className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-muted-foreground font-medium">Doctor not found</p>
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
          <div className="flex gap-2">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm"><Edit className="w-4 h-4 mr-2" />Edit</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Edit Doctor Profile</DialogTitle></DialogHeader>
                <DoctorEditForm doctor={doctor} onSuccess={() => {
                  setEditOpen(false);
                  qc.invalidateQueries({ queryKey: getGetDoctorQueryKey(doctorId) });
                  toast.success("Doctor profile updated");
                }} />
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
              onClick={() => setDeleteOpen(true)}>
              <Trash2 className="w-4 h-4 mr-2" />Remove
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Doctor profile card */}
          <div className="space-y-4">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xl font-bold text-primary">
                      {doctor.firstName.charAt(0)}{doctor.lastName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <CardTitle className="text-base">Dr. {doctor.firstName} {doctor.lastName}</CardTitle>
                    <Badge variant="secondary" className="text-xs mt-1">{doctor.specialization}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs">{doctor.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-xs truncate">{doctor.email}</span>
                  </div>
                  {doctor.experience && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Award className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-xs">{doctor.experience} years experience</span>
                    </div>
                  )}
                  {doctor.qualification && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-xs">{doctor.qualification}</span>
                    </div>
                  )}
                  {doctor.availability && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="text-xs">{doctor.availability}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-border">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">License</span>
                    <span className="font-mono font-medium">{doctor.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between text-xs mt-1.5">
                    <span className="text-muted-foreground">Joined</span>
                    <span className="font-medium">{formatDate(doctor.createdAt)}</span>
                  </div>
                </div>

                {doctor.bio && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground font-medium mb-1.5">Bio</p>
                    <p className="text-xs leading-relaxed text-foreground">{doctor.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Appointments */}
          <div className="lg:col-span-2">
            <Card className="border-card-border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <CardTitle className="text-base">Appointments</CardTitle>
                    <Badge variant="secondary" className="text-xs">{appointments?.total ?? 0}</Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setLocation("/appointments")}>
                    View all
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {!appointments || appointments.data.length === 0 ? (
                  <div className="text-center py-10">
                    <Calendar className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No appointments yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {appointments.data.map(appt => (
                      <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                        <div>
                          <p className="text-sm font-medium">{appt.patient.firstName} {appt.patient.lastName}</p>
                          <p className="text-xs text-muted-foreground">{formatDateTime(appt.scheduledAt)} · {typeLabel(appt.type)} · {appt.duration} min</p>
                          {appt.reason && <p className="text-xs text-muted-foreground italic mt-0.5">{appt.reason}</p>}
                        </div>
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ml-2", statusColor(appt.status))}>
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

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Remove Doctor"
        description={`This will permanently remove Dr. ${doctor.firstName} ${doctor.lastName} from the system. This action cannot be undone.`}
        confirmLabel="Remove Doctor"
        onConfirm={handleDelete}
      />
    </Layout>
  );
}

function DoctorEditForm({
  doctor,
  onSuccess,
}: {
  doctor: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    specialization: string;
    licenseNumber: string;
    qualification?: string | null;
    experience?: number | null;
    availability?: string | null;
    bio?: string | null;
  };
  onSuccess: () => void;
}) {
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
      data: {
        ...form,
        experience: form.experience ? parseInt(form.experience) : undefined,
        qualification: form.qualification || undefined,
        availability: form.availability || undefined,
        bio: form.bio || undefined,
      },
    }, {
      onSuccess,
      onError: () => toast.error("Failed to update doctor profile"),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>First Name *</Label><Input value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Last Name *</Label><Input value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
      </div>
      <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={e => set("email", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Phone *</Label><Input value={form.phone} onChange={e => set("phone", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>Specialization *</Label><Input value={form.specialization} onChange={e => set("specialization", e.target.value)} required /></div>
      <div className="space-y-1.5"><Label>License Number *</Label><Input value={form.licenseNumber} onChange={e => set("licenseNumber", e.target.value)} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Qualification</Label><Input value={form.qualification} onChange={e => set("qualification", e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Experience (yrs)</Label><Input type="number" min={0} value={form.experience} onChange={e => set("experience", e.target.value)} /></div>
      </div>
      <div className="space-y-1.5"><Label>Availability Schedule</Label><Input value={form.availability} onChange={e => set("availability", e.target.value)} placeholder="Mon-Fri 9AM-5PM" /></div>
      <div className="space-y-1.5">
        <Label>Professional Bio</Label>
        <Textarea value={form.bio} onChange={e => set("bio", e.target.value)} rows={4} placeholder="Professional background and expertise..." />
      </div>
      <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
