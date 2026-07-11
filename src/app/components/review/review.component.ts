// src/app/components/review/review.component.ts
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css'
})
export class ReviewComponent implements OnInit {
  @Input() salonId!: string;
  reviews: any[] = [];
  stats: any = null;
  loading = false;
  canReview = true; // à gérer selon l'état de connexion et réservation

  newReview = { rating: 0, comment: '' };

  constructor(private reviewService: ReviewService) {}

  ngOnInit(): void {
    if (this.salonId) {
      this.loadReviews();
    }
  }

  loadReviews(): void {
    this.loading = true;
    this.reviewService.getReviewsBySalon(this.salonId).subscribe({
      next: (data) => {
        this.reviews = data;
        this.loading = false;
        this.loadStats();
      },
      error: (err) => {
        console.error('Erreur chargement avis:', err);
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.reviewService.getReviewStats(this.salonId).subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (err) => console.error('Erreur stats avis:', err)
    });
  }

  submitReview(): void {
    if (!this.newReview.rating || !this.newReview.comment) {
      alert('Veuillez donner une note et un commentaire.');
      return;
    }

    const payload = {
      salonId: this.salonId,
      rating: this.newReview.rating,
      comment: this.newReview.comment
    };

    this.reviewService.createReview(payload).subscribe({
      next: () => {
        this.newReview = { rating: 0, comment: '' };
        this.loadReviews(); // recharge la liste et les stats
      },
      error: (err) => {
        console.error('Erreur envoi avis:', err);
        alert('Erreur lors de l\'envoi de l\'avis.');
      }
    });
  }
}