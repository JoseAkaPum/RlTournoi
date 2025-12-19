document.addEventListener("DOMContentLoaded", () => {
    // ========================================
    // MENU HAMBURGER MOBILE
    // ========================================
    
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const body = document.body;
    
    if (hamburger && navMenu) {
        // Toggle du menu au clic sur le hamburger
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            body.classList.toggle('menu-open');
        });
        
        // Fermer le menu quand on clique sur un lien
        const navLinks = document.querySelectorAll('nav a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                body.classList.remove('menu-open');
            });
        });
        
        // Fermer le menu en cliquant en dehors (sur l'overlay)
        document.addEventListener('click', (e) => {
            if (body.classList.contains('menu-open') && 
                !navMenu.contains(e.target) && 
                !hamburger.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                body.classList.remove('menu-open');
            }
        });
    }
    
    // ========================================
    // SMOOTH SCROLL POUR LA NAVIGATION
    // ========================================
    
    const navLinks = document.querySelectorAll('nav a[href^="#"]');

    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Mettre à jour l'état actif
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });
    
    // ========================================
    // HIGHLIGHT NAVIGATION AU SCROLL
    // ========================================
    
    const sections = document.querySelectorAll('.section');
    
    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.pageYOffset >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
    
    // ========================================
    // GESTION DU FORMULAIRE D'INSCRIPTION
    // ========================================
    
    const inscriptionForm = document.getElementById('inscription-form');
    
    if (inscriptionForm) {
        inscriptionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = {
                nom: document.getElementById('nom').value,
                email: document.getElementById('email').value,
                rank: document.getElementById('rank').value,
                message: document.getElementById('message').value,
                date: new Date().toISOString()
            };
            
            // Récupérer les inscriptions existantes
            const inscriptions = JSON.parse(localStorage.getItem('rlInscriptions')) || [];
            
            // Ajouter la nouvelle inscription
            inscriptions.push(formData);
            localStorage.setItem('rlInscriptions', JSON.stringify(inscriptions));
            
            console.log('✅ Inscription enregistrée:', formData);
            console.log(`📊 Total d'inscriptions: ${inscriptions.length}`);
            
            // Message de succès
            showSuccessMessage();
            
            // Réinitialiser le formulaire
            inscriptionForm.reset();
        });
    }
    
    // ========================================
    // MESSAGE DE SUCCÈS
    // ========================================
    
    function showSuccessMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #0066ff 0%, #00ccff 100%);
            color: white;
            padding: 1.5rem 2rem;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 102, 255, 0.4);
            font-weight: 600;
            z-index: 10000;
            animation: slideInRight 0.5s ease;
        `;
        message.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="font-size: 2rem;">🎮</span>
                <div>
                    <div style="font-size: 1.1rem;">Inscription réussie !</div>
                    <div style="font-size: 0.9rem; opacity: 0.9;">Vous êtes maintenant inscrit au tournoi</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.animation = 'slideOutRight 0.5s ease';
            setTimeout(() => message.remove(), 500);
        }, 4000);
    }
    
    // ========================================
    // ANIMATIONS AU SCROLL
    // ========================================
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observer les cartes de participants
    document.querySelectorAll('.participant-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Observer les stats
    document.querySelectorAll('.stat-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // ========================================
    // ANIMATION DES CHIFFRES (STATS)
    // ========================================
    
    function animateNumber(element, target, duration = 2000) {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }
    
    // Observer pour animer les chiffres quand visibles
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                const number = parseInt(entry.target.textContent);
                entry.target.textContent = '0';
                animateNumber(entry.target, number);
                entry.target.dataset.animated = 'true';
            }
        });
    }, { threshold: 0.5 });
    
    document.querySelectorAll('.stat-number').forEach(stat => {
        statsObserver.observe(stat);
    });
    
    // ========================================
    // CONSOLE INFO
    // ========================================
    
    console.log('%c🚀 RL Tournoi Bryan', 'font-size: 24px; font-weight: bold; color: #0066ff;');
    console.log('%cSite de tournoi Rocket League', 'font-size: 14px; color: #666;');
    
    const inscriptions = JSON.parse(localStorage.getItem('rlInscriptions')) || [];
    if (inscriptions.length > 0) {
        console.log(`%c📊 ${inscriptions.length} inscription(s) enregistrée(s)`, 'font-size: 12px; color: #00ccff;');
    }
});

// ========================================
// ANIMATIONS CSS SUPPLÉMENTAIRES
// ========================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
