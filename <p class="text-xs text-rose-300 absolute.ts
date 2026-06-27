<p class="text-xs text-rose-300 absolute top-2 left-2 opacity-40 font-mono">love-me works!</p>

<div class="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#f3f4f6] overflow-x-hidden font-sans select-none p-4">
  
  <canvas #threeCanvas [class.hidden]="stage() === 'asking'" class="absolute inset-0 w-full h-full pointer-events-none z-0"></canvas>

  @if (stage() === 'asking') {
    <div class="z-10 flex flex-col items-center w-full max-w-2xl text-center px-4">
      
      <div class="w-48 h-48 mb-6 flex items-center justify-center overflow-hidden">
        <img 
          src="https://media.tenor.com/6uHiHBHG22wAAAAm/peach-and-goma.webp" 
          alt="Cute Animation" 
          class="w-full h-full object-contain" />
      </div>

      <h1 class="text-4xl sm:text-5xl font-bold text-[#b91c1c] mb-12 tracking-tight transition-all duration-300">
        {{ questionText() }}
      </h1>

      <div class="flex flex-row items-center justify-center gap-10 min-h-[240px] w-full max-w-xl px-4">
        
        <div class="flex items-center justify-center">
          <button 
            (click)="onYesClick()"
            [style.transform]="'scale(' + yesScale() + ')'"
            class="yes-btn w-40 h-24 sm:w-48 sm:h-28 bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 hover:from-emerald-500 hover:to-teal-700 text-white font-extrabold text-3xl sm:text-4xl rounded-3xl shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/50 hover:-translate-y-2 transition-all duration-300 ease-out active:scale-95 z-20 tracking-wide uppercase flex items-center justify-center border-b-4 border-emerald-700 hover:border-emerald-800">
            YES ❤️
          </button>
        </div>

        <div class="flex items-center justify-center">
          <button 
            (click)="onNoClick()"
            class="no-btn w-36 h-20 sm:w-40 sm:h-24 bg-gradient-to-br from-rose-400 via-rose-500 to-pink-600 hover:from-rose-500 hover:to-pink-700 text-white font-extrabold text-2xl sm:text-3xl rounded-3xl shadow-lg shadow-rose-500/20 hover:shadow-rose-500/40 hover:-translate-y-1 transition-all duration-300 active:scale-95 z-10 tracking-wide uppercase flex items-center justify-center border-b-4 border-rose-700 hover:border-rose-800">
            NO
          </button>
        </div>

      </div>
    </div>

    @for (txt of tryAgainTexts(); track txt.id) {
      <div 
        [style.left.%]="txt.x" 
        [style.top.%]="txt.y"
        [style.transform]="'scale(' + txt.scale + ')'"
        class="absolute pointer-events-none font-bold text-rose-500 bg-white/95 px-5 py-2.5 rounded-xl shadow-md text-base border border-rose-100 animate-fade-in-up z-0 backdrop-blur-sm">
        Try again! ✨
      </div>
    }
  }

  @if (stage() === 'accepted' || stage() === 'opened') {
    <div class="z-10 flex flex-col items-center w-full max-w-md px-4">
      
      @if (stage() === 'accepted') {
        <p class="text-rose-500 font-bold mb-8 text-xl animate-pulse tracking-wide text-center">
          Tap the envelope to open it 💌
        </p>
      }

      <div 
        (click)="openLetter()"
        class="envelope-wrapper relative w-80 h-56 sm:w-96 sm:h-60 cursor-pointer preserve-3d"
        [class.pointer-events-none]="stage() === 'opened'">
        
        <div class="letter-paper absolute left-2 right-2 bottom-4 h-48 sm:h-52 bg-white rounded-2xl shadow-2xl py-8 px-6 flex flex-col items-center justify-center border-2 border-rose-100 transform translate-y-0 z-10">
          <p class="font-serif text-2xl sm:text-3xl font-bold text-rose-600 text-center leading-relaxed whitespace-nowrap">
            "Okay, I win.
          </p>
          <p class="font-serif text-2xl sm:text-3xl font-bold text-rose-600 text-center leading-relaxed mt-2 whitespace-nowrap">
            I love you too! ❤️"
          </p>
          <span class="text-sm sm:text-base text-rose-400 mt-6 font-mono block tracking-wider">- Your future husband</span>
        </div>

        <div class="envelope-body absolute inset-0 w-full h-full bg-rose-300 rounded-b-xl shadow-2xl pointer-events-none">
          <div class="absolute inset-0 bg-gradient-to-tr from-rose-400 to-rose-300 clip-envelope-left z-15 rounded-bl-xl"></div>
          <div class="absolute inset-0 bg-gradient-to-tl from-rose-400 to-rose-300 clip-envelope-right z-15 rounded-br-xl"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-rose-400 to-rose-300/80 clip-envelope-bottom z-15 rounded-b-xl"></div>
        </div>

        <div class="envelope-flap absolute top-0 left-0 w-full h-32 bg-rose-300 clip-envelope-top origin-top z-25 pointer-events-none"></div>
      </div>

    </div>
  }

</div>
import { Component, ElementRef, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import * as THREE from 'three';

interface TryAgainText {
  id: number;
  x: number;
  y: number;
  scale: number;
}

@Component({
  selector: 'app-love-me',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './love-me.component.html',
  styleUrls: ['./love-me.component.css']
})
export class LoveMeComponent implements OnInit {
  @ViewChild('threeCanvas', { static: false }) threeCanvas!: ElementRef<HTMLCanvasElement>;

  stage = signal<'asking' | 'accepted' | 'opened'>('asking');
  questionText = signal<'Do you love me? 💔' | 'Wait... are you sure? 🥺'>('Do you love me? 💔');
  yesScale = signal<number>(1);
  tryAgainTexts = signal<TryAgainText[]>([]);
  
  private clickCount = 0;
  private tryAgainIdCounter = 0;

  // Three.js Variables
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private heartsParticleSystem!: THREE.Points;

  ngOnInit() {
    // Component Initialized
  }

 
  onNoClick() {
    this.clickCount++;
    
    if (this.clickCount >= 2) {
      this.questionText.set('Wait... are you sure? 🥺');
    }

    this.yes
    