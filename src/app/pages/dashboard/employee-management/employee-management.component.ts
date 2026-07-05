// src/app/pages/dashboard/employee-management/employee-management.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EmployeeService } from '../../../services/employee.service';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './employee-management.component.html',
  styleUrl: './employee-management.component.css'
})
export class EmployeeManagementComponent implements OnInit {
  salonId: string = '';
  employees: any[] = [];
  loading = true;
  error = '';
  
  // Formulaire
  showForm = false;
  editMode = false;
  editingId: string | null = null;
  formData = {
    fullName: '',
    phoneNumber: '',
    specialty: '',
    isActive: true
  };

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.salonId = this.route.snapshot.paramMap.get('salonId') || '';
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getEmployeesBySalon(this.salonId).subscribe({
      next: (data) => {
        this.employees = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des employés';
        this.loading = false;
        console.error(err);
      }
    });
  }

  openCreateForm(): void {
    this.showForm = true;
    this.editMode = false;
    this.editingId = null;
    this.formData = {
      fullName: '',
      phoneNumber: '',
      specialty: '',
      isActive: true
    };
  }

  openEditForm(employee: any): void {
    this.showForm = true;
    this.editMode = true;
    this.editingId = employee.id;
    this.formData = {
      fullName: employee.fullName,
      phoneNumber: employee.phoneNumber || '',
      specialty: employee.specialty || '',
      isActive: employee.isActive
    };
  }

  closeForm(): void {
    this.showForm = false;
    this.editMode = false;
    this.editingId = null;
  }

  submitForm(): void {
    if (!this.formData.fullName) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    this.error = '';
    this.loading = true;

    if (this.editMode && this.editingId) {
      // Update
      this.employeeService.updateEmployee(this.editingId, this.formData).subscribe({
        next: () => {
          this.loading = false;
          this.closeForm();
          this.loadEmployees();
        },
        error: (err) => {
          this.error = 'Erreur lors de la mise à jour';
          this.loading = false;
          console.error(err);
        }
      });
    } else {
      // Create
      const payload = {
        salonId: this.salonId,
        ...this.formData
      };
      this.employeeService.createEmployee(payload).subscribe({
        next: () => {
          this.loading = false;
          this.closeForm();
          this.loadEmployees();
        },
        error: (err) => {
          this.error = 'Erreur lors de la création';
          this.loading = false;
          console.error(err);
        }
      });
    }
  }

  deleteEmployee(id: string): void {
    if (confirm('Supprimer cet employé définitivement ?')) {
      this.employeeService.deleteEmployee(id).subscribe({
        next: () => {
          this.loadEmployees();
        },
        error: (err) => {
          this.error = 'Erreur lors de la suppression';
          console.error(err);
        }
      });
    }
  }

  toggleActive(employee: any): void {
    const updated = { ...employee, isActive: !employee.isActive };
    this.employeeService.updateEmployee(employee.id, updated).subscribe({
      next: () => {
        this.loadEmployees();
      },
      error: (err) => console.error(err)
    });
  }
}