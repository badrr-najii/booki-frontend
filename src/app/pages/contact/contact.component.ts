// src/app/pages/contact/contact.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {
  contact = {
    name: '',
    email: '',
    message: ''
  };
  loading = false;
  success = '';
  error = '';

  constructor(private contactService: ContactService) {}

  onSubmit(): void {
    // ✅ Validation
    if (!this.contact.name || !this.contact.email || !this.contact.message) {
      this.error = '⚠️ Veuillez remplir tous les champs';
      this.success = '';
      return;
    }

    // ✅ Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.contact.email)) {
      this.error = '⚠️ Veuillez entrer un email valide';
      this.success = '';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.contactService.sendMessage(this.contact).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = '✅ Message envoyé avec succès ! Nous vous répondrons rapidement.';
        this.contact = { name: '', email: '', message: '' };
        console.log('✅ Message envoyé :', response);
        
        // ✅ Effacer le message de succès après 5 secondes
        setTimeout(() => {
          this.success = '';
        }, 5000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || '❌ Erreur lors de l\'envoi. Veuillez réessayer.';
        console.error('❌ Erreur :', err);
      }
    });
  }
}