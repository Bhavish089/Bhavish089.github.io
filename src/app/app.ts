import { Component, signal, HostListener, AfterViewInit, ElementRef, HostBinding, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms'; // <-- Required for the comment form
import { createClient, SupabaseClient } from '@supabase/supabase-js'; 

const supabaseUrl = 'https://uurtlvwmojulxvtxgcxa.supabase.co';
const supabaseKey = 'sb_publishable_NMnsXPW3b39K5EQXtxGL4A_j7ihbrf-';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule], 
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements AfterViewInit, OnInit {
  protected readonly title = signal('Portfolio - Bhavish Agrawal');
  isScrolled = false;

  // --- Theme & Color Management ---
  themes = ['light', 'dark', 'high-contrast'];
  currentThemeIndex = 0;
  colors = ['blue', 'green', 'purple', 'coral'];
  currentColor = 'blue';

  // --- Modal State ---
  selectedImage: string | null = null;

  // --- Supabase State ---
  private supabase: SupabaseClient;
  comments: any[] = [];
  newComment = { name: '', content: '' };
  isSubmitting = false;

  @HostBinding('class') get themeClasses() {
    return `${this.themes[this.currentThemeIndex]} ${this.currentColor}`;
  }

  constructor(private el: ElementRef) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async ngOnInit() {
    const randomIndex = Math.floor(Math.random() * this.colors.length);
    this.currentColor = this.colors[randomIndex];

    // Fetch comments the moment the page loads
    await this.fetchComments();
  }

  // --- Supabase Logic ---
  async fetchComments() {
    const { data, error } = await this.supabase
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false }); // Show newest comments at the top

    if (error) {
      console.error('Error fetching comments:', error);
    } else {
      this.comments = data || [];
    }
  }

  async submitComment() {
    // Prevent empty submissions
    if (!this.newComment.name || !this.newComment.content) return;

    this.isSubmitting = true;

    // Send data to Supabase
    const { error } = await this.supabase
      .from('comments')
      .insert([{ name: this.newComment.name, content: this.newComment.content }]);

    if (error) {
      console.error('Error submitting comment:', error);
      alert('Failed to submit comment. Please try again.');
    } else {
      // Clear the form and refresh the feed
      this.newComment = { name: '', content: '' };
      await this.fetchComments();
    }
    
    this.isSubmitting = false;
  }

  cycleTheme() {
    this.currentThemeIndex = (this.currentThemeIndex + 1) % this.themes.length;
  }

  openModal(imageSrc: string) {
    this.selectedImage = imageSrc;
    document.body.style.overflow = 'hidden'; 
  }

  closeModal() {
    this.selectedImage = null;
    document.body.style.overflow = ''; 
  }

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