import Layout from "@/components/Layout";
import { useGetDashboardStats, useGetAppointmentsByStatus, useGetAppointmentsByMonth, useGetRecentActivity, useGetTopDoctors, useGetPatientsByGender } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Stethoscope, Calendar, ClipboardList, CheckCircle, XCircle, TrendingUp, Activity } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatDateTime, statusColor } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  confirmed: "#22c55e",
  completed: "#10b981",
  cancelled: "#ef4444",
  no_show: "#9ca3af",
};

const GENDER_COLORS = ["#3b82f6", "#ec4899", "#8b5cf6"];

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: byStatus } = useGetAppointmentsByStatus();
  const { data: byMonth } = useGetAppointmentsByMonth();
  const { data: activity } = useGetRecentActivity({ limit: 8 });
  const { data: topDoctors } = useGetTopDoctors({ limit: 5 });
  const { data: byGender } = useGetPatientsByGender();

  const statCards = [
    { label: "Total Patients", value: stats?.totalPatients, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Total Doctors", value: stats?.totalDoctors, icon: Stethoscope, color: "text-violet-600 bg-violet-50" },
    { label: "Total Appointments", value: stats?.totalAppointments, icon: Calendar, color: "text-emerald-600 bg-emerald-50" },
    { label: "Today's Appointments", value: stats?.todayAppointments, icon: Activity, color: "text-orange-600 bg-orange-50" },
    { label: "Completed", value: stats?.completedAppointments, icon: CheckCircle, color: "text-green-600 bg-green-50" },
    { label: "Cancelled", value: stats?.cancelledAppointments, icon: XCircle, color: "text-red-600 bg-red-50" },
    { label: "Medical Records", value: stats?.totalMedicalRecords, icon: ClipboardList, color: "text-teal-600 bg-teal-50" },
    { label: "New Patients (Month)", value: stats?.newPatientsThisMonth, icon: TrendingUp, color: "text-indigo-600 bg-indigo-50" },
  ];

  const activityTypeLabel: Record<string, string> = {
    patient_created: "Patient registered",
    appointment_scheduled: "Appointment scheduled",
    appointment_completed: "Appointment completed",
    medical_record_added: "Medical record added",
    appointment_cancelled: "Appointment cancelled",
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">System-wide overview and analytics</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="border-card-border shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">{label}</p>
                    {statsLoading ? (
                      <Skeleton className="h-7 w-16 mt-1" />
                    ) : (
                      <p className="text-2xl font-bold mt-1">{value ?? 0}</p>
                    )}
                  </div>
                  <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", color)}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Appointments by month */}
          <Card className="lg:col-span-2 border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Appointments by Month</CardTitle>
            </CardHeader>
            <CardContent>
              {byMonth && byMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byMonth} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Appointments" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
              )}
            </CardContent>
          </Card>

          {/* By status */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">By Status</CardTitle>
            </CardHeader>
            <CardContent>
              {byStatus && byStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={byStatus}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {byStatus.map((entry, idx) => (
                        <Cell key={idx} fill={STATUS_COLORS[entry.status] ?? "#9ca3af"} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                      formatter={(value, name) => [value, name]}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Top doctors */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Top Doctors</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topDoctors && topDoctors.length > 0 ? topDoctors.map((doc, idx) => (
                <div key={doc.doctorId} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{doc.specialization}</p>
                  </div>
                  <span className="text-sm font-semibold text-primary">{doc.appointmentCount}</span>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground py-4 text-center">No doctors yet</p>
              )}
            </CardContent>
          </Card>

          {/* Patients by gender */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Patients by Gender</CardTitle>
            </CardHeader>
            <CardContent>
              {byGender && byGender.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={byGender}
                      dataKey="count"
                      nameKey="gender"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      paddingAngle={3}
                    >
                      {byGender.map((_, idx) => (
                        <Cell key={idx} fill={GENDER_COLORS[idx % GENDER_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
              )}
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activity && activity.length > 0 ? activity.map(item => (
                <div key={item.id} className="flex gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground">{activityTypeLabel[item.type] ?? item.type}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-0.5">{formatDateTime(item.createdAt)}</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground py-4 text-center">No activity yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
