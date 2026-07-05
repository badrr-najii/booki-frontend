// src/app/pages/salon-detail/salon-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SalonService } from '../../services/salon.service';
import { ServiceService } from '../../services/service.service';
import { EmployeeService } from '../../services/employee.service';
import { WorkingHoursService } from '../../services/working-hours.service';

@Component({
  selector: 'app-salon-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './salon-detail.component.html',
  styleUrl: './salon-detail.component.css'
})
export class SalonDetailComponent implements OnInit {
  salon: any = null;
  services: any[] = [];
  employees: any[] = [];
  workingHours: any[] = [];
  loading = true;
  error = '';
  salonId: string = '';

  constructor(
    private route: ActivatedRoute,
    private salonService: SalonService,
    private serviceService: ServiceService,
    private employeeService: EmployeeService,
    private workingHoursService: WorkingHoursService
  ) {}

  ngOnInit(): void {
    this.salonId = this.route.snapshot.paramMap.get('id') || '';
    if (this.salonId) {
      this.loadSalonDetails(this.salonId);
    }
  }

  loadSalonDetails(id: string): void {
    this.loading = true;
    
    // ✅ Charger le salon par ID (pas /create)
    this.salonService.getSalonById(id).subscribe({
      next: (data) => {
        this.salon = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement du salon';
        this.loading = false;
        console.error('❌ Erreur salon:', err);
      }
    });

    // ✅ Charger les services du salon
    this.serviceService.getServicesBySalon(id).subscribe({
      next: (data) => {
        this.services = data;
      },
      error: (err) => {
        console.error('❌ Erreur services:', err);
      }
    });

    // ✅ Charger les employés du salon
    this.employeeService.getEmployeesBySalon(id).subscribe({
      next: (data) => {
        this.employees = data;
      },
      error: (err) => {
        console.error('❌ Erreur employés:', err);
      }
    });

    // ✅ Charger les horaires du salon
    this.workingHoursService.getWorkingHoursBySalon(id).subscribe({
      next: (data) => {
        this.workingHours = data;
      },
      error: (err) => {
        console.error('❌ Erreur horaires:', err);
      }
    });
  }

  getDayName(day: number): string {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    return days[day];
  }

  formatTime(time: string): string {
    if (!time) return '-';
    return time.substring(0, 5);
  }
}