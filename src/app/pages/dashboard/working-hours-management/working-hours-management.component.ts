// src/app/pages/dashboard/working-hours-management/working-hours-management.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { WorkingHoursService } from '../../../services/working-hours.service';

@Component({
  selector: 'app-working-hours-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './working-hours-management.component.html',
  styleUrl: './working-hours-management.component.css'
})
export class WorkingHoursManagementComponent implements OnInit {
  salonId: string = '';
  workingHours: any[] = [];
  loading = true;
  error = '';
  
  days = [
    { value: 0, label: 'Dimanche' },
    { value: 1, label: 'Lundi' },
    { value: 2, label: 'Mardi' },
    { value: 3, label: 'Mercredi' },
    { value: 4, label: 'Jeudi' },
    { value: 5, label: 'Vendredi' },
    { value: 6, label: 'Samedi' }
  ];

  showForm = false;
  editMode = false;
  editingId: string | null = null;
  formData = {
    day: 1,
    openTime: '09:00',
    closeTime: '20:00',
    isClosed: false
  };

  constructor(
    private route: ActivatedRoute,
    private workingHoursService: WorkingHoursService
  ) {}

  ngOnInit(): void {
    this.salonId = this.route.snapshot.paramMap.get('salonId') || '';
    console.log('🔑 Salon ID from route:', this.salonId);
    
    if (this.salonId) {
      this.loadWorkingHours();
    } else {
      this.error = 'ID du salon non trouvé';
      this.loading = false;
    }
  }

  loadWorkingHours(): void {
    this.loading = true;
    this.workingHoursService.getWorkingHoursBySalon(this.salonId).subscribe({
      next: (data) => {
        this.workingHours = data;
        this.loading = false;
        this.checkMissingDays();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des horaires';
        this.loading = false;
        console.error(err);
      }
    });
  }

  checkMissingDays(): void {
    const existingDays = this.workingHours.map(h => h.day);
    const allDays = this.days.map(d => d.value);
    const missingDays = allDays.filter(d => !existingDays.includes(d));
    
    if (missingDays.length > 0) {
      console.log('Jours manquants :', missingDays);
    }
  }

  getDayLabel(dayValue: number): string {
    const day = this.days.find(d => d.value === dayValue);
    return day ? day.label : 'Inconnu';
  }

  formatTime(time: string): string {
    if (!time) return '-';
    return time.substring(0, 5);
  }

  openCreateForm(): void {
    this.showForm = true;
    this.editMode = false;
    this.editingId = null;
    this.formData = {
      day: 1,
      openTime: '09:00',
      closeTime: '20:00',
      isClosed: false
    };
  }

  openEditForm(hours: any): void {
    this.showForm = true;
    this.editMode = true;
    this.editingId = hours.id;
    this.formData = {
      day: hours.day,
      openTime: hours.openTime?.substring(0, 5) || '09:00',
      closeTime: hours.closeTime?.substring(0, 5) || '20:00',
      isClosed: hours.isClosed
    };
  }

  closeForm(): void {
    this.showForm = false;
    this.editMode = false;
    this.editingId = null;
  }

  submitForm(): void {
  if (!this.formData.openTime || !this.formData.closeTime) {
    this.error = 'Veuillez remplir tous les champs';
    return;
  }

  if (!this.salonId || this.salonId.length < 10) {
    this.error = 'ID du salon invalide';
    return;
  }

  this.error = '';
  this.loading = true;

  // ✅ S'assurer que day est un nombre (pas une chaîne)
  const payload = {
    salonId: this.salonId.trim(),
    day: Number(this.formData.day),  // ✅ Convertir en nombre
    openTime: `${this.formData.openTime}:00`,
    closeTime: `${this.formData.closeTime}:00`,
    isClosed: this.formData.isClosed
  };

  console.log('📤 Envoi des horaires :', JSON.stringify(payload, null, 2));

  if (this.editMode && this.editingId) {
    const updatePayload = {
      openTime: `${this.formData.openTime}:00`,
      closeTime: `${this.formData.closeTime}:00`,
      isClosed: this.formData.isClosed
    };
    this.workingHoursService.updateWorkingHours(this.editingId, updatePayload).subscribe({
      next: () => {
        this.loading = false;
        this.closeForm();
        this.loadWorkingHours();
      },
      error: (err) => {
        this.error = 'Erreur lors de la mise à jour';
        this.loading = false;
        console.error('❌ Erreur update:', err);
        if (err.error) console.error('Détails:', err.error);
      }
    });
  } else {
    this.workingHoursService.createWorkingHours(payload).subscribe({
      next: () => {
        this.loading = false;
        this.closeForm();
        this.loadWorkingHours();
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Erreur create:', err);
        
        // ✅ Afficher les erreurs de validation
        if (err.error?.errors) {
          const errorMessages = Object.values(err.error.errors).flat();
          this.error = errorMessages.join(' ');
        } else if (err.error?.error) {
          this.error = err.error.error;
        } else {
          this.error = 'Erreur lors de la création des horaires';
        }
        
        if (err.error) {
          console.error('Détails:', err.error);
        }
      }
    });
  }
}


  deleteWorkingHours(id: string): void {
    if (confirm('Supprimer ces horaires définitivement ?')) {
      this.workingHoursService.deleteWorkingHours(id).subscribe({
        next: () => {
          this.loadWorkingHours();
        },
        error: (err) => {
          this.error = 'Erreur lors de la suppression';
          console.error(err);
        }
      });
    }
  }

  toggleClosed(hours: any): void {
    const updated = { ...hours, isClosed: !hours.isClosed };
    this.workingHoursService.updateWorkingHours(hours.id, {
      openTime: hours.openTime,
      closeTime: hours.closeTime,
      isClosed: updated.isClosed
    }).subscribe({
      next: () => {
        this.loadWorkingHours();
      },
      error: (err) => console.error(err)
    });
  }

  isDayUsed(dayValue: number): boolean {
    return this.workingHours.some(h => h.day === dayValue);
  }

  getDayStatus(dayValue: number): string {
    const hours = this.workingHours.find(h => h.day === dayValue);
    if (!hours) return 'missing';
    return hours.isClosed ? 'closed' : 'open';
  }
}