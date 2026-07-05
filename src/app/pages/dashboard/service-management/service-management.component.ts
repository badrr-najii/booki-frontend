// src/app/pages/dashboard/service-management/service-management.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ServiceService } from '../../../services/service.service';

@Component({
  selector: 'app-service-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './service-management.component.html',
  styleUrl: './service-management.component.css'
})
export class ServiceManagementComponent implements OnInit {
  salonId: string = '';
  services: any[] = [];
  loading = true;
  error = '';
  
  // Formulaire
  showForm = false;
  editMode = false;
  editingId: string | null = null;
  formData = {
    name: '',
    price: 0,
    durationMinutes: 30,
    description: '',
    isActive: true
  };

  constructor(
    private route: ActivatedRoute,
    private serviceService: ServiceService
  ) {}

  ngOnInit(): void {
    this.salonId = this.route.snapshot.paramMap.get('salonId') || '';
    this.loadServices();
  }

  loadServices(): void {
    this.loading = true;
    this.serviceService.getServicesBySalon(this.salonId).subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des services';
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
      name: '',
      price: 0,
      durationMinutes: 30,
      description: '',
      isActive: true
    };
  }

  openEditForm(service: any): void {
    this.showForm = true;
    this.editMode = true;
    this.editingId = service.id;
    this.formData = {
      name: service.name,
      price: service.price,
      durationMinutes: service.durationMinutes,
      description: service.description || '',
      isActive: service.isActive
    };
  }

  closeForm(): void {
    this.showForm = false;
    this.editMode = false;
    this.editingId = null;
  }

  submitForm(): void {
    if (!this.formData.name || this.formData.price <= 0 || this.formData.durationMinutes <= 0) {
      this.error = 'Veuillez remplir tous les champs correctement';
      return;
    }

    this.error = '';
    this.loading = true;

    const payload = {
      salonId: this.salonId,
      ...this.formData
    };

    if (this.editMode && this.editingId) {
      // Update
      this.serviceService.updateService(this.editingId, this.formData).subscribe({
        next: () => {
          this.loading = false;
          this.closeForm();
          this.loadServices();
        },
        error: (err) => {
          this.error = 'Erreur lors de la mise à jour';
          this.loading = false;
          console.error(err);
        }
      });
    } else {
      // Create
      this.serviceService.createService(payload).subscribe({
        next: () => {
          this.loading = false;
          this.closeForm();
          this.loadServices();
        },
        error: (err) => {
          this.error = 'Erreur lors de la création';
          this.loading = false;
          console.error(err);
        }
      });
    }
  }

  deleteService(id: string): void {
    if (confirm('Supprimer ce service définitivement ?')) {
      this.serviceService.deleteService(id).subscribe({
        next: () => {
          this.loadServices();
        },
        error: (err) => {
          this.error = 'Erreur lors de la suppression';
          console.error(err);
        }
      });
    }
  }

  toggleActive(service: any): void {
    const updated = { ...service, isActive: !service.isActive };
    this.serviceService.updateService(service.id, updated).subscribe({
      next: () => {
        this.loadServices();
      },
      error: (err) => console.error(err)
    });
  }
}