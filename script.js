document.addEventListener('DOMContentLoaded', () => {
    const splashScreen = document.getElementById('splash-screen');
    const mainContent = document.getElementById('main-content');

    // Display splash screen for exactly 3.5 seconds
    setTimeout(() => {
        // Start fading out splash screen
        splashScreen.classList.add('fade-out');

        // Reveal main content
        mainContent.classList.remove('hidden');

        // Slight delay to allow display flow to apply before animating opacity/transform
        setTimeout(() => {
            mainContent.classList.add('visible');
        }, 50);

        // Remove splash from DOM after transition finishes
        setTimeout(() => {
            splashScreen.style.display = 'none';
        }, 1000);

    }, 3500); // 3.5 seconds delay

    // Carousel Logic
    const carousels = document.querySelectorAll('.carousel');

    carousels.forEach(carousel => {
        const imagesContainer = carousel.querySelector('.carousel-images');
        const images = imagesContainer.querySelectorAll('img');
        const prevBtn = carousel.querySelector('.prev');
        const nextBtn = carousel.querySelector('.next');

        let currentIndex = 0;
        let startX = 0;
        let isSwiping = false;

        function updateCarousel() {
            imagesContainer.style.transform = `translateX(-${currentIndex * 100}%)`;
        }

        function showNext() {
            if (currentIndex < images.length - 1) {
                currentIndex++;
            } else {
                currentIndex = 0; // wrap around
            }
            updateCarousel();
        }

        function showPrev() {
            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = images.length - 1; // wrap around
            }
            updateCarousel();
        }

        // Button clicks
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent clicking project card
            showNext();
        });

        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showPrev();
        });

        // Swipe gestures (Mobile)
        carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isSwiping = true;
        }, { passive: true });

        carousel.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            if (!isSwiping) return;
            let endX = e.changedTouches[0].clientX;
            let diffX = startX - endX;

            // Threshold for swipe
            if (Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    showNext(); // swiped left
                } else {
                    showPrev(); // swiped right
                }
            }
            isSwiping = false;
        });
    });

    // --- Smooth Scrolling for Navigation ---
    const smoothScroll = (e, targetId) => {
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navbarHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        }
    };

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            smoothScroll(e, this.getAttribute('href'));
        });
    });

    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('click', function (e) {
            smoothScroll(e, this.getAttribute('data-target'));
        });
    }

    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Stop observing once the element is visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.section-title, .project-card, .contact-container, .hero-content');
    fadeElements.forEach(el => {
        el.classList.add('fade-in-section');
        scrollObserver.observe(el);
    });


    // ===== HERO ANTIGRAVITY EFFECT (lerp + rAF) =====
    const heroImg = document.querySelector('.hero-image img');

    if (heroImg && window.innerWidth > 900) {
        let targetX = 0, targetY = 0;
        let currentX = 0, currentY = 0;

        document.addEventListener('mousemove', (e) => {
            targetX = (e.clientX / window.innerWidth - 0.5) * 12;
            targetY = (e.clientY / window.innerHeight - 0.5) * 12;
        });

        function animateHeroImg() {
            currentX += (targetX - currentX) * 0.07;
            currentY += (targetY - currentY) * 0.07;
            heroImg.style.transform = `translate(calc(-5% + ${currentX}px), calc(-5% + ${currentY}px))`;
            requestAnimationFrame(animateHeroImg);
        }
        animateHeroImg();
    }


    // ===== THREE.JS HERO PARTICLE SCENE =====
    (function initHeroScene() {
        if (!window.THREE || window.innerWidth <= 900) return;

        const canvas = document.getElementById('hero-canvas');
        if (!canvas) return;

        // --- Scene setup ---
        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            60,
            canvas.clientWidth / canvas.clientHeight,
            0.1,
            200
        );
        camera.position.set(0, 0, 50);

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

        // --- Particles ---
        const PARTICLE_COUNT = 120;
        const positions = new Float32Array(PARTICLE_COUNT * 3);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 130; // x
            positions[i * 3 + 1] = (Math.random() - 0.5) * 70;  // y
            positions[i * 3 + 2] = (Math.random() - 0.5) * 40;  // z
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xc9a84c,
            size: 0.22,
            transparent: true,
            opacity: 0.50,
            sizeAttenuation: true,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        // --- Wireframe material (shared) ---
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0xc9a84c,
            wireframe: true,
            transparent: true,
            opacity: 0.12,
            depthWrite: false
        });
        const wireMat2 = wireMat.clone();
        wireMat2.opacity = 0.08;

        // --- Large icosahedron (right side, architectural accent) ---
        const icoGeo = new THREE.IcosahedronGeometry(12, 1);
        const ico = new THREE.Mesh(icoGeo, wireMat);
        ico.position.set(28, 5, -10);
        scene.add(ico);

        // --- Floating cubes (scattered, small) ---
        const cubes = [];
        const cubePositions = [
            [-35, 15, -5],
            [40, -12, -15],
            [-20, -18, 5],
            [15, 22, -8],
            [-45, -5, -20]
        ];
        cubePositions.forEach((pos, i) => {
            const size = 1.5 + Math.random() * 2;
            const cubeGeo = new THREE.BoxGeometry(size, size, size);
            const cube = new THREE.Mesh(cubeGeo, wireMat2);
            cube.position.set(pos[0], pos[1], pos[2]);
            cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            scene.add(cube);
            cubes.push(cube);
        });

        // --- Thin ring torus shapes (architectural rings) ---
        const rings = [];
        const ringConfigs = [
            { pos: [-30, 10, -12], radius: 6, tube: 0.06 },
            { pos: [45, -8, -18], radius: 4, tube: 0.05 },
            { pos: [5, -20, -6], radius: 8, tube: 0.07 }
        ];
        ringConfigs.forEach(cfg => {
            const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 60);
            const ring = new THREE.Mesh(ringGeo, wireMat2);
            ring.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
            ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            scene.add(ring);
            rings.push(ring);
        });

        // --- Octahedron (small, subtle) ---
        const octGeo = new THREE.OctahedronGeometry(3, 0);
        const oct = new THREE.Mesh(octGeo, wireMat);
        oct.position.set(-50, 0, -8);
        scene.add(oct);

        // --- Mouse tracking for gentle camera shift ---
        let mouseX = 0, mouseY = 0;
        let camTargetX = 0, camTargetY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5);
            mouseY = (e.clientY / window.innerHeight - 0.5);
        });

        // --- Resize ---
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 900) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });

        // --- Animation loop ---
        const posArray = geometry.attributes.position.array;
        let elapsed = 0;

        function animate() {
            requestAnimationFrame(animate);
            elapsed += 0.003;

            // Drift particles upward, wrap at top
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                posArray[i * 3 + 1] += 0.018;
                if (posArray[i * 3 + 1] > 35) {
                    posArray[i * 3 + 1] = -35;
                }
            }
            geometry.attributes.position.needsUpdate = true;

            // Rotate wireframe objects very slowly
            ico.rotation.x += 0.001;
            ico.rotation.y += 0.0015;

            oct.rotation.x -= 0.002;
            oct.rotation.y += 0.001;

            cubes.forEach((cube, i) => {
                cube.rotation.x += 0.0008 * (i % 2 === 0 ? 1 : -1);
                cube.rotation.y += 0.001 * (i % 2 === 0 ? -1 : 1);
                // Gentle floating bob
                cube.position.y += Math.sin(elapsed * 2 + i) * 0.004;
            });

            rings.forEach((ring, i) => {
                ring.rotation.x += 0.0006;
                ring.rotation.z += 0.0004 * (i % 2 === 0 ? 1 : -1);
            });

            // Gentle camera follow (lerp, max ±2° feel)
            camTargetX += (mouseX * 2.5 - camTargetX) * 0.04;
            camTargetY += (-mouseY * 1.5 - camTargetY) * 0.04;
            camera.position.x = camTargetX;
            camera.position.y = camTargetY;
            camera.lookAt(scene.position);

            renderer.render(scene, camera);
        }

        animate();
    })();

});