// 1. IMPORT COMPONENT
import { Hero } from './components/Hero.js';
import { SubHero } from './components/SubHero.js';
import { CardGrid } from './components/CardGrid.js';
import { CardHome } from './components/CardHome.js';
import { initLayout } from './utils/layout.js';


// =========================================
// 0. CONFIG & STATE
// =========================================
const ITEMS_PAGE_1 = 11;      
const ITEMS_OTHER_PAGES = 12; 
let currentPage = 1;
let currentData = [];
// [NEW] KONFIGURASI SLIDER HERO (FUTURE PROOF)
// Nanti Admin Dashboard tinggal update array ini untuk mengubah isi slider
const HERO_CONFIG = [
    { type: 'category', source: 'event.html', index: 0 }, // Slide 1: Ambil Event Terbaru
    { type: 'category', source: 'anime.html', index: 0 }, // Slide 2: Ambil Anime Terbaru
    { type: 'category', source: 'game.html',  index: 0 }, // Slide 3: Ambil Game Terbaru (BARU)
    { type: 'category', source: 'geek.html',  index: 0 }, // Slide 4: Ambil Geek Terbaru
    { type: 'manual', title: "Special Promo!", category: "Promo", img: "/public/images/SLD1.png", desc: "Don't miss our special promo!" }
    // Contoh jika Admin mau PIN berita spesifik (Manual):
    // { type: 'manual', id: 999, title: "Promo Spesial", category: "Promo", img: "/public/images/promo.png", desc: "Diskon merdeka!" }
];


// =========================================
// 2. LOGIKA HOMEPAGE (Slider & Grid Berita)
// =========================================
// Render Slide Hero Dinamis & Bisa Custom
function renderHeroSlides() {
    const sliderContainer = document.getElementById('hero-slider');
    if (!sliderContainer) return;

    console.log("Rendering Hero Slides (No-Crop Mode)...");

    // 1. KUMPULKAN DATA
    const slidesData = [];
    
    HERO_CONFIG.forEach(config => {
        if (config.type === 'category') {
            if (DATABASE[config.source] && DATABASE[config.source][config.index]) {
                slidesData.push(DATABASE[config.source][config.index]);
            }
        } else if (config.type === 'manual') {
            slidesData.push(config);
        }
    });

    if (slidesData.length === 0) return;

    // 2. GENERATE HTML SLIDES
    let slidesHTML = '';
    
    slidesData.forEach((item, index) => {
        const imgPath = item.img.replace('../../', '/');
        const opacity = index === 0 ? '1' : '0';

        slidesHTML += `
        <div class="slide absolute inset-0 opacity-0 transition-opacity duration-700 bg-black" style="opacity: ${opacity}">
            
            <div class="relative w-full h-full overflow-hidden">
                
                <div class="absolute inset-0 w-full h-full">
                    <img src="${imgPath}" class="w-full h-full object-cover blur-xl scale-110 opacity-50">
                </div>

                <img src="${imgPath}" class="relative z-10 w-full h-full object-contain shadow-lg">
                
                <div class="absolute bottom-6 left-6 bg-black/60 backdrop-blur-sm p-5 rounded-xl w-[85%] md:w-[65%] max-w-md z-20 border border-white/10">
                    <span class="absolute -top-4 left-4 bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        ${item.category}
                    </span>
                    <h2 class="text-white text-2xl md:text-3xl font-extrabold leading-tight mt-1">
                        ${item.title}
                    </h2>
                    <p class="text-white text-sm md:text-base opacity-90 mt-2 line-clamp-2">
                        ${item.desc}
                    </p>
                </div>

            </div>
        </div>`;
    });

    // 3. GENERATE INDICATORS
    let indicatorsHTML = `<div id="hero-indicators" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">`;
    slidesData.forEach((_, index) => {
        const opacity = index === 0 ? 'opacity-100' : 'opacity-40';
        indicatorsHTML += `<div class="indicator w-3 h-3 bg-[#EFED3C] rounded-full ${opacity} cursor-pointer transition-all hover:scale-125 shadow-sm border border-black/20"></div>`;
    });
    indicatorsHTML += `</div>`;

    // 4. INSERT
    sliderContainer.innerHTML = slidesHTML + indicatorsHTML;
}

function initHeroSlider() {
    const slider = document.getElementById("hero-slider");
    if (!slider) return; 

    const slides = slider.querySelectorAll(".slide");
    const indicators = document.querySelectorAll("#hero-indicators .indicator");
    if (slides.length === 0) return;

    let index = 0;
    let timer;
    let startX = 0;

    function showSlide(i) {
        if (i >= slides.length) index = 0;
        else if (i < 0) index = slides.length - 1;
        else index = i;

        slides.forEach((s, idx) => s.style.opacity = idx === index ? "1" : "0");
        if (indicators.length > 0) {
            indicators.forEach((dot, idx) => {
                dot.classList.toggle("opacity-100", idx === index);
                dot.classList.toggle("opacity-40", idx !== index);
            });
        }
    }

    function nextSlide() { showSlide(index + 1); }
    
    indicators.forEach((dot, i) => {
        dot.addEventListener("click", () => {
            clearInterval(timer);
            showSlide(i);
            timer = setInterval(nextSlide, 5000);
        });
    });

    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", () => timer = setInterval(nextSlide, 5000));
    slider.addEventListener("touchstart", e => startX = e.touches[0].clientX);
    slider.addEventListener("touchend", e => {
        if (Math.abs(startX - e.changedTouches[0].clientX) > 40) {
            startX - e.changedTouches[0].clientX > 0 ? nextSlide() : showSlide(index - 1);
        }
    });

    showSlide(0);
    timer = setInterval(nextSlide, 5000);
}
// Render Grid Berita di Homepage (index.html)
function initHomepage() {
    const animeGrid = document.getElementById('home-anime-grid');
    const gameGrid = document.getElementById('home-game-grid');
    const geekGrid = document.getElementById('home-geek-grid');

    if (!animeGrid) return; // Bukan di homepage

    // Render ANIME (Ambil 3 data pertama dari DATABASE)
    const animeData = DATABASE["anime.html"] || [];
    if (animeGrid && animeData.length > 0) {
        // Ubah path gambar agar sesuai dengan index.html (root folder)
        // Replace ../../public menjadi /public
        const fixedData = animeData.slice(0, 3).map(d => ({...d, img: d.img.replace('../../', '/')}));
        animeGrid.innerHTML = fixedData.map(item => CardHome(item)).join('');
    }

    // Render GAME
    const gameData = DATABASE["game.html"] || [];
    if (gameGrid && gameData.length > 0) {
        const fixedData = gameData.slice(0, 3).map(d => ({...d, img: d.img.replace('../../', '/')}));
        gameGrid.innerHTML = fixedData.map(item => CardHome(item)).join('');
    }

    // Render GEEK
    const geekData = DATABASE["geek.html"] || [];
    if (geekGrid && geekData.length > 0) {
        const fixedData = geekData.slice(0, 3).map(d => ({...d, img: d.img.replace('../../', '/')}));
        geekGrid.innerHTML = fixedData.map(item => CardHome(item)).join('');
    }
}

// =========================================
// 3. DATABASE CENTER
// =========================================
const DATABASE = {
    // === DATA ANIME ===
    "anime.html": [
        { id: 1, title: "ATTACK ON TITAN FINAL", category: "Anime", img: "../../public/images/ANM1.jpg", desc: "Berita Anime Paling Atas." },
        { id: 2, title: "Jujutsu Kaisen: Shibuya", category: "Anime", img: "../../public/images/ANM2.jpg", desc: "Berita Anime Kedua." },
        { id: 3, title: "Demon Slayer Arc", category: "Anime", img: "../../public/images/ANM3.jpg", desc: "Berita Anime Ketiga." },
        { id: 4, title: "Solo Leveling Update", category: "Anime", img: "../../public/images/ANM4.jpg", desc: "Short description." },
        { id: 5, title: "One Piece Egghead", category: "Anime", img: "../../public/images/ANM5.jpg", desc: "Short description." },
        { id: 6, title: "Chainsaw Man Movie", category: "Anime", img: "../../public/images/ANM6.jpg", desc: "Short description." },
        { id: 7, title: "Bleach TYBW", category: "Anime", img: "../../public/images/ANM7.jpg", desc: "Short description." },
        { id: 8, title: "Kaiju No. 8", category: "Anime", img: "../../public/images/ANM8.jpg", desc: "Short description." },
        { id: 9, title: "Spy x Family", category: "Anime", img: "../../public/images/ANM9.jpg", desc: "Short description." },
        { id: 10, title: "Naruto", category: "Anime", img: "../../public/images/ANM10.jpg", desc: "Short description." },
        { id: 11, title: "Boruto", category: "Anime", img: "../../public/images/ANM11.jpeg", desc: "Short description." },
        { id: 12, title: "Dragon Ball", category: "Anime", img: "../../public/images/ANM12.png", desc: "Short description." },
        // Generate dummy sisanya
        ...Array.from({length: 12}, (_, i) => ({
            id: i+4, title: `Anime News #${i+4}`, category: "Anime", img: "../../public/images/ANM4.jpg", desc: "Deskripsi..."
        }))
    ],

    // === DATA GAME ===
    "game.html": [
        { id: 1, title: "GTA VI RELEASE DATE (PINNED)", category: "Game", img: "../../public/images/GM1.jpg", desc: "Berita Game Paling Atas." },
        { id: 2, title: "Elden Ring DLC Review", category: "Game", img: "../../public/images/GM2.jpg", desc: "Review mendalam DLC terbaru." },
        { id: 3, title: "Valorant New Agent", category: "Game", img: "../../public/images/GM3.jpg", desc: "Agent baru dengan skill smoke." },
        { id: 4, title: "Zelda: Tears of the Kingdom", category: "Game", img: "../../public/images/GM4.jpg", desc: "Gameplay dan fitur baru." },
        { id: 5, title: "God of War Ragnarok", category: "Game", img: "../../public/images/GM5.jpg", desc: "Eksplorasi dunia Norse." },
        { id: 6, title: "Cyberpunk 2077 Update", category: "Game", img: "../../public/images/GM6.jpg", desc: "Patch besar perbaikan bug." },
        { id: 7, title: "FIFA 24 Features", category: "Game", img: "../../public/images/GM7.jpg", desc: "Mode karir yang ditingkatkan." },
        { id: 8, title: "Call of Duty New Map", category: "Game", img: "../../public/images/GM8.jpg", desc: "Peta multiplayer terbaru." },
        { id: 9, title: "Minecraft Caves & Cliffs", category: "Game", img: "../../public/images/GM9.jpg", desc: "Update besar dunia bawah tanah." },
        { id: 10, title: "Among Us VR Release", category: "Game", img: "../../public/images/GM10.jpg", desc: "Pengalaman baru di VR." },
        { id: 11, title: "Overwatch 2 Launch", category: "Game", img: "../../public/images/GM11.jpg", desc: "Fitur dan hero baru." },
        { id: 12, title: "Apex Legends Season 15", category: "Game", img: "../../public/images/GM12.jpg", desc: "Battle pass dan event baru." },
        
        // Dummy sisanya
        ...Array.from({length: 12}, (_, i) => ({
            id: i+4, title: `Game News #${i+4}`, category: "Game", img: "../../public/images/GM3.jpg", desc: "Deskripsi game..."
        }))
    ],

    // === DATA GEEK ===
    "geek.html": [
        { id: 1, title: "MARVEL PHASE 6 (PINNED)", category: "Geek", img: "../../public/images/GEK1.jpg", desc: "Bocoran film Marvel terbaru." },
        { id: 2, title: "Review iPhone 16 Pro", category: "Geek", img: "../../public/images/GEK2.jpg", desc: "Apakah worth it upgrade?" },
        { id: 3, title: "Star Wars Series", category: "Geek", img: "../../public/images/GEK3.jpg", desc: "Kelanjutan saga Skywalker." },
        { id: 4, title: "Tesla Model 3 Update", category: "Geek", img: "../../public/images/GEK4.jpg", desc: "Fitur autopilot terbaru." },
        { id: 5, title: "SpaceX Mars Mission", category: "Geek", img: "../../public/images/GEK5.jpg", desc: "Rencana kolonisasi Mars." },
        { id: 6, title: "AI in Daily Life", category: "Geek", img: "../../public/images/GEK6.jpg", desc: "Dampak AI di masa depan." },
        { id: 7, title: "Quantum Computing", category: "Geek", img: "../../public/images/GEK7.jpg", desc: "Revolusi teknologi komputasi." },
        { id: 8, title: "VR Gaming Trends", category: "Geek", img: "../../public/images/GEK8.jpg", desc: "Masa depan game VR." },
        { id: 9, title: "Smart Home Devices", category: "Geek", img: "../../public/images/GEK9.jpg", desc: "Perangkat rumah pintar terbaik." },
        { id: 10, title: "5G Expansion", category: "Geek", img: "../../public/images/GEK10.jpg", desc: "Jaringan 5G di seluruh dunia." },
        { id: 11, title: "Electric Vehicles", category: "Geek", img: "../../public/images/GEK11.jpg", desc: "Masa depan transportasi." },
        { id: 12, title: "Wearable Tech", category: "Geek", img: "../../public/images/GEK12.jpg", desc: "Gadget yang bisa dipakai." },
        // Dummy sisanya
        ...Array.from({length: 12}, (_, i) => ({
            id: i+4, title: `Geek News #${i+4}`, category: "Geek", img: "../../public/images/GEK1.jpg", desc: "Deskripsi teknologi..."
        }))
    ],

    // === DATA EVENT ===
    "event.html": [
        { id: 1, title: "COMIFURO 18 (PINNED)", category: "Event", img: "../../public/images/EVN1.png", desc: "Event wibu terbesar tahun ini." },
        { id: 2, title: "Indonesia Game Show", category: "Event", img: "../../public/images/EVN2.png", desc: "Pameran game lokal." },
        { id: 3, title: "Tech Conference 2025", category: "Event", img: "../../public/images/EVN3.png", desc: "Kumpul developer." },
        { id: 4, title: "Music Festival", category: "Event", img: "../../public/images/EVN4.png", desc: "Festival musik tahunan." },
        { id: 5, title: "Art Expo", category: "Event", img: "../../public/images/EVN5.png", desc: "Pameran seni modern." },
        { id: 6, title: "Food Carnival", category: "Event", img: "../../public/images/EVN6.png", desc: "Festival kuliner terbesar." },
        { id: 7, title: "Film Festival", category: "Event", img: "../../public/images/EVN7.png", desc: "Ajang penghargaan film." },
        { id: 8, title: "Book Fair", category: "Event", img: "../../public/images/EVN8.png", desc: "Pameran buku tahunan." },
        { id: 9, title: "Startup Meetup", category: "Event", img: "../../public/images/EVN9.png", desc: "Kumpul para startup." },
        { id: 10, title: "Fashion Show", category: "Event", img: "../../public/images/EVN10.jpg", desc: "Tren mode terbaru." },
        { id: 11, title: "Charity Run", category: "Event", img: "../../public/images/EVN11.jpg", desc: "Lari untuk amal." },
        { id: 12, title: "Science Fair", category: "Event", img: "../../public/images/EVN12.jpg", desc: "Inovasi ilmiah terbaru." },
        // Dummy sisanya
        ...Array.from({length: 12}, (_, i) => ({
            id: i+4, title: `Event News #${i+4}`, category: "Event", img: "../../public/images/EVN4.png", desc: "Deskripsi event..."
        }))
    ]
};


// =========================================
// 4. LOGIKA RENDER HALAMAN KATEGORI
// =========================================

function initNewsPage() {
    const heroContainer = document.getElementById('hero-section');
    if (!heroContainer) return; // Bukan halaman kategori

    const pageName = window.location.pathname.split("/").pop() || "index.html";
    currentData = DATABASE[pageName] || [];

    if (currentData.length === 0) return;

    // 1. Render Hero Statis
    if (heroContainer) heroContainer.innerHTML = Hero(currentData[0]);

    // 2. Render Konten Bawah
    renderDynamicContent(1);
}

function renderDynamicContent(page) {
    const subHeroContainer = document.getElementById('sub-hero-section');
    const gridContainer = document.getElementById('grid-section');
    if (!gridContainer) return;

    const contentData = currentData.slice(1); 
    let pageData = [];
    
    if (page === 1) pageData = contentData.slice(0, ITEMS_PAGE_1);
    else {
        const skip = ITEMS_PAGE_1 + ((page - 2) * ITEMS_OTHER_PAGES);
        pageData = contentData.slice(skip, skip + ITEMS_OTHER_PAGES);
    }

    if (page === 1) {
        if (subHeroContainer) {
            subHeroContainer.classList.remove('hidden');
            if (pageData.length >= 2) subHeroContainer.innerHTML = SubHero(pageData[0], pageData[1]);
        }
        gridContainer.innerHTML = pageData.slice(2).map(item => CardGrid(item)).join('');
    } else {
        if (subHeroContainer) {
            subHeroContainer.classList.add('hidden');
            subHeroContainer.innerHTML = '';
        }
        gridContainer.innerHTML = pageData.map(item => CardGrid(item)).join('');
    }

    renderPagination(contentData.length);
}

function renderPagination(totalItems) {
    const container = document.querySelector('.pagination-container');
    if (!container) return;

    const remainingItems = Math.max(0, totalItems - ITEMS_PAGE_1);
    const totalPages = 1 + Math.ceil(remainingItems / ITEMS_OTHER_PAGES);
    let html = '';

    html += `<button onclick="changePage(${currentPage - 1})" class="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 transition ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}" ${currentPage === 1 ? 'disabled' : ''}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg></button>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            const activeClass = i === currentPage ? "bg-yellow-400 font-bold text-black" : "bg-gray-100 text-gray-600 hover:bg-gray-200";
            html += `<button onclick="changePage(${i})" class="w-8 h-8 flex items-center justify-center rounded transition ${activeClass}">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<span class="px-2 text-gray-400">...</span>`;
        }
    }

    html += `<button onclick="changePage(${currentPage + 1})" class="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-200 transition ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}" ${currentPage === totalPages ? 'disabled' : ''}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></button>`;

    container.innerHTML = html;
}

window.changePage = function(page) {
    if (page < 1) return;
    const totalItems = currentData.length - 1; 
    const remainingItems = Math.max(0, totalItems - ITEMS_PAGE_1);
    const totalPages = 1 + Math.ceil(remainingItems / ITEMS_OTHER_PAGES);
    if (page > totalPages) return;

    currentPage = page;
    renderDynamicContent(page);
    
    const subHero = document.getElementById('sub-hero-section');
    const grid = document.getElementById('grid-section');
    const target = (page === 1 && subHero) ? subHero : grid; 
    if(target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({top: y, behavior: 'smooth'});
    }
}

// [UPDATE] LOGIKA HALAMAN ARTIKEL
function initArticlePage() {
    const titleElement = document.getElementById('article-title');
    if (!titleElement) return; 

    console.log("Rendering Article Page...");

    // 1. KONTEN UTAMA (Ambil Data Pertama Anime sebagai contoh)
    const articleData = DATABASE["anime.html"][0]; 
    if (articleData) {
        titleElement.innerText = articleData.title;
        
        const catEl = document.getElementById('article-category');
        if(catEl) catEl.innerText = articleData.category;
        
        const imgEl = document.getElementById('article-image');
        if(imgEl) imgEl.src = articleData.img.replace('../../', '/');
    }

    // 2. RELATED NEWS (MIXED CATEGORY)
    const relatedGrid = document.getElementById('related-news-grid');
    if (relatedGrid) {
        const relatedData = [];

        // Ambil 1 Anime (Index 1, karena index 0 sedang dibuka)
        if (DATABASE["anime.html"] && DATABASE["anime.html"][1]) {
            relatedData.push(DATABASE["anime.html"][1]);
        }
        // Ambil 1 Game (Index 0)
        if (DATABASE["game.html"] && DATABASE["game.html"][0]) {
            relatedData.push(DATABASE["game.html"][0]);
        }
        // Ambil 1 Geek (Index 0)
        if (DATABASE["geek.html"] && DATABASE["geek.html"][0]) {
            relatedData.push(DATABASE["geek.html"][0]);
        }
        
        // Render menggunakan CardGrid (Desain Overlay)
        relatedGrid.innerHTML = relatedData.map(item => CardGrid(item)).join('');
    }
}
// =========================================
// 5. MAIN EXECUTION
// =========================================
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Load Layout (Navbar & Footer)
    initLayout();

    // 2. Load Homepage Content
    renderHeroSlides(); 
    initHeroSlider(); 
    initHomepage(); 

    // 3. Load Category Page Content
    initNewsPage(); 
    initArticlePage();
});