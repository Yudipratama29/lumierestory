// ============================================
// FRONTEND SCRIPT - Lumierestory
// ============================================

// Initialize on page load
function initializePage() {
    loadPortfolio();
    loadInvitations();
    loadAbout();
    setupNavigation();
}

document.addEventListener('DOMContentLoaded', initializePage);

// reload sliders on resize to adapt chunk size
window.addEventListener('resize', function() {
    // debounce so it doesn't fire too often
    clearTimeout(window.__resizeTimeout);
    window.__resizeTimeout = setTimeout(initializePage, 250);
});

// ============================================
// PORTFOLIO FUNCTIONS
// ============================================

function getSlideChunkSize() {
    // desktop: 6, tablet-ish: 2, mobile: 1 (max-width breakpoints must mirror CSS)
    if (window.matchMedia('(max-width: 480px)').matches) {
        return 1;
    } else if (window.matchMedia('(max-width: 1024px)').matches) {
        // tablet will follow 2‑column layout, so two items per slide
        return 2;
    }
    return 6;
}

function loadPortfolio() {
    const portfolioSlider = document.getElementById('portfolioSlider');
    const portfolioData = JSON.parse(localStorage.getItem('ls_portfolio')) || [];

    portfolioSlider.innerHTML = '';

    if (portfolioData.length === 0) {
        portfolioSlider.innerHTML = '<p style="flex:1; text-align:center; color:#999; padding:2rem;">No portfolio items yet.</p>';
        // Set default hero
        setDefaultHero();
        return;
    }

    const chunkSize = getSlideChunkSize();

    for (let i = 0; i < portfolioData.length; i += chunkSize) {
        const chunk = portfolioData.slice(i, i + chunkSize);
        const slide = document.createElement('div');
        slide.className = 'slide';
        chunk.forEach((item, idx) => {
            const portfolioItem = createPortfolioElement(item, i + idx);
            slide.appendChild(portfolioItem);
        });
        portfolioSlider.appendChild(slide);
    }

    // initialize slider controls
    setupSlider('portfolioSlider');

    // Start hero slideshow cycling through all portfolio entries
    startHeroSlideshow(portfolioData);
}

function loadInvitations() {
    const invitationsSlider = document.getElementById('invitationsSlider');
    const invitationsData = JSON.parse(localStorage.getItem('ls_invites')) || [];

    invitationsSlider.innerHTML = '';

    if (invitationsData.length === 0) {
        invitationsSlider.innerHTML = '<p style="flex:1; text-align:center; color:#999; padding:2rem;">No invitations yet.</p>';
        return;
    }

    const chunkSize = getSlideChunkSize();

    for (let i = 0; i < invitationsData.length; i += chunkSize) {
        const chunk = invitationsData.slice(i, i + chunkSize);
        const slide = document.createElement('div');
        slide.className = 'slide';
        chunk.forEach((item, idx) => {
            const invitationItem = createInvitationElement(item, i + idx);
            slide.appendChild(invitationItem);
        });
        invitationsSlider.appendChild(slide);
    }

    setupSlider('invitationsSlider');
}

function createPortfolioElement(item, index) {
    // Build a clickable portfolio card that links to the Instagram post
    const anchor = document.createElement('a');
    anchor.className = 'portfolio-link';
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';

    // Normalize instagram link for anchor href
    let href = item.instagramUrl || '';
    if (href && !/^https?:\/\//i.test(href)) href = 'https://www.instagram.com/p/' + href;
    anchor.href = href;

    const card = document.createElement('div');
    card.className = 'portfolio-item';

    // Extract image from Instagram URL
    const instagramImageUrl = extractInstagramImage(item.instagramUrl);

    card.innerHTML = `
        <img src="${instagramImageUrl}" alt="${item.title}" class="portfolio-item-image" onerror="this.src='https://via.placeholder.com/300?text=Image+Not+Found'">
        <div class="portfolio-item-content">
            <h3 class="portfolio-item-title">${escapeHtml(item.title)}</h3>
            <p class="portfolio-item-description">${escapeHtml(item.description)}</p>
        </div>
    `;

    anchor.appendChild(card);
    return anchor;
}

function extractInstagramImage(instagramUrl) {
    if (!instagramUrl) return 'https://via.placeholder.com/300';

    // If input is not a full URL, treat as shortcode
    try {
        let url = instagramUrl.trim();

        if (!/^https?:\/\//i.test(url)) {
            // assume shortcode like 'ABC123' or 'p/ABC123'
            url = 'https://www.instagram.com/p/' + url;
        }

        const parsed = new URL(url);
        // Use pathname without query params and trailing slash
        let path = parsed.pathname.split('?')[0].replace(/\/$/, '');
        if (!path) path = parsed.pathname;

        return parsed.origin + path + '/media/?size=l';
    } catch (err) {
        // Fallback: attempt simple cleanup
        let clean = instagramUrl.replace(/\?.*$/, '').replace(/\/$/, '');
        if (!/^https?:\/\//i.test(clean)) clean = 'https://www.instagram.com/p/' + clean;
        return clean + '/media/?size=l';
    }
}

// Hero slideshow
let heroSlideshowInterval = null;
let heroSlideshowIndex = 0;

function startHeroSlideshow(portfolioData) {
    const intervalMs = 7000; // 7 seconds (within 5-10s range)
    if (!portfolioData || portfolioData.length === 0) {
        setDefaultHero();
        return;
    }

    // Immediately show first
    heroSlideshowIndex = 0;
    updateHeroSection(portfolioData[heroSlideshowIndex]);

    if (heroSlideshowInterval) clearInterval(heroSlideshowInterval);

    heroSlideshowInterval = setInterval(() => {
        heroSlideshowIndex = (heroSlideshowIndex + 1) % portfolioData.length;
        updateHeroSection(portfolioData[heroSlideshowIndex]);
    }, intervalMs);
}

function stopHeroSlideshow() {
    if (heroSlideshowInterval) {
        clearInterval(heroSlideshowInterval);
        heroSlideshowInterval = null;
    }
}

function updateHeroSection(portfolioItem) {
    const instagramImageUrl = extractInstagramImage(portfolioItem.instagramUrl);
    const title = portfolioItem.title || 'Lumierestory';
    const subtitle = portfolioItem.description || 'Capturing Moments, Creating Memories';

    crossfadeHeroImage(instagramImageUrl, title, subtitle);
}

function setDefaultHero() {
    const defaultImage = "https://images.unsplash.com/photo-1502764613149-7f3dp90ebc16?w=1200&h=800&fit=crop";
    crossfadeHeroImage(defaultImage, 'Lumierestory', 'Capturing Moments, Creating Memories');
}

// Crossfade between the two hero background layers and fade text
function crossfadeHeroImage(imageUrl, title, subtitle) {
    const layerA = document.getElementById('heroBackgroundA');
    const layerB = document.getElementById('heroBackgroundB');
    const heroContent = document.getElementById('heroContent');
    const heroTitle = document.getElementById('heroTitle');
    const heroSubtitle = document.getElementById('heroSubtitle');

    if (!layerA || !layerB) {
        // Fallback to single background
        const single = document.getElementById('heroBackground');
        if (single) single.style.backgroundImage = `url('${imageUrl}')`;
        heroTitle.textContent = title;
        heroSubtitle.textContent = subtitle;
        return;
    }

    // Determine which layer is currently visible
    const showingA = layerA.classList.contains('visible');
    const showLayer = showingA ? layerB : layerA;
    const hideLayer = showingA ? layerA : layerB;

    // Set new background on hidden layer
    showLayer.style.backgroundImage = `url('${imageUrl}')`;

    // Fade out text, switch background, then fade in text
    if (heroContent) heroContent.classList.add('fade-out');

    // After a short delay let the content fade, then swap layers
    setTimeout(() => {
        hideLayer.classList.remove('visible');
        showLayer.classList.add('visible');

        // Update text and fade in
        if (heroTitle) heroTitle.textContent = title;
        if (heroSubtitle) heroSubtitle.textContent = subtitle;
        if (heroContent) {
            heroContent.classList.remove('fade-out');
            heroContent.classList.add('fade-in');
            // remove fade-in after it finishes so future transitions work
            setTimeout(() => heroContent.classList.remove('fade-in'), 700);
        }
    }, 300);
}


function createInvitationElement(item, index) {
    const div = document.createElement('div');
    div.className = 'invitation-item';

    const hasSample = item.sampleUrl && item.sampleUrl.trim() !== '';
    const hasThumbnail = item.thumbnail && item.thumbnail.trim() !== '';

    let thumbnailHtml = '';
    if (hasThumbnail) {
        thumbnailHtml = `<img src="${item.thumbnail}" alt="${item.title}" class="invitation-item-image" onerror="this.src='https://via.placeholder.com/300?text=Image+Not+Found'">`;
    }

    div.innerHTML = `
        ${thumbnailHtml}
        <div class="invitation-item-content">
            <h3 class="invitation-item-title">${escapeHtml(item.title)}</h3>
            <p class="invitation-item-description">${escapeHtml(item.description)}</p>
            ${hasSample ? `<a class="admin-btn admin-btn-primary" href="${item.sampleUrl}" target="_blank" rel="noopener noreferrer">Preview</a>` : ''}
        </div>
    `;

    return div;
}

// ============================================
// ABOUT SECTION FUNCTIONS
// ============================================

function loadAbout() {
    const aboutData = JSON.parse(localStorage.getItem('ls_about')) || getDefaultAbout();

    // Update profile section
    document.getElementById('aboutImage').src = aboutData.profileImage || 'https://via.placeholder.com/300';
    document.getElementById('aboutName').textContent = aboutData.name || 'Your Name';
    document.getElementById('aboutTitle').textContent = aboutData.title || 'Photographer & Creator';

    // Update about content
    document.getElementById('aboutBio').textContent = aboutData.bio || 'Passionate about capturing beautiful moments and telling stories through photography.';

    // Update social links
    const socialLinksContainer = document.getElementById('aboutSocial');
    socialLinksContainer.innerHTML = '';

    if (aboutData.social) {
        if (aboutData.social.instagram) {
            socialLinksContainer.appendChild(createSocialLink('📷', aboutData.social.instagram, 'Instagram'));
        }
        if (aboutData.social.facebook) {
            socialLinksContainer.appendChild(createSocialLink('f', aboutData.social.facebook, 'Facebook'));
        }
        if (aboutData.social.twitter) {
            socialLinksContainer.appendChild(createSocialLink('𝕏', aboutData.social.twitter, 'Twitter'));
        }
        if (aboutData.social.linkedin) {
            socialLinksContainer.appendChild(createSocialLink('in', aboutData.social.linkedin, 'LinkedIn'));
        }
        if (aboutData.social.email) {
            socialLinksContainer.appendChild(createSocialLink('✉', 'mailto:' + aboutData.social.email, 'Email'));
        }
    }
}

function createSocialLink(icon, url, platform) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'social-link';
    a.title = platform;
    a.textContent = icon;
    return a;
}

function getDefaultAbout() {
    return {
        name: 'Your Name',
        title: 'Photographer & Creator',
        bio: 'Passionate about capturing beautiful moments and telling stories through photography.',
        profileImage: 'https://via.placeholder.com/300',
        social: {
            instagram: '',
            facebook: '',
            twitter: '',
            linkedin: '',
            email: ''
        }
    };
}

// ============================================
// SLIDER CONTROLS
// ============================================

function setupSlider(sliderId) {
    const slider = document.getElementById(sliderId);
    if (!slider) return;

    // attach button events
    const prevBtn = document.querySelector(`.slider-btn.prev[data-target="${sliderId}"]`);
    const nextBtn = document.querySelector(`.slider-btn.next[data-target="${sliderId}"]`);
    if (prevBtn) prevBtn.addEventListener('click', () => slidePrev(slider));
    if (nextBtn) nextBtn.addEventListener('click', () => slideNext(slider));

    // auto slide every minute
    let auto = setInterval(() => slideNext(slider), 60000);
    slider.addEventListener('mouseenter', () => clearInterval(auto));
    slider.addEventListener('mouseleave', () => {
        auto = setInterval(() => slideNext(slider), 60000);
    });
}

function slideNext(slider) {
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll('.slide'));
    if (slides.length === 0) return;

    // determine current index by nearest slide
    const currentIndex = Math.round(slider.scrollLeft / slider.clientWidth);
    const nextIndex = (currentIndex + 1) % slides.length;
    const targetX = slides[nextIndex].offsetLeft;
    slider.scrollTo({ left: targetX, behavior: 'smooth' });
}

function slidePrev(slider) {
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll('.slide'));
    if (slides.length === 0) return;

    const currentIndex = Math.round(slider.scrollLeft / slider.clientWidth);
    const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
    const targetX = slides[prevIndex].offsetLeft;
    slider.scrollTo({ left: targetX, behavior: 'smooth' });
}

// ============================================
// NAVIGATION
// ============================================

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link:not(.admin-link)');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
