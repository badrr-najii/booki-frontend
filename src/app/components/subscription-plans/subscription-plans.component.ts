// src/app/components/subscription-plans/subscription-plans.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubscriptionService } from '../../services/subscription.service';
import { SalonService } from '../../services/salon.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-subscription-plans',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './subscription-plans.component.html',
  styleUrl: './subscription-plans.component.css'
})
export class SubscriptionPlansComponent implements OnInit {
  plans: any[] = [];
  currentPlan: string = '';
  selectedSalonId: string = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private subscriptionService: SubscriptionService,
    private salonService: SalonService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadSalonAndPlans();
  }

  loadSalonAndPlans(): void {
    this.loading = true;
    this.error = '';
    this.success = '';

    // Récupérer les salons du propriétaire
    this.salonService.getMySalons().subscribe({
      next: (salons) => {
        if (salons && salons.length > 0) {
          // Prendre le premier salon (ou on peut laisser l'utilisateur choisir)
          this.selectedSalonId = salons[0].id;
          this.loadPlans();
        } else {
          this.error = 'Vous n\'avez pas encore de salon. Créez un salon pour souscrire à un abonnement.';
          this.loading = false;
        }
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des salons';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadPlans(): void {
    this.subscriptionService.getPlans().subscribe({
      next: (plans) => {
        this.plans = plans;
        this.loadCurrentSubscription();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des plans';
        this.loading = false;
        console.error(err);
      }
    });
  }

  loadCurrentSubscription(): void {
    this.subscriptionService.getCurrentSubscription(this.selectedSalonId).subscribe({
      next: (subscription) => {
        if (subscription && subscription.plan) {
          this.currentPlan = subscription.plan;
        } else {
          this.currentPlan = 'Free';
        }
        this.loading = false;
      },
      error: (err) => {
        // Si pas d'abonnement, on considère Free
        this.currentPlan = 'Free';
        this.loading = false;
        console.warn('Aucun abonnement trouvé, plan Free par défaut', err);
      }
    });
  }

  selectPlan(plan: any): void {
    if (plan.plan === this.currentPlan) {
      this.error = 'Vous êtes déjà sur ce plan.';
      return;
    }

    if (confirm(`Voulez-vous passer au plan ${plan.name} ?`)) {
      this.loading = true;
      this.error = '';
      this.success = '';

      this.subscriptionService.upgradePlan(this.selectedSalonId, plan.plan).subscribe({
        next: () => {
          this.loading = false;
          this.success = `✅ Vous êtes maintenant sur le plan ${plan.name} !`;
          this.currentPlan = plan.plan;
          // Recharger les plans pour mettre à jour l'affichage
          this.loadPlans();
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.error || 'Erreur lors de la mise à niveau';
          console.error(err);
        }
      });
    }
  }

  cancelSubscription(): void {
    if (this.currentPlan === 'Free') {
      this.error = 'Vous êtes déjà sur le plan gratuit.';
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir annuler votre abonnement ? Vous passerez au plan gratuit.')) {
      this.loading = true;
      this.error = '';
      this.success = '';

      this.subscriptionService.cancelSubscription(this.selectedSalonId).subscribe({
        next: () => {
          this.loading = false;
          this.success = '✅ Abonnement annulé. Vous êtes passé au plan gratuit.';
          this.currentPlan = 'Free';
          this.loadPlans();
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.error || 'Erreur lors de l\'annulation';
          console.error(err);
        }
      });
    }
  }

  isActionDisabled(): boolean {
    return this.loading;
  }
}