/**
 * File: navbar1.js
 * Deskripsi: Logika UI navbar (sidebar + dropdown bahasa).
 * Sistem translate ditangani oleh main.js.
 */

function initNavbarLogic() {

    // Ambil elemen (cek aman supaya tidak error)
    const openBtn = document.getElementById('open-sidebar-btn');
    const closeBtn = document.getElementById('close-sidebar-btn');
    const sidebar = document.getElementById('mobile-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const desktopLangBtn = document.getElementById('desktop-lang-btn');
    const desktopLangMenu = document.getElementById('desktop-lang-menu');
    const body = document.body;

    // =============================
    // Jika navbar gagal dimuat → stop
    // =============================
    if (!sidebar || !openBtn || !closeBtn || !overlay) {
        console.warn("Navbar elements not found — navbar1.js stopped.");
        return;
    }


    // =============================
    // Mobile Sidebar Logic
    // =============================
    const openSidebar = () => {
        sidebar.classList.remove('translate-x-full');
        sidebar.classList.add('translate-x-0');

        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.add('opacity-100'), 10);

        body.classList.add('no-scroll');
    };

    const closeSidebar = () => {
        sidebar.classList.remove('translate-x-0');
        sidebar.classList.add('translate-x-full');

        overlay.classList.remove('opacity-100');
        setTimeout(() => overlay.classList.add('hidden'), 300);

        body.classList.remove('no-scroll');
    };

    openBtn.addEventListener('click', openSidebar);
    closeBtn.addEventListener('click', closeSidebar);
    overlay.addEventListener('click', closeSidebar);

        
    // =============================
    // Desktop Dropdown Bahasa Logic (UI ONLY)
    // =============================
    if (desktopLangBtn && desktopLangMenu) {

        const toggleDesktopDropdown = () => {
            const isHidden = desktopLangMenu.classList.contains('hidden');

            if (isHidden) {
                desktopLangMenu.classList.remove('hidden');
                setTimeout(() => {
                    desktopLangMenu.classList.remove('scale-95', 'opacity-0');
                    desktopLangMenu.classList.add('scale-100', 'opacity-100');
                }, 10);

            } else {
                desktopLangMenu.classList.remove('scale-100', 'opacity-100');
                desktopLangMenu.classList.add('scale-95', 'opacity-0');
            }
        };

        desktopLangBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            toggleDesktopDropdown();
        });

        // Tutup dropdown saat klik di luar
        document.addEventListener('click', (event) => {
            const menuOpen = !desktopLangMenu.classList.contains('hidden');

            if (
                menuOpen &&
                !desktopLangMenu.contains(event.target) &&
                !desktopLangBtn.contains(event.target)
            ) {
                desktopLangMenu.classList.remove('scale-100', 'opacity-100');
                desktopLangMenu.classList.add('scale-95', 'opacity-0');

                setTimeout(() => desktopLangMenu.classList.add('hidden'), 150);
            }
        });
        
        // Catatan: Event listener untuk PENGGANTIAN BAHASA
        // sudah ditangani di main.js menggunakan bindLanguageButtons.
    }




    // =============================
    // Tutup sidebar saat width ≥ 1024px
    // =============================
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 1024) {
            closeSidebar();
        }
    });
}