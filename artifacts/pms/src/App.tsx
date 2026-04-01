import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Switch, Redirect } from "wouter";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/sonner";
import LandingPage from "@/pages/Landing";
import AIAssistantPage from "@/pages/AIAssistant";
import LoginPage from "@/pages/Login";
import RegisterPage from "@/pages/Register";
import DashboardPage from "@/pages/Dashboard";
import PatientsPage from "@/pages/Patients";
import PatientDetailPage from "@/pages/PatientDetail";
import DoctorsPage from "@/pages/Doctors";
import DoctorDetailPage from "@/pages/DoctorDetail";
import AppointmentsPage from "@/pages/Appointments";
import MedicalRecordsPage from "@/pages/MedicalRecords";
import MedicalRecordDetailPage from "@/pages/MedicalRecordDetail";

setAuthTokenGetter(() => localStorage.getItem("accessToken"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  return <Component />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/dashboard">
        {() => <ProtectedRoute component={DashboardPage} />}
      </Route>
      <Route path="/patients/:id">
        {() => <ProtectedRoute component={PatientDetailPage} />}
      </Route>
      <Route path="/patients">
        {() => <ProtectedRoute component={PatientsPage} />}
      </Route>
      <Route path="/doctors/:id">
        {() => <ProtectedRoute component={DoctorDetailPage} />}
      </Route>
      <Route path="/doctors">
        {() => <ProtectedRoute component={DoctorsPage} />}
      </Route>
      <Route path="/appointments">
        {() => <ProtectedRoute component={AppointmentsPage} />}
      </Route>
      <Route path="/medical-records/:id">
        {() => <ProtectedRoute component={MedicalRecordDetailPage} />}
      </Route>
      <Route path="/medical-records">
        {() => <ProtectedRoute component={MedicalRecordsPage} />}
      </Route>
      <Route path="/ai-assistant">
        {() => <ProtectedRoute component={AIAssistantPage} />}
      </Route>
      <Route>
        {() => isAuthenticated ? <Redirect to="/dashboard" /> : <Redirect to="/" />}
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </QueryClientProvider>
  );
}
