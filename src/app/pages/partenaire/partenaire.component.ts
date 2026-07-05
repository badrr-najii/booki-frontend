// src/app/pages/partenaire/partenaire.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';  // ✅ IMPORTANT

@Component({
  selector: 'app-partenaire',
  standalone: true,
  imports: [CommonModule, RouterModule],  // ✅ IMPORTANT
  templateUrl: './partenaire.component.html',
  styleUrl: './partenaire.component.css'
})
export class PartenaireComponent {
}