/**
 * SHADOW MONARCH - Premium Interactive Website
 * Cinematic UI/UX with GSAP, Canvas, and Three.js effects
 */

// ========================================
// GLOBAL CONFIGURATION
// ========================================
const CONFIG = {
    colors: {
        blue: '#00b0ff',
        purple: '#7c4dff',
        cyan: '#00e5ff',
        gold: '#ffd700'
    },
    animation: {
        duration: 0.8,
        ease: 'power3.out'
    },
    particles: {
        count: 100,
        connectionDistance: 100,
        mouseDistance: 150
    }
};

// ========================================
// LOADING SCREEN
// ========================================
class LoadingScreen {
    constructor() {
        this.screen = document.getElementById('loading-screen');
        this.bar = document.querySelector('.loading-bar');
        this.percentage = document.querySelector('.loading-percentage');
        this.progress = 0;
        this.init();
    }

    init() {
        this.animateLoading();
    }

    animateLoading() {
        const interval = setInterval(() => {
            this.progress += Math.random() * 15;
            if (this.progress >= 100) {
                this.progress = 100;
                clearInterval(interval);
                setTimeout(() => this.hide(), 500);
            }
            this.updateProgress();
        }, 150);
    }

    updateProgress() {
        const current = Math.floor(this.progress);
        this.bar.style.width = `${current}%`;
        this.percentage.textContent = `${current}%`;
    }

    hide() {
        this.screen.classList.add('hidden');
        document.body.style.overflow = 'auto';
        setTimeout(() => {
            this.screen.style.display = 'none';
            window.dispatchEvent(new Event('loadingComplete'));
        }, 800);
    }
}

// ========================================
// CUSTOM CURSOR
// ========================================
class CustomCursor {
    constructor() {
        this.cursor = document.getElementById('cursor-glow');
        this.trail = document.getElementById('cursor-trail');
        this.mouseX = 0;
        this.mouseY = 0;
        this.cursorX = 0;
        this.cursorY = 0;
        this.trailX = 0;
        this.trailY = 0;
        this.isTouch = window.matchMedia('(pointer: coarse)').matches;
        
        if (!this.isTouch) {
            this.init();
        } else {
            this.cursor.style.display = 'none';
            this.trail.style.display = 'none';
        }
    }

    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.animate();
        this.setupHoverEffects();
    }

    animate() {
        // Smooth cursor follow
        this.cursorX += (this.mouseX - this.cursorX) * 0.15;
        this.cursorY += (this.mouseY - this.cursorY) * 0.15;
        
        this.trailX += (this.mouseX - this.trailX) * 0.08;
        this.trailY += (this.mouseY - this.trailY) * 0.08;

        this.cursor.style.left = `${this.cursorX}px`;
        this.cursor.style.top = `${this.cursorY}px`;
        
        this.trail.style.left = `${this.trailX}px`;
        this.trail.style.top = `${this.trailY}px`;

        requestAnimationFrame(() => this.animate());
    }

    setupHoverEffects() {
        const hoverElements = document.querySelectorAll('a, button, .skill-card, .stat-card, .gallery-frame');
        
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.cursor.classList.add('hover');
            });
            
            el.addEventListener('mouseleave', () => {
                this.cursor.classList.remove('hover');
            });
        });
    }
}

// ========================================
// PARTICLE SYSTEM (CANVAS)
// ========================================
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.isActive = true;
        
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.createParticles();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        for (let i = 0; i < CONFIG.particles.count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2,
                color: Math.random() > 0.5 ? CONFIG.colors.blue : CONFIG.colors.purple
            });
        }
    }

    animate() {
        if (!this.isActive) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((particle, i) => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around screen
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            // Mouse interaction
            const dx = this.mouseX - particle.x;
            const dy = this.mouseY - particle.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < CONFIG.particles.mouseDistance) {
                const force = (CONFIG.particles.mouseDistance - dist) / CONFIG.particles.mouseDistance;
                particle.vx -= (dx / dist) * force * 0.02;
                particle.vy -= (dy / dist) * force * 0.02;
            }

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fill();

            // Draw connections
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx2 = particle.x - p2.x;
                const dy2 = particle.y - p2.y;
                const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

                if (dist2 < CONFIG.particles.connectionDistance) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = particle.color;
                    this.ctx.globalAlpha = (1 - dist2 / CONFIG.particles.connectionDistance) * 0.2;
                    this.ctx.stroke();
                }
            }
        });

        this.ctx.globalAlpha = 1;
        requestAnimationFrame(() => this.animate());
    }
}

// ========================================
// OCEAN WAVE ANIMATION
// ========================================
class OceanAnimation {
    constructor() {
        this.canvas = document.getElementById('ocean-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.waves = [];
        this.time = 0;
        
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Create wave layers
        for (let i = 0; i < 4; i++) {
            this.waves.push({
                y: this.canvas.height * (0.6 + i * 0.1),
                amplitude: 30 + i * 10,
                frequency: 0.01 + i * 0.002,
                speed: 0.02 + i * 0.01,
                offset: i * Math.PI / 2,
                color: i === 0 ? 'rgba(0, 176, 255, 0.3)' : 
                       i === 1 ? 'rgba(124, 77, 255, 0.2)' :
                       i === 2 ? 'rgba(0, 229, 255, 0.15)' :
                                 'rgba(124, 77, 255, 0.1)'
            });
        }

        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.time += 0.016;

        this.waves.forEach(wave => {
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.canvas.height);

            for (let x = 0; x <= this.canvas.width; x += 5) {
                const y = wave.y + Math.sin(x * wave.frequency + this.time * wave.speed + wave.offset) * wave.amplitude;
                this.ctx.lineTo(x, y);
            }

            this.ctx.lineTo(this.canvas.width, this.canvas.height);
            this.ctx.closePath();

            // Create gradient
            const gradient = this.ctx.createLinearGradient(0, wave.y - wave.amplitude, 0, this.canvas.height);
            gradient.addColorStop(0, wave.color);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        });

        requestAnimationFrame(() => this.animate());
    }
}

// ========================================
// AUDIO MANAGER
// ========================================
class AudioManager {
    constructor() {
        this.toggle = document.getElementById('audio-toggle');
        this.isMuted = true;
        this.audioContext = null;
        this.oscillator = null;
        this.gainNode = null;
        this.noiseNode = null;
        
        this.init();
    }

    init() {
        this.toggle.addEventListener('click', () => this.toggleAudio());
    }

    createAmbientSound() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        // Create wind/ocean noise
        const bufferSize = 2 * this.audioContext.sampleRate;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.noiseNode = this.audioContext.createBufferSource();
        this.noiseNode.buffer = noiseBuffer;
        this.noiseNode.loop = true;

        // Filter for ocean sound
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = 0.05;

        this.noiseNode.connect(filter);
        filter.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);

        this.noiseNode.start();
    }

    toggleAudio() {
        this.isMuted = !this.isMuted;
        
        if (this.isMuted) {
            this.toggle.classList.add('muted');
            if (this.gainNode) {
                this.gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            }
        } else {
            this.toggle.classList.remove('muted');
            if (!this.noiseNode) {
                this.createAmbientSound();
            } else if (this.gainNode) {
                this.gainNode.gain.setValueAtTime(0.05, this.audioContext.currentTime);
            }
        }
    }
}

// ========================================
// GSAP ANIMATIONS
// ========================================
class GSAPAnimations {
    constructor() {
        this.init();
    }

    init() {
        gsap.registerPlugin(ScrollTrigger);
        
        this.initNavAnimation();
        this.initStatsAnimation();
        this.initSkillsAnimation();
        this.initStoryAnimation();
        this.initGalleryAnimation();
        this.initRevealAnimations();
    }

    initNavAnimation() {
        const nav = document.getElementById('main-nav');
        
        ScrollTrigger.create({
            start: 'top -100',
            end: 99999,
            toggleClass: { className: 'visible', targets: nav }
        });

        // Smooth scroll for nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    gsap.to(window, {
                        duration: 1,
                        scrollTo: { y: target, offsetY: 80 },
                        ease: 'power3.inOut'
                    });
                }
            });
        });
    }

    initStatsAnimation() {
        const statCards = document.querySelectorAll('.stat-card');
        
        statCards.forEach((card, index) => {
            const bar = card.querySelector('.stat-bar');
            const value = bar.dataset.value;
            
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                },
                y: 50,
                opacity: 0,
                duration: 0.6,
                delay: index * 0.1,
                ease: 'power3.out'
            });

            // Animate stat bars
            ScrollTrigger.create({
                trigger: card,
                start: 'top 80%',
                onEnter: () => {
                    bar.style.width = `${value}%`;
                },
                onLeaveBack: () => {
                    bar.style.width = '0%';
                }
            });
        });

        // Character avatar pulse on hover
        const avatar = document.querySelector('.character-avatar');
        if (avatar) {
            avatar.addEventListener('mouseenter', () => {
                gsap.to(avatar.querySelector('.avatar-aura'), {
                    scale: 1.5,
                    opacity: 1,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            });

            avatar.addEventListener('mouseleave', () => {
                gsap.to(avatar.querySelector('.avatar-aura'), {
                    scale: 1,
                    opacity: 0.5,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            });
        }
    }

    initSkillsAnimation() {
        const skillCards = document.querySelectorAll('.skill-card');
        
        skillCards.forEach((card, index) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 80,
                opacity: 0,
                rotateX: 15,
                duration: 0.8,
                delay: index * 0.15,
                ease: 'power3.out'
            });

            // Add particle burst on hover
            card.addEventListener('mouseenter', () => {
                this.createSkillParticles(card);
            });
        });
    }

    createSkillParticles(card) {
        const particlesContainer = card.querySelector('.skill-particles');
        const colors = [CONFIG.colors.blue, CONFIG.colors.purple, CONFIG.colors.cyan];
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: 50%;
                left: 50%;
                top: 50%;
                pointer-events: none;
            `;
            particlesContainer.appendChild(particle);

            const angle = (Math.PI * 2 * i) / 20;
            const velocity = Math.random() * 100 + 50;

            gsap.to(particle, {
                x: Math.cos(angle) * velocity,
                y: Math.sin(angle) * velocity,
                opacity: 0,
                duration: 0.8,
                ease: 'power2.out',
                onComplete: () => particle.remove()
            });
        }
    }

    initStoryAnimation() {
        const chapters = document.querySelectorAll('.story-chapter');
        const layers = {
            dungeon: document.querySelector('.layer-dungeon'),
            ocean: document.querySelector('.layer-ocean'),
            battlefield: document.querySelector('.layer-battlefield')
        };
        const progressLine = document.querySelector('.progress-line');
        const progressIndicator = document.querySelector('.progress-indicator');

        chapters.forEach((chapter, index) => {
            ScrollTrigger.create({
                trigger: chapter,
                start: 'top center',
                end: 'bottom center',
                onEnter: () => {
                    chapter.classList.add('active');
                    this.updateStoryLayer(index, layers);
                },
                onLeave: () => {
                    if (index < chapters.length - 1) {
                        chapter.classList.remove('active');
                    }
                },
                onEnterBack: () => {
                    chapter.classList.add('active');
                    this.updateStoryLayer(index, layers);
                },
                onLeaveBack: () => {
                    chapter.classList.remove('active');
                }
            });
        });

        // Update progress indicator
        ScrollTrigger.create({
            trigger: '.story-section',
            start: 'top center',
            end: 'bottom center',
            onUpdate: (self) => {
                const progress = self.progress * 100;
                progressLine.style.height = `${progress}%`;
                progressIndicator.style.top = `${progress}%`;
            }
        });
    }

    updateStoryLayer(index, layers) {
        const opacities = [
            { dungeon: 1, ocean: 0, battlefield: 0 },
            { dungeon: 0.3, ocean: 1, battlefield: 0 },
            { dungeon: 0, ocean: 0.2, battlefield: 1 }
        ];

        gsap.to(layers.dungeon, { opacity: opacities[index].dungeon, duration: 0.8 });
        gsap.to(layers.ocean, { opacity: opacities[index].ocean, duration: 0.8 });
        gsap.to(layers.battlefield, { opacity: opacities[index].battlefield, duration: 0.8 });
    }

    initGalleryAnimation() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach((item, index) => {
            gsap.from(item, {
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                scale: 0.8,
                opacity: 0,
                duration: 0.6,
                delay: index * 0.1,
                ease: 'power3.out'
            });
        });
    }

    initRevealAnimations() {
        const reveals = document.querySelectorAll('.section-title, .reveal');
        
        reveals.forEach(el => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 40,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out'
            });
        });
    }
}

// ========================================
// HERO ANIMATIONS
// ========================================
class HeroAnimations {
    constructor() {
        this.init();
    }

    init() {
        this.initFloatingElements();
        this.initCtaButton();
    }

    initFloatingElements() {
        const orbs = document.querySelectorAll('.float-orb');
        
        orbs.forEach((orb, index) => {
            gsap.to(orb, {
                y: 'random(-50, 50)',
                x: 'random(-30, 30)',
                duration: 'random(3, 6)',
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: index * 0.5
            });
        });
    }

    initCtaButton() {
        const cta = document.getElementById('enter-dungeon');
        
        if (cta) {
            cta.addEventListener('click', () => {
                // Create ripple effect
                const ripple = document.createElement('span');
                ripple.style.cssText = `
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(0, 229, 255, 0.4);
                    transform: scale(0);
                    animation: ripple 0.6s linear;
                    pointer-events: none;
                `;
                
                const rect = cta.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                ripple.style.width = ripple.style.height = `${size}px`;
                ripple.style.left = '50%';
                ripple.style.top = '50%';
                ripple.style.marginLeft = ripple.style.marginTop = `-${size / 2}px`;
                
                cta.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);

                // Scroll to stats section
                gsap.to(window, {
                    duration: 1.2,
                    scrollTo: { y: '#stats', offsetY: 80 },
                    ease: 'power3.inOut'
                });
            });
        }
    }
}

// ========================================
// SKILL CARDS INTERACTION
// ========================================
class SkillCards {
    constructor() {
        this.cards = document.querySelectorAll('.skill-card');
        this.init();
    }

    init() {
        this.cards.forEach(card => {
            this.addTiltEffect(card);
        });
    }

    addTiltEffect(card) {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-15px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
        });
    }
}

// ========================================
// MAGNETIC EFFECT FOR SOCIAL LINKS
// ========================================
class MagneticEffect {
    constructor() {
        this.elements = document.querySelectorAll('.social-link');
        this.init();
    }

    init() {
        this.elements.forEach(el => {
            el.addEventListener('mousemove', (e) => this.onMouseMove(e, el));
            el.addEventListener('mouseleave', (e) => this.onMouseLeave(e, el));
        });
    }

    onMouseMove(e, el) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(el, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: 'power2.out'
        });
    }

    onMouseLeave(e, el) {
        gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.5)'
        });
    }
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize loading screen
    new LoadingScreen();

    // Wait for loading to complete before initializing other components
    window.addEventListener('loadingComplete', () => {
        // Initialize custom cursor
        new CustomCursor();
        
        // Initialize particle system
        new ParticleSystem();
        
        // Initialize ocean animation
        new OceanAnimation();
        
        // Initialize audio manager
        new AudioManager();
        
        // Initialize GSAP animations
        new GSAPAnimations();
        
        // Initialize hero animations
        new HeroAnimations();
        
        // Initialize skill cards
        new SkillCards();
        
        // Initialize magnetic effect
        new MagneticEffect();
    });
});

// Add ripple keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========================================
// NEW GAME-STYLE FUNCTIONALITY
// ========================================

// Fog Animation
class FogAnimation {
    constructor() {
        this.canvas = document.getElementById('fog-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.time = 0;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Create fog particles
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.1,
                radius: Math.random() * 100 + 50,
                opacity: Math.random() * 0.1 + 0.05
            });
        }

        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.time += 0.01;

        this.particles.forEach(p => {
            // Update position
            p.x += p.vx;
            p.y += p.vy;

            // Wrap around screen
            if (p.x < -p.radius) p.x = this.canvas.width + p.radius;
            if (p.x > this.canvas.width + p.radius) p.x = -p.radius;
            if (p.y < -p.radius) p.y = this.canvas.height + p.radius;
            if (p.y > this.canvas.height + p.radius) p.y = -p.radius;

            // Draw fog particle
            const gradient = this.ctx.createRadialGradient(
                p.x, p.y, 0,
                p.x, p.y, p.radius
            );
            gradient.addColorStop(0, `rgba(106, 92, 255, ${p.opacity})`);
            gradient.addColorStop(1, 'transparent');

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        });

        requestAnimationFrame(() => this.animate());
    }
}

// HUD Menu
class HUDMenu {
    constructor() {
        this.menu = document.getElementById('hud-menu');
        this.items = document.querySelectorAll('.hud-item');
        this.init();
    }

    init() {
        this.items.forEach(item => {
            item.addEventListener('click', () => {
                const target = item.dataset.target;
                if (target) {
                    gsap.to(window, {
                        duration: 1.2,
                        scrollTo: { y: target, offsetY: 80 },
                        ease: 'power3.inOut'
                    });
                    
                    // Update active state
                    this.items.forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                }
            });
        });

        // Update active item on scroll
        window.addEventListener('scroll', () => {
            this.updateActiveItem();
        }, { passive: true });
    }

    updateActiveItem() {
        const sections = ['hero', 'character', 'skills', 'projects', 'system'];
        const scrollPos = window.scrollY + 200;

        sections.forEach(section => {
            const el = document.getElementById(section);
            if (el) {
                const top = el.offsetTop;
                const bottom = top + el.offsetHeight;

                if (scrollPos >= top && scrollPos < bottom) {
                    this.items.forEach(item => {
                        item.classList.remove('active');
                        if (item.dataset.target === `#${section}`) {
                            item.classList.add('active');
                        }
                    });
                }
            }
        });
    }
}

// XP and Leveling System
class LevelingSystem {
    constructor() {
        this.xpBar = document.getElementById('xp-fill');
        this.xpGlow = document.querySelector('.xp-glow');
        this.xpCurrent = document.getElementById('xp-current');
        this.xpMax = document.getElementById('xp-max');
        this.xpLevelDisplay = document.getElementById('xp-level-display');
        this.levelBadge = document.getElementById('level-badge');
        this.rankValue = document.getElementById('rank-value');
        this.rankProgress = document.getElementById('rank-progress');
        this.levelupNotification = document.getElementById('levelup-notification');
        this.newLevel = document.getElementById('new-level');
        this.totalXpDisplay = document.getElementById('total-xp');
        this.currentLevelDisplay = document.getElementById('current-level');
        this.nextLevelDisplay = document.getElementById('next-level');
        this.xpNeededDisplay = document.getElementById('xp-needed');
        
        this.currentXP = 0;
        this.currentLevel = 1;
        this.maxXP = 1000;
        this.totalXP = 0;
        this.scrollThreshold = 100; // XP per scroll amount
        this.lastScrollPos = 0;
        
        this.init();
    }

    init() {
        this.updateXPBar();
        this.startScrollTracking();
        this.initStatAnimations();
    }

    startScrollTracking() {
        window.addEventListener('scroll', () => {
            const currentScroll = window.scrollY;
            const scrollDiff = Math.abs(currentScroll - this.lastScrollPos);
            
            if (scrollDiff > 50) {
                const xpGain = Math.floor(scrollDiff / 10);
                this.addXP(xpGain);
                this.lastScrollPos = currentScroll;
            }
        }, { passive: true });
    }

    addXP(amount) {
        this.currentXP += amount;
        this.totalXP += amount;
        
        if (this.currentXP >= this.maxXP) {
            this.levelUp();
        }
        
        this.updateXPBar();
        this.updateSystemStats();
    }

    levelUp() {
        this.currentXP = this.currentXP - this.maxXP;
        this.currentLevel++;
        this.maxXP = Math.floor(this.maxXP * 1.5);
        
        // Update displays
        this.xpLevelDisplay.textContent = this.currentLevel;
        this.levelBadge.textContent = `Lv.${this.currentLevel}`;
        this.currentLevelDisplay.textContent = this.currentLevel;
        this.nextLevelDisplay.textContent = this.currentLevel + 1;
        this.xpNeededDisplay.textContent = this.maxXP;
        
        // Update rank
        this.updateRank();
        
        // Show notification
        this.showLevelUpNotification();
    }

    updateRank() {
        const ranks = ['E', 'E', 'D', 'D', 'C', 'C', 'B', 'B', 'A', 'A', 'S'];
        const rankIndex = Math.min(Math.floor(this.currentLevel / 2), ranks.length - 1);
        const newRank = ranks[rankIndex];
        
        this.rankValue.textContent = newRank;
        this.rankValue.style.color = `var(--rank-${newRank.toLowerCase()})`;
        
        // Update rank progress
        const rankProgress = ((this.currentLevel % 2) / 2) * 100;
        this.rankProgress.style.width = `${rankProgress}%`;
    }

    showLevelUpNotification() {
        this.newLevel.textContent = this.currentLevel;
        this.levelupNotification.classList.add('show');
        
        // Play sound if audio is enabled
        if (window.audioManager && !window.audioManager.isMuted) {
            window.audioManager.playLevelUpSound();
        }
        
        setTimeout(() => {
            this.levelupNotification.classList.remove('show');
        }, 3000);
    }

    updateXPBar() {
        const percentage = (this.currentXP / this.maxXP) * 100;
        this.xpBar.style.width = `${percentage}%`;
        this.xpGlow.style.width = `${percentage}%`;
        this.xpCurrent.textContent = this.currentXP;
        this.xpMax.textContent = this.maxXP;
    }

    updateSystemStats() {
        if (this.totalXpDisplay) {
            this.totalXpDisplay.textContent = this.totalXP;
        }
    }

    initStatAnimations() {
        const statCards = document.querySelectorAll('.stat-card-enhanced');
        
        statCards.forEach(card => {
            const fill = card.querySelector('.stat-fill');
            const number = card.querySelector('.stat-number');
            const glow = card.querySelector('.stat-glow');
            const value = parseInt(fill.dataset.value);
            
            ScrollTrigger.create({
                trigger: card,
                start: 'top 80%',
                onEnter: () => {
                    fill.style.width = `${value}%`;
                    if (glow) glow.style.width = `${value}%`;
                    
                    // Animate number counting
                    gsap.to({ val: 0 }, {
                        val: value,
                        duration: 1.5,
                        ease: 'power2.out',
                        onUpdate: function() {
                            number.textContent = Math.floor(this.targets()[0].val);
                        }
                    });
                }
            });
        });
    }
}

// Modal System
class ModalSystem {
    constructor() {
        this.overlay = document.getElementById('modal-overlay');
        this.closeBtn = document.querySelector('.modal-close');
        this.title = document.querySelector('.modal-title');
        this.body = document.querySelector('.modal-body');
        
        this.init();
    }

    init() {
        this.closeBtn.addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });
        
        // Setup skill detail buttons
        document.querySelectorAll('.skill-details-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.skill-card-enhanced');
                const skill = card.dataset.skill;
                const rank = card.dataset.rank;
                this.openSkillModal(skill, rank);
            });
        });
    }

    open(title, content) {
        this.title.textContent = title;
        this.body.innerHTML = content;
        this.overlay.classList.add('active');
    }

    close() {
        this.overlay.classList.remove('active');
    }

    openSkillModal(skill, rank) {
        const skillData = {
            'system-dev': {
                title: 'System Development',
                content: `
                    <p><strong>Rank:</strong> <span class="rank-${rank.toLowerCase()}">${rank}</span></p>
                    <p><strong>Description:</strong> Advanced system architecture and full-stack development capabilities.</p>
                    <h4>Technologies:</h4>
                    <ul>
                        <li>JavaScript/TypeScript</li>
                        <li>React & Vue.js</li>
                        <li>Node.js & Express</li>
                        <li>Database Design</li>
                    </ul>
                    <h4>Projects:</h4>
                    <p>Portfolio System, Engineering Tools Suite</p>
                `
            },
            'modding': {
                title: 'Modding Engineering',
                content: `
                    <p><strong>Rank:</strong> <span class="rank-${rank.toLowerCase()}">${rank}</span></p>
                    <p><strong>Description:</strong> Expert-level game modification and engine manipulation.</p>
                    <h4>Specializations:</h4>
                    <ul>
                        <li>Game Engine Analysis</li>
                        <li>Asset Modification</li>
                        <li>Tool Development</li>
                        <li>Script Automation</li>
                    </ul>
                    <h4>Projects:</h4>
                    <p>Rusty Work - Rusted Warfare Modding Tool</p>
                `
            },
            'uiux': {
                title: 'UI/UX Design',
                content: `
                    <p><strong>Rank:</strong> <span class="rank-${rank.toLowerCase()}">${rank}</span></p>
                    <p><strong>Description:</strong> Creating intuitive and visually stunning user interfaces.</p>
                    <h4>Skills:</h4>
                    <ul>
                        <li>Interface Design</li>
                        <li>User Experience Research</li>
                        <li>Animation & Micro-interactions</li>
                        <li>Design Systems</li>
                    </ul>
                `
            },
            'problem-solving': {
                title: 'Problem Solving',
                content: `
                    <p><strong>Rank:</strong> <span class="rank-${rank.toLowerCase()}">${rank}</span></p>
                    <p><strong>Description:</strong> Analytical thinking and creative solution architecture.</p>
                    <h4>Approach:</h4>
                    <ul>
                        <li>Root Cause Analysis</li>
                        <li>Algorithm Design</li>
                        <li>System Optimization</li>
                        <li>Innovation Framework</li>
                    </ul>
                `
            }
        };
        
        const data = skillData[skill];
        if (data) {
            this.open(data.title, data.content);
        }
    }
}

// Project Modal
function openProjectModal(projectId) {
    const modal = new ModalSystem();
    const projectData = {
        'rusty-work': {
            title: 'Rusty Work',
            content: `
                <p><strong>Type:</strong> Modding Tool</p>
                <p><strong>Rarity:</strong> <span style="color: #ff6b35">LEGENDARY</span></p>
                <p>Advanced modding tool for Rusted Warfare RTS game. Engineered for efficiency and designed for power users.</p>
                <h4>Key Features:</h4>
                <ul>
                    <li>Custom unit configuration system with real-time preview</li>
                    <li>Integrated map editor with terrain manipulation</li>
                    <li>Automated deployment pipeline for instant testing</li>
                    <li>Performance monitoring and optimization suite</li>
                </ul>
                <h4>Tech Stack:</h4>
                <p>JavaScript, Electron, Node.js, WebGL</p>
            `
        },
        'portfolio-system': {
            title: 'Portfolio System',
            content: `
                <p><strong>Type:</strong> Web Application</p>
                <p><strong>Rarity:</strong> <span style="color: #6a5cff">EPIC</span></p>
                <p>Interactive portfolio with game-style UI/UX and dynamic animations.</p>
                <h4>Features:</h4>
                <ul>
                    <li>GSAP animations and scroll-triggered effects</li>
                    <li>Canvas particle systems</li>
                    <li>Interactive XP/Leveling system</li>
                    <li>Responsive glassmorphism design</li>
                </ul>
            `
        },
        'engineering-tools': {
            title: 'Engineering Tools',
            content: `
                <p><strong>Type:</strong> Utility Suite</p>
                <p><strong>Rarity:</strong> <span style="color: #00f0ff">RARE</span></p>
                <p>Collection of petroleum engineering calculation and analysis utilities.</p>
                <h4>Tools:</h4>
                <ul>
                    <li>Pressure-Temperature correlation calculator</li>
                    <li>Reservoir property analyzer</li>
                    <li>Production forecasting models</li>
                    <li>Unit conversion utilities</li>
                </ul>
            `
        }
    };
    
    const data = projectData[projectId];
    if (data) {
        modal.open(data.title, data.content);
    }
}

// Enhanced Audio Manager
class EnhancedAudioManager extends AudioManager {
    constructor() {
        super();
        this.isMuted = true;
        this.audioContext = null;
        this.sounds = {};
    }

    init() {
        super.init();
        this.setupHoverSounds();
    }

    setupHoverSounds() {
        document.querySelectorAll('[data-hover-sound="true"]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (!this.isMuted) {
                    this.playHoverSound();
                }
            });
        });
    }

    playHoverSound() {
        if (!this.audioContext) return;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.frequency.value = 800;
        osc.type = 'sine';
        
        gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
    }

    playLevelUpSound() {
        if (!this.audioContext) return;
        
        // Create a celebratory chord
        const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C major chord
        
        frequencies.forEach((freq, i) => {
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.frequency.value = freq;
                osc.type = 'sine';
                
                gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.5);
            }, i * 50);
        });
    }

    toggleAudio() {
        super.toggleAudio();
        
        // Update audio status display
        const audioStatus = document.getElementById('audio-status');
        if (audioStatus) {
            audioStatus.textContent = this.isMuted ? 'STANDBY' : 'ACTIVE';
            audioStatus.classList.toggle('online', !this.isMuted);
        }
    }
}

// Initialize new components when loading completes
window.addEventListener('loadingComplete', () => {
    // Initialize fog animation
    new FogAnimation();
    
    // Initialize HUD menu
    new HUDMenu();
    
    // Initialize leveling system
    const levelingSystem = new LevelingSystem();
    window.levelingSystem = levelingSystem;
    
    // Initialize modal system
    window.modalSystem = new ModalSystem();
    
    // Replace audio manager with enhanced version
    window.audioManager = new EnhancedAudioManager();
});

// Make openProjectModal available globally
window.openProjectModal = openProjectModal;
