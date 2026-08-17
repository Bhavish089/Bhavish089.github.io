import { Component, signal, HostListener, AfterViewInit, ElementRef, HostBinding, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements AfterViewInit, OnInit {
  protected readonly title = signal('Bhavish089.github.io');
  isScrolled = false;

  // --- Theme & Color Management ---
  themes = ['light', 'dark', 'high-contrast'];
  currentThemeIndex = 0;
  colors = ['blue', 'green', 'purple', 'coral'];
  currentColor = 'blue';

  // --- Modal State ---
  selectedImage: string | null = null;

  @HostBinding('class') get themeClasses() {
    return `${this.themes[this.currentThemeIndex]} ${this.currentColor}`;
  }

  ngOnInit() {
    const randomIndex = Math.floor(Math.random() * this.colors.length);
    this.currentColor = this.colors[randomIndex];
  }

  cycleTheme() {
    this.currentThemeIndex = (this.currentThemeIndex + 1) % this.themes.length;
  }

  // --- Modal Functions ---
  openModal(imageSrc: string) {
    this.selectedImage = imageSrc;
    document.body.style.overflow = 'hidden'; 
  }

  closeModal() {
    this.selectedImage = null;
    document.body.style.overflow = ''; 
  }

  constructor(private el: ElementRef) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  ngAfterViewInit() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { 
      threshold: 0.1
    });
    
    const hiddenElements = this.el.nativeElement.querySelectorAll('.reveal');
    hiddenElements.forEach((el: HTMLElement) => observer.observe(el));
  }
}