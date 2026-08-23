import { Component, signal, HostListener, AfterViewInit, ElementRef, HostBinding, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { createClient, SupabaseClient } from '@supabase/supabase-js'; 

const supabaseUrl = 'https://uurtlvwmojulxvtxgcxa.supabase.co';
const supabaseKey = 'sb_publishable_NMnsXPW3b39K5EQXtxGL4A_j7ihbrf-';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule], 
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements AfterViewInit, OnInit, OnDestroy {
  protected readonly title = signal('Bhavish089.github.io');
  isScrolled = false;

  // --- Theme & Color Management ---
  themes = ['light', 'dark', 'high-contrast'];
  currentThemeIndex = 0;
  colors = [
    'blue', 'green' , 'coral', 'teal', 'orange', 
    'cyan', 'amber', 'lime', 'indigo', 'rose', 'fuchsia', 'emerald', 
    'sky', 'violet', 'ruby', 'crimson', 'mint', 'gold', 'aqua'
  ];  
  currentColor = 'blue';

  // --- Modal & Form State ---
  selectedImage: string | null = null;
  private supabase: SupabaseClient;
  comments: any[] = [];
  newComment = { name: '', content: '' };
  isSubmitting = false;

  // --- Particle Animation State ---
  private animationFrameId: number = 0;

  @HostBinding('class') get themeClasses() {
    return `${this.themes[this.currentThemeIndex]} ${this.currentColor}`;
  }

  constructor(private el: ElementRef) {
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async ngOnInit() {
    const randomIndex = Math.floor(Math.random() * this.colors.length);
    this.currentColor = this.colors[randomIndex];
    await this.fetchComments();
  }

  // --- Supabase Logic ---
  async fetchComments() {
    const { data, error } = await this.supabase
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false }); 

    if (error) {
      console.error('Error fetching comments:', error);
    } else {
      this.comments = data || [];
    }
  }

  async submitComment() {
    if (!this.newComment.name || !this.newComment.content) return;
    this.isSubmitting = true;

    const { error } = await this.supabase
      .from('comments')
      .insert([{ name: this.newComment.name, content: this.newComment.content }]);

    if (error) {
      console.error('Error submitting comment:', error);
      alert('Failed to submit comment. Please try again.');
    } else {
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

  // --- Initialization & Animations ---
  ngAfterViewInit() {
    // 1. Scroll Reveal Observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Optional: Keep elements visible after scrolling past them
          observer.unobserve(entry.target); 
        }
      });
    }, { 
      threshold: 0.1 
    });
    
    const hiddenElements = this.el.nativeElement.querySelectorAll('.reveal');
    hiddenElements.forEach((el: HTMLElement) => observer.observe(el));

    // 2. Start Particle Node Network
    this.initParticleNetwork();
  }

  initParticleNetwork() {
    const canvas = document.getElementById('particle-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particlesArray: any[] = [];
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', resizeCanvas);

    class Particle {
      x: number; y: number; directionX: number; directionY: number; size: number;
      constructor(x: number, y: number, directionX: number, directionY: number, size: number) {
        this.x = x; this.y = y; this.directionX = directionX; this.directionY = directionY; this.size = size;
      }
      draw(dotColor: string) {
        if(!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }
      update(dotColor: string) {
        if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
        if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw(dotColor);
      }
    }

    const initParticles = () => {
      particlesArray = [];
      const numberOfParticles = (canvas.width * canvas.height) / 12000; 
      for (let i = 0; i < numberOfParticles; i++) {
        const size = (Math.random() * 3) + 1;
        const x = (Math.random() * ((window.innerWidth - size * 2) - (size * 2)) + size * 2);
        const y = (Math.random() * ((window.innerHeight - size * 2) - (size * 2)) + size * 2);
        const directionX = (Math.random() * 2) - 1;
        const directionY = (Math.random() * 2) - 1;
        particlesArray.push(new Particle(x, y, directionX, directionY, size));
      }
    }

    const connectNodes = (rgbColor: string) => {
      let opacityValue = 1;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
            + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
          
          if (distance < (canvas.width / 7) * (canvas.height / 7)) {
            opacityValue = 1 - (distance / 20000);
            if(!ctx) return;
            ctx.strokeStyle = `rgba(${rgbColor}, ${opacityValue})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      
      // THE FIX: Target this element for colors, and only check once per frame to prevent lag!
      const elStyle = getComputedStyle(this.el.nativeElement);
      const dotColor = elStyle.getPropertyValue('--b').trim() || '#888';
      const rgbColor = elStyle.getPropertyValue('--e-rgb').trim() || '150, 150, 150';

      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update(dotColor);
      }
      connectNodes(rgbColor);
    }

    resizeCanvas();
    animate();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationFrameId);
  }

  // --- SECURITY LOCKDOWN ---

  // 1. Disable Right-Click (Context Menu)
  @HostListener('document:contextmenu', ['$event'])
  onContextMenu(event: MouseEvent) {
    event.preventDefault();
  }

  // 2. Disable Copy, Cut, and Paste actions
  @HostListener('document:copy', ['$event'])
  @HostListener('document:cut', ['$event'])
  @HostListener('document:paste', ['$event'])
  onClipboardAction(event: ClipboardEvent) {
    event.preventDefault();
  }

  // 3. Disable DevTools Keyboard Shortcuts
  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Block F12
    if (event.key === 'F12') {
      event.preventDefault();
    }
    
    // Block Ctrl+Shift+I / Cmd+Option+I (Inspect)
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'I' || event.key === 'i')) {
      event.preventDefault();
    }
    
    // Block Ctrl+Shift+J / Cmd+Option+J (Console)
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'J' || event.key === 'j')) {
      event.preventDefault();
    }
    
    // Block Ctrl+U / Cmd+Option+U (View Source)
    if ((event.ctrlKey || event.metaKey) && (event.key === 'U' || event.key === 'u')) {
      event.preventDefault();
    }
    
    // Block Ctrl+S / Cmd+S (Save Page)
    if ((event.ctrlKey || event.metaKey) && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
    }
    
    // Block Ctrl+C / Cmd+C (Copy - as a backup to the clipboard listener)
    if ((event.ctrlKey || event.metaKey) && (event.key === 'C' || event.key === 'c')) {
      event.preventDefault();
    }
  }
}