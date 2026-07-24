import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SubscriptionService } from '../../services/subscription.service';
import { SalonService } from '../../services/salon.service';

const PLAN_ENUM_MAP: { [key: number]: string } = {
  0: 'Free',
  1: 'Trial',
  2: 'Basic',
  3: 'Pro',
  4: 'Premium'
};

const PLAN_NAME_TO_VALUE: { [key: string]: number } = {
  'Free': 0,
  'Trial': 1,
  'Basic': 2,
  'Pro': 3,
  'Premium': 4
};

@Component({
  selector: 'app-subscription-plans',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './subscription-plans.component.html',
  styleUrl: './subscription-plans.component.css'
})
export class SubscriptionPlansComponent implements OnInit {
  plans: any[] = [];
  currentPlan: string = 'Free'; // valeur par défaut
  selectedSalonId: string = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private subscriptionService: SubscriptionService,
    private salonService: SalonService,
  ) {}

  ngOnInit(): void {
    this.loadSalonAndPlans();
  }

  loadSalonAndPlans(): void {
    this.loading = true;
    this.salonService.getMySalons().subscribe({
      next: (salons) => {
        if (salons && salons.length > 0) {
          this.selectedSalonId = salons[0].id;
          this.loadPlans();
        } else {
          this.error = 'Vous n\'avez pas encore de salon.';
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
      console.log('Plans reçus :', plans);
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
    if (!this.selectedSalonId) return;
    this.subscriptionService.getCurrentSubscription(this.selectedSalonId).subscribe({
      next: (sub) => {
        this.currentPlan = sub?.planName || 'Free';
        this.loading = false;
      },
      error: (err) => {
        if (err.status === 404) {
          this.currentPlan = 'Free';
        } else {
          this.error = 'Erreur lors du chargement de l\'abonnement';
          console.error(err);
        }
        this.loading = false;
      }
    });
  }

  private getPlanValue(planId: string | number): number {
    if (typeof planId === 'number') {
      return planId;
    }
    // si c'est une string, on utilise la map
    return PLAN_NAME_TO_VALUE[planId] ?? -1;
  }

  isPlanUpgradeable(plan: any): boolean {
    const planId = plan.plan || plan.planName;
    if (!planId) return false;
    const chosenValue = this.getPlanValue(planId);
    const currentValue = this.getPlanValue(this.currentPlan);
    return chosenValue > currentValue;
  }

  selectPlan(plan: any): void {
    const planId = plan.plan || plan.planName;
    if (!planId) {
      this.error = 'Plan invalide';
      return;
    }

    // 🔒 Vérification du niveau (empêcher les downgrades)
    const chosenValue = this.getPlanValue(planId);
    const currentValue = this.getPlanValue(this.currentPlan);
    if (chosenValue <= currentValue) {
      this.error = '❌ Vous ne pouvez pas passer à un plan inférieur. Annulez d\'abord votre abonnement, puis choisissez un nouveau plan.';
      return;
    }

    // Confirmation
    if (confirm(`Voulez-vous passer au plan ${plan.name} ?`)) {
      this.loading = true;
      this.error = '';
      this.success = '';

      this.subscriptionService.upgradePlan(this.selectedSalonId, String(planId)).subscribe({
        next: () => {
          this.loading = false;
          this.success = `✅ Vous êtes maintenant sur le plan ${plan.name} !`;
          this.currentPlan = String(planId);
          this.loadPlans();
        },
        error: (err) => {
          this.loading = false;
          console.error('❌ Erreur détaillée :', err.error);
          this.error = err.error?.error || err.error?.title || 'Erreur lors de la mise à niveau';
        }
      });
    }
  }

  cancelSubscription(): void {
    if (this.currentPlan === 'Free') {
      this.error = 'Vous êtes déjà sur le plan gratuit.';
      return;
    }
    if (confirm('Annuler votre abonnement ?')) {
      this.loading = true;
      this.subscriptionService.cancelSubscription(this.selectedSalonId).subscribe({
        next: () => {
          this.loading = false;
          this.success = '✅ Abonnement annulé. Retour au plan gratuit.';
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