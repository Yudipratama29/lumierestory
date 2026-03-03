// ============================================
// ADMIN SCRIPT - Lumierestory
// ============================================

// Auth guard - verify login
function checkAuthStatus() {
    if (!sessionStorage.getItem('lumiere_auth_token')) {
        window.location.href = 'login.html';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupAdminNavigation();
    loadPortfolioAdmin();
    loadInvitationsAdmin();
    loadAboutAdmin();
    setupFormHandlers();
});

// ============================================
// ADMIN NAVIGATION
// ============================================

function setupAdminNavigation() {
    const navLinks = document.querySelectorAll('.admin-nav-link:not(.front-link):not(.logout-link)');
    const sections = document.querySelectorAll('.admin-section');
    const frontLink = document.querySelector('.admin-nav-link.front-link');
    const logoutBtn = document.querySelector('.admin-nav-link.logout-link');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Add active class to clicked element
            this.classList.add('active');

            // Show corresponding section
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });

    // Set portfolio as default active
    if (navLinks.length > 0) {
        navLinks[0].classList.add('active');
    }

    // Setup front link
    if (frontLink) {
        frontLink.textContent = 'Home';
        frontLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'index.html';
        });
    }

    // Setup logout link
    if (logoutBtn) {
        logoutBtn.textContent = 'Logout';
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    }
}

// ============================================
// FORM HANDLERS SETUP
// ============================================

function setupFormHandlers() {
    // Portfolio form
    const portfolioForm = document.getElementById('portfolioForm');
    if (portfolioForm) {
        portfolioForm.addEventListener('submit', handlePortfolioSubmit);
    }

    // Invitations form
    const invitationsForm = document.getElementById('invitationsForm');
    if (invitationsForm) {
        invitationsForm.addEventListener('submit', handleInvitationsSubmit);
    }

    // About form
    const aboutForm = document.getElementById('aboutForm');
    if (aboutForm) {
        aboutForm.addEventListener('submit', handleAboutSubmit);
    }
}

// ============================================
// PORTFOLIO ADMIN FUNCTIONS
// ============================================

function loadPortfolioAdmin() {
    const portfolioItemsList = document.getElementById('portfolioItemsList');
    const portfolioData = JSON.parse(localStorage.getItem('ls_portfolio')) || [];

    portfolioItemsList.innerHTML = '';

    if (portfolioData.length === 0) {
        portfolioItemsList.innerHTML = '<div class="admin-no-items">No portfolio items. Add one to get started!</div>';
        return;
    }

    portfolioData.forEach((item, index) => {
        const itemElement = createPortfolioAdminElement(item, index);
        portfolioItemsList.appendChild(itemElement);
    });
}

function createPortfolioAdminElement(item, index) {
    const div = document.createElement('div');
    div.className = 'admin-item';

    const imageUrl = extractInstagramImage(item.instagramUrl);

    div.innerHTML = `
        <img src="${imageUrl}" alt="${item.title}" class="admin-item-image" onerror="this.src='https://via.placeholder.com/100?text=Image'">
        <div class="admin-item-info">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.description)}</p>
            <p style="color: #5a7a8a; font-size: 0.75rem; margin-top: 0.5rem;">Instagram: ${item.instagramUrl}</p>
        </div>
        <div class="admin-item-actions">
            <button class="admin-btn admin-btn-edit" onclick="editPortfolioItem(${index})">Edit</button>
            <button class="admin-btn admin-btn-danger" onclick="deletePortfolioItem(${index})">Delete</button>
        </div>
    `;

    return div;
}

function handlePortfolioSubmit(e) {
    e.preventDefault();

    const instagramUrl = document.getElementById('portfolioInstagramUrl').value.trim();
    const title = document.getElementById('portfolioTitle').value.trim();
    const description = document.getElementById('portfolioDescription').value.trim();

    if (!instagramUrl || !title) {
        alert('Please fill in all required fields');
        return;
    }

    // Get existing portfolio data
    const portfolioData = JSON.parse(localStorage.getItem('ls_portfolio')) || [];

    // Add new item
    portfolioData.unshift({
        instagramUrl: instagramUrl,
        title: title,
        description: description
    });

    // Save to localStorage
    localStorage.setItem('ls_portfolio', JSON.stringify(portfolioData));

    // Reset form
    this.reset();

    // Alert and reload
    alert('Portfolio item added successfully!');
    location.reload();
}

function deletePortfolioItem(index) {
    if (!confirm('Are you sure you want to delete this portfolio item?')) {
        return;
    }

    const portfolioData = JSON.parse(localStorage.getItem('ls_portfolio')) || [];
    portfolioData.splice(index, 1);
    localStorage.setItem('ls_portfolio', JSON.stringify(portfolioData));

    alert('Portfolio item deleted successfully!');
    location.reload();
}

function editPortfolioItem(index) {
    const portfolioData = JSON.parse(localStorage.getItem('ls_portfolio')) || [];
    const item = portfolioData[index];

    if (!item) return;

    // Populate form with existing data
    document.getElementById('portfolioInstagramUrl').value = item.instagramUrl;
    document.getElementById('portfolioTitle').value = item.title;
    document.getElementById('portfolioDescription').value = item.description;

    // Remove the old item
    portfolioData.splice(index, 1);
    localStorage.setItem('ls_portfolio', JSON.stringify(portfolioData));

    // Scroll to form
    document.getElementById('portfolioForm').scrollIntoView({ behavior: 'smooth' });
}

function extractInstagramImage(instagramUrl) {
    if (!instagramUrl) return 'https://via.placeholder.com/100';

    try {
        let url = instagramUrl.trim();

        if (!/^https?:\/\//i.test(url)) {
            url = 'https://www.instagram.com/p/' + url;
        }

        const parsed = new URL(url);
        let path = parsed.pathname.split('?')[0].replace(/\/$/, '');
        if (!path) path = parsed.pathname;

        return parsed.origin + path + '/media/?size=l';
    } catch (err) {
        let clean = instagramUrl.replace(/\?.*$/, '').replace(/\/$/, '');
        if (!/^https?:\/\//i.test(clean)) clean = 'https://www.instagram.com/p/' + clean;
        return clean + '/media/?size=l';
    }
}

// ============================================
// INVITATIONS ADMIN FUNCTIONS
// ============================================

function loadInvitationsAdmin() {
    const invitationsItemsList = document.getElementById('invitationsItemsList');
    const invitationsData = JSON.parse(localStorage.getItem('ls_invites')) || [];

    invitationsItemsList.innerHTML = '';

    if (invitationsData.length === 0) {
        invitationsItemsList.innerHTML = '<div class="admin-no-items">No invitations. Add one to get started!</div>';
        return;
    }

    invitationsData.forEach((item, index) => {
        const itemElement = createInvitationAdminElement(item, index);
        invitationsItemsList.appendChild(itemElement);
    });
}

function createInvitationAdminElement(item, index) {
    const div = document.createElement('div');
    div.className = 'admin-item';

    const hasThumbnail = item.thumbnail && item.thumbnail.trim() !== '';
    const hasSample = item.sampleUrl && item.sampleUrl.trim() !== '';

    div.innerHTML = `
        ${hasThumbnail ? `<img src="${item.thumbnail}" alt="${item.title}" class="admin-item-image" onerror="this.src='https://via.placeholder.com/100?text=Image'">` : ''}
        <div class="admin-item-info">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.description)}</p>
            ${hasSample ? `<p style="color: #5a7a8a; font-size: 0.85rem; margin-top: 0.5rem;">Sample: <a href="${item.sampleUrl}" target="_blank" rel="noopener noreferrer">Open</a></p>` : ''}
        </div>
        <div class="admin-item-actions">
            <button class="admin-btn admin-btn-edit" onclick="editInvitationItem(${index})">Edit</button>
            <button class="admin-btn admin-btn-danger" onclick="deleteInvitationItem(${index})">Delete</button>
        </div>
    `;

    return div;
}

function handleInvitationsSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('invitationTitle').value.trim();
    const description = document.getElementById('invitationDescription').value.trim();
    const sampleUrl = document.getElementById('invitationSampleUrl').value.trim();
    const thumbnailUrlInput = document.getElementById('invitationThumbnailUrl');
    const thumbnailUrl = thumbnailUrlInput ? thumbnailUrlInput.value.trim() : '';
    const fileInput = document.getElementById('invitationThumbnail');

    if (!title) {
        alert('Please fill in the title');
        return;
    }

    // If neither sample URL nor thumbnail provided, require at least one
    if (!sampleUrl && (!fileInput || !fileInput.files.length)) {
        alert('Please provide a sample URL or upload a thumbnail image');
        return;
    }

    const invitationsData = JSON.parse(localStorage.getItem('ls_invites')) || [];

    const addItemAndSave = (thumbnailData) => {
        invitationsData.unshift({
            title: title,
            description: description,
            sampleUrl: sampleUrl || '',
            thumbnail: thumbnailData || ''
        });

        localStorage.setItem('ls_invites', JSON.stringify(invitationsData));
        document.getElementById('invitationsForm').reset();
        alert('Invitation added successfully!');
        location.reload();
    };

    // Priority: uploaded file -> thumbnailUrl text -> empty
    if (fileInput && fileInput.files.length) {
        const file = fileInput.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            addItemAndSave(e.target.result);
        };
        reader.readAsDataURL(file);
    } else if (thumbnailUrl) {
        addItemAndSave(thumbnailUrl);
    } else {
        addItemAndSave('');
    }
}

function deleteInvitationItem(index) {
    if (!confirm('Are you sure you want to delete this invitation?')) {
        return;
    }

    const invitationsData = JSON.parse(localStorage.getItem('ls_invites')) || [];
    invitationsData.splice(index, 1);
    localStorage.setItem('ls_invites', JSON.stringify(invitationsData));

    alert('Invitation deleted successfully!');
    location.reload();
}

function editInvitationItem(index) {
    const invitationsData = JSON.parse(localStorage.getItem('ls_invites')) || [];
    const item = invitationsData[index];

    if (!item) return;

    // Populate form with existing data
    document.getElementById('invitationTitle').value = item.title;
    document.getElementById('invitationDescription').value = item.description;
    document.getElementById('invitationSampleUrl').value = item.sampleUrl || '';
    if (document.getElementById('invitationThumbnailUrl')) document.getElementById('invitationThumbnailUrl').value = item.thumbnail || '';

    // Remove the old item
    invitationsData.splice(index, 1);
    localStorage.setItem('ls_invites', JSON.stringify(invitationsData));

    // Scroll to form
    document.getElementById('invitationsForm').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// ABOUT ADMIN FUNCTIONS
// ============================================

function loadAboutAdmin() {
    const aboutData = JSON.parse(localStorage.getItem('ls_about')) || getDefaultAbout();

    document.getElementById('aboutNameInput').value = aboutData.name || '';
    document.getElementById('aboutTitleInput').value = aboutData.title || '';
    document.getElementById('aboutBioInput').value = aboutData.bio || '';

    // Load social links
    if (aboutData.social) {
        document.getElementById('instagramInput').value = aboutData.social.instagram || '';
        document.getElementById('facebookInput').value = aboutData.social.facebook || '';
        document.getElementById('twitterInput').value = aboutData.social.twitter || '';
        document.getElementById('linkedinInput').value = aboutData.social.linkedin || '';
        document.getElementById('emailInput').value = aboutData.social.email || '';
    }
}

function handleAboutSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('aboutNameInput').value.trim();
    const title = document.getElementById('aboutTitleInput').value.trim();
    const bio = document.getElementById('aboutBioInput').value.trim();
    const fileInput = document.getElementById('aboutImageInput');

    if (!name || !title || !bio) {
        alert('Please fill in all required fields');
        return;
    }

    // Get existing about data
    const aboutData = JSON.parse(localStorage.getItem('ls_about')) || getDefaultAbout();

    aboutData.name = name;
    aboutData.title = title;
    aboutData.bio = bio;

    // Handle profile image if provided
    if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = function(e) {
            aboutData.profileImage = e.target.result;
            saveAboutData(aboutData);
        };

        reader.readAsDataURL(file);
    } else {
        saveAboutData(aboutData);
    }
}

function saveAboutData(aboutData) {
    localStorage.setItem('ls_about', JSON.stringify(aboutData));
    alert('About Me updated successfully!');
    location.reload();
}

function updateSocialLinks() {
    const aboutData = JSON.parse(localStorage.getItem('ls_about')) || getDefaultAbout();

    aboutData.social = {
        instagram: document.getElementById('instagramInput').value.trim(),
        facebook: document.getElementById('facebookInput').value.trim(),
        twitter: document.getElementById('twitterInput').value.trim(),
        linkedin: document.getElementById('linkedinInput').value.trim(),
        email: document.getElementById('emailInput').value.trim()
    };

    localStorage.setItem('ls_about', JSON.stringify(aboutData));
    alert('Social links updated successfully!');
    location.reload();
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
// UTILITY FUNCTIONS
// ============================================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// AUTH FUNCTIONS
// ============================================

function logout() {
    // Clear auth session
    sessionStorage.removeItem('lumiere_auth_token');
    // Redirect to login
    window.location.href = 'login.html';
}
