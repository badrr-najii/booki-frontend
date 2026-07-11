// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { SalonDetailComponent } from './pages/salon-detail/salon-detail.component';
import { BookingComponent } from './pages/booking/booking.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { BookingManagementComponent } from './pages/dashboard/booking-management/booking-management.component';
import { ServiceManagementComponent } from './pages/dashboard/service-management/service-management.component';
import { EmployeeManagementComponent } from './pages/dashboard/employee-management/employee-management.component';
import { WorkingHoursManagementComponent } from './pages/dashboard/working-hours-management/working-hours-management.component';
import { StatisticsComponent } from './pages/dashboard/statistics/statistics.component';
import { CreateSalonComponent } from './pages/create-salon/create-salon.component';
import { PartenaireComponent } from './pages/partenaire/partenaire.component';
import { SalonsComponent } from './pages/salons/salons.component';
import { AboutComponent } from './pages/about/about.component';
import { ContactComponent } from './pages/contact/contact.component';
import { AuthGuard } from './guards/auth.guard';
import { PaymentSuccessComponent } from './pages/payment-success/payment-success.component'; 
import { ConfirmEmailComponent } from './pages/confirm-email/confirm-email.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { ForgotPasswordComponent } from './pages/auth/forgot-password/forgot-password.component';
import { SubscriptionPlansComponent } from './components/subscription-plans/subscription-plans.component';
import { NotificationComponent } from './components/notification/notification.component';


export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'salon/create', component: CreateSalonComponent },
  { path: 'salon/:id', component: SalonDetailComponent },
  { path: 'booking/:id', component: BookingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard],},
   { path: 'notifications', component: NotificationComponent, canActivate: [AuthGuard] },
   { path: 'subscription', component: SubscriptionPlansComponent, canActivate: [AuthGuard] },
  { 
    path: 'dashboard/salon/:salonId/bookings', 
    component: BookingManagementComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'dashboard/salon/:salonId/services', 
    component: ServiceManagementComponent 
  },
  { 
    path: 'dashboard/salon/:salonId/employees', 
    component: EmployeeManagementComponent 
  },
  { 
    path: 'dashboard/salon/:salonId/hours', 
    component: WorkingHoursManagementComponent 
  },
  { 
    path: 'dashboard/statistics', 
    component: StatisticsComponent 
  },
  { path: 'salons', component: SalonsComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'partenaire', component: PartenaireComponent },
  { path: 'payment-success', component: PaymentSuccessComponent },
  { path: 'payment-cancel', redirectTo: '' },
   { path: 'confirm-email', component: ConfirmEmailComponent },
    { path: 'reset-password', component: ResetPasswordComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: '**', redirectTo: '' }
   
];