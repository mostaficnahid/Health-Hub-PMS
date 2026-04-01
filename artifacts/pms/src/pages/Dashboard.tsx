import { useEffect, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { useGetDashboardStats, useGetAppointmentsByStatus, useGetAppointmentsByMonth, useGetRecentActivity, useGetTopDoctors, useGetPatientsByGender } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, Stethoscope, Calendar, ClipboardList, CheckCircle, XCircle, TrendingUp, Activity, Brain, ArrowRight } from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area,
} from "recharts";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  confirmed: "#22c55e",
  completed: "#10b981",
  cancelled: "#ef4444",
  no_show: "#9ca3af",
};

const GENDER_COLORS = ["#3b82f6", "#ec4899", "#8b5cf6"];
const DIAGNOSIS_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#84cc16", "#f97316", "#ec4899", "#6366f1"];

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function useCustomFetch<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(r => r.json()).then(setData).catch(() => {});
  }, [path]);
  return data;
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: byStatus } = useGetAppointmentsByStatus();
  const { data: byMonth } = useGetAppointmentsByMonth();
  const { data: activity } = useGetRecentActivity({ limit: 8 });
  const { data: topDoctors } = useGetTopDoctors({ limit: 5 });
  const { data: byGender } = useGetPatientsByGender();

  const patientGrowth = useCustomFetch<{ month: string; count: number }[]>("/api/dashboard/patient-growth");
  const diagnosisDistribution = useCustomFetch<{ diagnosis: string; count: number }[]>("/api/dashboard/diagnosis-distribution");

  const statCards = [
    { label: "Total Patients", value: stats?.totalPatients, icon: Users, color: "text-blue-600 bg-blue-50", href: "/patients" },
    { label: "Total Doctors", value: stats?.totalDoctors, icon: Stethoscope, color: "text-violet-600 bg-violet-50", href: "/doctors" },
    { label: "Total Appointments", value: stats?.totalAppointments, icon: Calendar, color: "text-emerald-600 bg-emerald-50", href: "/appointments" },
    { label: "Today's Appointments", value: stats?.todayAppointments, icon: Activity, color: "text-orange-600 bg-orange-50", href: "/appointments" },
    { label: "Completed", value: stats?.completedAppointments, icon: CheckCircle, color: "text-green-600 bg-green-50", href: "/appointments" },
    { label: "Cancelled", value: stats?.cancelledAppointments, icon: XCircle, color: "text-red-600 bg-red-50", href: "/appointments" },
    { label: "Medical Records", value: stats?.totalMedicalRecords, icon: ClipboardList, color: "text-teal-600 bg-teal-50", href: "/medical-records" },
    { label: "New Patients (Month)", value: stats?.newPatientsThisMonth, icon: TrendingUp, color: "text-indigo-600 bg-indigo-50", href: "/patients" },
  ];

  const activityTypeLabel: Record<string, string> = {
    patient_created: "Patient registered",
    appointment_scheduled: "Appointment scheduled",
    appointment_completed: "Appointment completed",
    medical_record_added: "Medical record added",
    appointment_cancelled: "Appointment cancelled",
  };

  const tooltipStyle = {
    contentStyle: { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">System-wide overview and analytics</p>
          </div>
          <Link href="/ai-assistant">
            <Button size="sm" className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white shadow-sm gap-2">
              <Brain className="w-3.5 h-3.5" />
              AI Assistant
            </Button>
          </Link>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color, href }) => (
            <Link key={label} href={href}>
              <Card className="border-card-border shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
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
            </Link>
          ))}
        </div>

        {/* Main charts row */}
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
                    <Tooltip {...tooltipStyle} />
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
                    <Pie data={byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                      {byStatus.map((entry, idx) => (
                        <Cell key={idx} fill={STATUS_COLORS[entry.status] ?? "#9ca3af"} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} formatter={(value, name) => [value, name]} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">No data yet</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient growth + Diagnosis distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Patient Growth */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Patient Growth (12 months)</CardTitle>
            </CardHeader>
            <CardContent>
              {patientGrowth && patientGrowth.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={patientGrowth} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="patientGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip {...tooltipStyle} />
                    <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="url(#patientGrad)" strokeWidth={2} name="New Patients" dot={{ r: 3, fill: "#3b82f6" }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No growth data yet</div>
              )}
            </CardContent>
          </Card>

          {/* Diagnosis Distribution */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Disease Analytics (Top Diagnoses)</CardTitle>
            </CardHeader>
            <CardContent>
              {diagnosisDistribution && diagnosisDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={diagnosisDistribution.slice(0, 6)} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <YAxis type="category" dataKey="diagnosis" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
                    <Tooltip {...tooltipStyle} />
                    <Bar dataKey="count" name="Cases" radius={[0, 4, 4, 0]}>
                      {diagnosisDistribution.slice(0, 6).map((_, idx) => (
                        <Cell key={idx} fill={DIAGNOSIS_COLORS[idx % DIAGNOSIS_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No diagnosis data yet</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Top doctors */}
          <Card className="border-card-border shadow-sm">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Top Doctors</CardTitle>
              <Link href="/doctors"><Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1">View all <ArrowRight className="w-3 h-3" /></Button></Link>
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
                    <Pie data={byGender} dataKey="count" nameKey="gender" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
                      {byGender.map((_, idx) => (
                        <Cell key={idx} fill={GENDER_COLORS[idx % GENDER_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} />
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

        {/* AI Assistant CTA */}
        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-600 to-violet-600 text-white overflow-hidden relative">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-white">MediCare AI Assistant</p>
                <p className="text-sm text-white/80 mt-0.5">Get AI-powered symptom analysis, auto SOAP notes, and smart scheduling</p>
              </div>
            </div>
            <Link href="/ai-assistant">
              <Button size="sm" className="bg-white text-blue-700 hover:bg-blue-50 shadow-sm gap-2 flex-shrink-0 font-semibold">
                Try Now <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
