import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense, useEffect, type ReactElement } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RequireRole } from "@/components/auth/RequireRole";
import type { Role } from "@/lib/session";
import { HelmetProvider } from "react-helmet-async";
import { RouteProgressBar } from "@/components/animation/RouteProgressBar";
import { PageTransition } from "@/components/animation/PageTransition";
import { NotificationProvider } from "@/contexts/NotificationContext";
import Index from "./pages/Index";
import { AdminLayout } from "./components/admin/AdminLayout";
import { DoctorLayout } from "./components/doctor/DoctorLayout";
import { StaffLayout } from "./components/staff/StaffLayout";
import { PharmacistLayout } from "./components/pharmacist/PharmacistLayout";

const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Doctors = lazy(() => import("./pages/Doctors"));
const Appointment = lazy(() => import("./pages/Appointment"));
const Contact = lazy(() => import("./pages/Contact"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Testimonials = lazy(() => import("./pages/Testimonials"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Blog = lazy(() => import("./pages/Blog"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PatientLogin = lazy(() => import("./pages/patient/PatientLogin"));
const PatientDashboard = lazy(() => import("./pages/patient/PatientDashboard"));
const DoctorLogin = lazy(() => import("./pages/doctor/DoctorLogin"));
const DoctorDashboard = lazy(() => import("./pages/doctor/DoctorDashboard"));
const DoctorSchedule = lazy(() => import("./pages/doctor/DoctorSchedule"));
const DoctorMyPatients = lazy(() => import("./pages/doctor/DoctorMyPatients"));
const DoctorTreatmentNotes = lazy(() => import("./pages/doctor/DoctorTreatmentNotes"));
const DoctorDentalChart = lazy(() => import("./pages/doctor/DoctorDentalChart"));
const PatientTimeline = lazy(() => import("./pages/doctor/PatientTimeline"));
const StaffLogin = lazy(() => import("./pages/staff/StaffLogin"));
const StaffDashboard = lazy(() => import("./pages/staff/StaffDashboard"));
const StaffAppointmentScheduler = lazy(() => import("./pages/staff/StaffAppointmentScheduler"));
const StaffVisitStatus = lazy(() => import("./pages/staff/StaffVisitStatus"));
const StaffPatients = lazy(() => import("./pages/staff/StaffPatients"));
const StaffPatientDetail = lazy(() => import("./pages/staff/StaffPatientDetail"));
const StaffAddPatient = lazy(() => import("./pages/staff/StaffAddPatient"));
const LiveQueueTV = lazy(() => import("./pages/staff/LiveQueueTV"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminAppointments = lazy(() => import("./pages/admin/AdminAppointments"));
const AdminPatients = lazy(() => import("./pages/admin/AdminPatients"));
const AdminPatientProfile = lazy(() => import("./pages/admin/AdminPatientProfile"));
const AdminDoctors = lazy(() => import("./pages/admin/AdminDoctors"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminCredentials = lazy(() => import("./pages/admin/AdminCredentials"));
const PharmacistLogin = lazy(() => import("./pages/pharmacist/PharmacistLogin"));
const PharmacistDashboard = lazy(() => import("./pages/pharmacist/PharmacistDashboard"));
const PharmacistMedicines = lazy(() => import("./pages/pharmacist/PharmacistMedicines"));
const PharmacistPrescriptions = lazy(() => import("./pages/pharmacist/PharmacistPrescriptions"));
const PharmacistStock = lazy(() => import("./pages/pharmacist/PharmacistStock"));
const NotificationsPage = lazy(() => import("./pages/shared/NotificationsPage"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Privacy = lazy(() => import("./pages/Privacy"));
const FollowUps = lazy(() => import("./pages/shared/FollowUps"));
const DayClosing = lazy(() => import("./pages/shared/DayClosing"));
const AdminPriceList = lazy(() => import("./pages/admin/AdminPriceList"));
const AdminActivity = lazy(() => import("./pages/admin/AdminActivity"));
const Leave = lazy(() => import("./pages/shared/Leave"));
const Billing = lazy(() => import("./pages/shared/Billing"));
const Messages = lazy(() => import("./pages/shared/Messages"));

const queryClient = new QueryClient();
const only = (role: Role, page: ReactElement) => <RequireRole role={role}>{page}</RequireRole>;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>}>
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/about" element={<PageTransition><About /></PageTransition>} />
        <Route path="/services" element={<PageTransition><Services /></PageTransition>} />
        <Route path="/doctors" element={<PageTransition><Doctors /></PageTransition>} />
        <Route path="/appointment" element={<PageTransition><Appointment /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
        <Route path="/gallery" element={<PageTransition><Gallery /></PageTransition>} />
        <Route path="/testimonials" element={<PageTransition><Testimonials /></PageTransition>} />
        <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
        <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
        <Route path="/blog/:slug" element={<PageTransition><BlogPost /></PageTransition>} />
        <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
        {/* Patient Portal */}
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/patient/dashboard" element={only("patient", <PatientDashboard />)} />
        {/* Doctor Portal */}
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/doctor/dashboard" element={only("doctor", <DoctorDashboard />)} />
        <Route path="/doctor/schedule" element={only("doctor", <DoctorSchedule />)} />
        <Route path="/doctor/patients" element={only("doctor", <DoctorMyPatients />)} />
        <Route path="/doctor/notes" element={only("doctor", <DoctorTreatmentNotes />)} />
        <Route path="/doctor/chart/:patientId" element={only("doctor", <DoctorDentalChart />)} />
        <Route path="/doctor/patient/:patientId/timeline" element={only("doctor", <PatientTimeline />)} />
        {/* Staff Portal */}
        <Route path="/staff/login" element={<PageTransition><StaffLogin /></PageTransition>} />
        <Route path="/staff/dashboard" element={only("staff", <PageTransition><StaffDashboard /></PageTransition>)} />
        <Route path="/staff/appointments" element={only("staff", <PageTransition><StaffAppointmentScheduler /></PageTransition>)} />
        <Route path="/staff/status" element={only("staff", <PageTransition><StaffVisitStatus /></PageTransition>)} />
        <Route path="/staff/patients" element={only("staff", <PageTransition><StaffPatients /></PageTransition>)} />
        <Route path="/staff/patients/:id" element={only("staff", <PageTransition><StaffPatientDetail /></PageTransition>)} />
        <Route path="/staff/add-patient" element={only("staff", <PageTransition><StaffAddPatient /></PageTransition>)} />
        <Route path="/staff/live-tv" element={<LiveQueueTV />} />
        {/* Admin Portal */}
        <Route path="/admin/login" element={<PageTransition><AdminLogin /></PageTransition>} />
        <Route path="/admin/dashboard" element={only("admin", <PageTransition><AdminDashboard /></PageTransition>)} />
        <Route path="/admin/appointments" element={only("admin", <PageTransition><AdminAppointments /></PageTransition>)} />
        <Route path="/admin/patients" element={only("admin", <PageTransition><AdminPatients /></PageTransition>)} />
        <Route path="/admin/patients/:id" element={only("admin", <PageTransition><AdminPatientProfile /></PageTransition>)} />
        <Route path="/admin/doctors" element={only("admin", <PageTransition><AdminDoctors /></PageTransition>)} />
        <Route path="/admin/reports" element={only("admin", <PageTransition><AdminReports /></PageTransition>)} />
        <Route path="/admin/settings" element={only("admin", <PageTransition><AdminSettings /></PageTransition>)} />
        <Route path="/admin/credentials" element={only("admin", <PageTransition><AdminCredentials /></PageTransition>)} />
        {/* Pharmacist Portal */}
        <Route path="/pharmacist/login" element={<PharmacistLogin />} />
        <Route path="/pharmacist/dashboard" element={only("pharmacist", <PharmacistDashboard />)} />
        <Route path="/pharmacist/medicines" element={only("pharmacist", <PharmacistMedicines />)} />
        <Route path="/pharmacist/prescriptions" element={only("pharmacist", <PharmacistPrescriptions />)} />
        <Route path="/pharmacist/stock" element={only("pharmacist", <PharmacistStock />)} />
        <Route path="/pharmacist/notifications" element={only("pharmacist", <NotificationsPage layout={PharmacistLayout} />)} />
        {/* Portal Notifications */}
        <Route path="/admin/notifications" element={only("admin", <NotificationsPage layout={AdminLayout} />)} />
        <Route path="/doctor/notifications" element={only("doctor", <NotificationsPage layout={DoctorLayout} />)} />
        <Route path="/staff/notifications" element={only("staff", <NotificationsPage layout={StaffLayout} />)} />
        <Route path="/admin/follow-ups" element={only("admin", <FollowUps layout={AdminLayout} />)} />
        <Route path="/staff/follow-ups" element={only("staff", <FollowUps layout={StaffLayout} />)} />
        <Route path="/admin/day-closing" element={only("admin", <DayClosing layout={AdminLayout} />)} />
        <Route path="/staff/day-closing" element={only("staff", <DayClosing layout={StaffLayout} />)} />
        <Route path="/admin/price-list" element={only("admin", <AdminPriceList />)} />
        <Route path="/admin/activity" element={only("admin", <AdminActivity />)} />
        <Route path="/admin/leave" element={only("admin", <Leave layout={AdminLayout} />)} />
        <Route path="/staff/leave" element={only("staff", <Leave layout={StaffLayout} />)} />
        {/* Billing and website messages */}
        <Route path="/staff/billing" element={only("staff", <Billing layout={StaffLayout} />)} />
        <Route path="/admin/billing" element={only("admin", <Billing layout={AdminLayout} />)} />
        <Route path="/staff/messages" element={only("staff", <Messages layout={StaffLayout} />)} />
        <Route path="/admin/messages" element={only("admin", <Messages layout={AdminLayout} />)} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
    </Suspense>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <NotificationProvider>
            <ScrollToTop />
            <RouteProgressBar />
            <ErrorBoundary><AnimatedRoutes /></ErrorBoundary>
          </NotificationProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
