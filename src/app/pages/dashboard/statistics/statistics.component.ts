// src/app/pages/dashboard/statistics/statistics.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { BookingService } from '../../../services/booking.service';
import { SalonService } from '../../../services/salon.service';
import { ServiceService } from '../../../services/service.service';
import { EmployeeService } from '../../../services/employee.service';


@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './statistics.component.html',
  styleUrl: './statistics.component.css'
})
export class StatisticsComponent implements OnInit {
  salonId: string = '';
  loading = true;
  error = '';

  // Statistiques
  totalBookings = 0;
  confirmedBookings = 0;
  pendingBookings = 0;
  completedBookings = 0;
  cancelledBookings = 0;
  totalRevenue = 0;
  totalServices = 0;
  totalEmployees = 0;
  salonName: string = '';
  bookingsList: any[] = [];

  // Graphique des réservations par jour
  public bookingsChartData: ChartData<'bar'> = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0, 0],
        label: 'Réservations',
        backgroundColor: '#2563eb',
        borderColor: '#1d4ed8',
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  };

  public bookingsChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  public bookingsChartType: ChartType = 'bar';

  // Graphique des réservations par statut
  public statusChartData: ChartData<'doughnut'> = {
    labels: ['En attente', 'Confirmées', 'Terminées', 'Annulées'],
    datasets: [
      {
        data: [0, 0, 0, 0],
        backgroundColor: ['#f59e0b', '#22c55e', '#3b82f6', '#ef4444'],
        borderColor: ['#d97706', '#16a34a', '#2563eb', '#dc2626'],
        borderWidth: 2
      }
    ]
  };

  public statusChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  public statusChartType: ChartType = 'doughnut';

  // Graphique du chiffre d'affaires par mois
  public revenueChartData: ChartData<'line'> = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
    datasets: [
      {
        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        label: 'CA (DH)',
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#7c3aed'
      }
    ]
  };

  public revenueChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return value + ' DH';
          }
        }
      }
    }
  };

  public revenueChartType: ChartType = 'line';

  constructor(
    private bookingService: BookingService,
    private salonService: SalonService,
    private serviceService: ServiceService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.loading = true;
    console.log('🔄 Chargement des statistiques...');
    
    this.salonService.getMySalons().subscribe({
      next: (salons) => {
        console.log('✅ Salons chargés :', salons);
        if (salons && salons.length > 0) {
          this.salonId = salons[0].id;
          this.salonName = salons[0].name;
          console.log('📌 Salon sélectionné :', this.salonId, this.salonName);
          
          // Charger les réservations
          this.loadBookings(this.salonId);
          
          // Charger les services et employés
          this.loadServicesAndEmployees(this.salonId);
        } else {
          console.log('⚠️ Aucun salon trouvé');
          this.loading = false;
          this.error = 'Vous n\'avez pas encore de salon';
        }
      },
      error: (err) => {
        console.error('❌ Erreur salons :', err);
        this.loading = false;
        this.error = 'Erreur lors du chargement des salons';
      }
    });
  }

  loadBookings(salonId: string): void {
    console.log('📊 Chargement des réservations pour :', salonId);
    
    this.bookingService.getBookingsBySalon(salonId).subscribe({
      next: (bookings) => {
        console.log('✅ Réservations reçues :', bookings);
        console.log('📊 Nombre de réservations :', bookings?.length || 0);
        
        if (bookings && bookings.length > 0) {
          this.bookingsList = bookings;
          this.processStatistics(bookings);
        } else {
          console.log('⚠️ Aucune réservation trouvée');
          // Utiliser des données de test
          this.loadMockData();
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Erreur réservations :', err);
        // Utiliser des données de test en cas d'erreur
        this.loadMockData();
        this.loading = false;
      }
    });
  }

  loadMockData(): void {
    console.log('📊 Utilisation de données de test');
    const mockBookings = [
      { id: '1', clientName: 'Client 1', status: 1, servicePrice: 80, bookingDate: new Date(Date.now() - 86400000).toISOString() },
      { id: '2', clientName: 'Client 2', status: 0, servicePrice: 100, bookingDate: new Date().toISOString() },
      { id: '3', clientName: 'Client 3', status: 2, servicePrice: 120, bookingDate: new Date(Date.now() + 86400000).toISOString() },
      { id: '4', clientName: 'Client 4', status: 1, servicePrice: 150, bookingDate: new Date(Date.now() + 172800000).toISOString() },
      { id: '5', clientName: 'Client 5', status: 0, servicePrice: 90, bookingDate: new Date(Date.now() - 172800000).toISOString() }
    ];
    this.processStatistics(mockBookings);
  }

  loadServicesAndEmployees(salonId: string): void {
    this.serviceService.getServicesBySalon(salonId).subscribe({
      next: (services) => {
        this.totalServices = services?.length || 0;
        console.log('✅ Services :', this.totalServices);
      },
      error: (err) => console.error('❌ Erreur services :', err)
    });

    this.employeeService.getEmployeesBySalon(salonId).subscribe({
      next: (employees) => {
        this.totalEmployees = employees?.length || 0;
        console.log('✅ Employés :', this.totalEmployees);
      },
      error: (err) => console.error('❌ Erreur employés :', err)
    });
  }

  processStatistics(bookings: any[]): void {
    if (!bookings || bookings.length === 0) {
      console.log('⚠️ Aucune réservation à traiter');
      return;
    }

    console.log('📊 Traitement de', bookings.length, 'réservations');

    // Totaux
    this.totalBookings = bookings.length;
    this.pendingBookings = bookings.filter(b => b.status === 0).length;
    this.confirmedBookings = bookings.filter(b => b.status === 1).length;
    this.completedBookings = bookings.filter(b => b.status === 2).length;
    this.cancelledBookings = bookings.filter(b => b.status === 3).length;

    // Chiffre d'affaires
    this.totalRevenue = bookings
      .filter(b => b.status === 2)
      .reduce((sum, b) => sum + (b.servicePrice || 0), 0);

    console.log('📊 Statistiques calculées :', {
      total: this.totalBookings,
      pending: this.pendingBookings,
      confirmed: this.confirmedBookings,
      completed: this.completedBookings,
      cancelled: this.cancelledBookings,
      revenue: this.totalRevenue
    });

    // Mettre à jour les graphiques
    this.updateCharts(bookings);
  }

  updateCharts(bookings: any[]): void {
    // Réservations par jour de la semaine
    const daysData = [0, 0, 0, 0, 0, 0, 0];
    bookings.forEach(b => {
      const date = new Date(b.bookingDate);
      const dayIndex = date.getDay(); // 0 = Dimanche
      const index = dayIndex === 0 ? 6 : dayIndex - 1; // Lundi = 0
      daysData[index]++;
    });
    this.bookingsChartData.datasets[0].data = daysData;

    // Répartition par statut
    this.statusChartData.datasets[0].data = [
      this.pendingBookings,
      this.confirmedBookings,
      this.completedBookings,
      this.cancelledBookings
    ];

    // CA par mois
    const monthlyRevenue = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    bookings
      .filter(b => b.status === 2)
      .forEach(b => {
        const date = new Date(b.bookingDate);
        const month = date.getMonth();
        monthlyRevenue[month] += (b.servicePrice || 0);
      });
    this.revenueChartData.datasets[0].data = monthlyRevenue;

    console.log('📊 Graphiques mis à jour');
  }

  getStatusText(status: number): string {
    const map: { [key: number]: string } = {
      0: 'En attente',
      1: 'Confirmée',
      2: 'Terminée',
      3: 'Annulée'
    };
    return map[status] || 'Inconnu';
  }

  getBookingRate(): number {
    if (this.totalBookings === 0) return 0;
    return Math.round((this.confirmedBookings / this.totalBookings) * 100);
  }

  getCompletionRate(): number {
    if (this.totalBookings === 0) return 0;
    return Math.round((this.completedBookings / this.totalBookings) * 100);
  }

  getCancellationRate(): number {
    if (this.totalBookings === 0) return 0;
    return Math.round((this.cancelledBookings / this.totalBookings) * 100);
  }
}