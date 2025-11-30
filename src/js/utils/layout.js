// Fungsi untuk mengambil konten HTML dan memasukkannya ke elemen placeholder
export function initLayout() {

        // ===============================
        // 1. LOAD NAVBAR
        // ===============================
        fetch('/src/components/Navbar.html')
            .then(res => res.text())
            .then(html => {

                document.getElementById('navbar-placeholder').innerHTML = html;

                // Load file navbar1.js setelah HTML masuk
                const navScript = document.createElement("script");
                navScript.src = "/src/js/utils/navbar.js";

                navScript.onload = () => {
                    if (typeof initNavbarLogic === "function") {
                        initNavbarLogic();
                    }
                    // Panggil fungsi untuk mengatur item navbar aktif
                    setActiveNavbarItem(); 
                    
                    // Mulai tunggu Google Translate muncul
                    startComboWatcher();
                };

                document.body.appendChild(navScript);

                // Load Google Translate script
                loadGoogleTranslate();
            });


        // ===============================
        // 2. LOAD GOOGLE TRANSLATE SCRIPT
        // ===============================
        function loadGoogleTranslate() {

            // Cegah duplikasi load
            if (document.getElementById("google-translate-script")) return;

            const script = document.createElement("script");
            script.id = "google-translate-script";
            script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

            document.body.appendChild(script);
        }


        // ===============================
        // 3. GOOGLE TRANSLATE CALLBACK
        // ===============================
        window.googleTranslateElementInit = function () {
            new google.translate.TranslateElement({
                pageLanguage: "id",
                includedLanguages: "id,en,ja",
                autoDisplay: false
            }, "google_translate_element");
        };


        // ===============================
        // 4. PANTAU SAMPAI .goog-te-combo MUNCUL
        // ===============================
        let comboWatcher = null;

        function startComboWatcher() {

            if (comboWatcher) return; // agar tidak double interval

            comboWatcher = setInterval(() => {
                const combo = document.querySelector(".goog-te-combo");

                if (combo) {
                    console.log("%cGoogle Translate READY!", "color: green; font-weight: bold;");
                    clearInterval(comboWatcher);
                    comboWatcher = null;

                    bindLanguageButtons(combo);
                }
            }, 300);
        }


        // ===============================
        // 5. BIND TOMBOL BAHASA
        // ===============================
        function bindLanguageButtons(combo) {

            // DESKTOP BUTTON
            document.querySelectorAll("#desktop-lang-menu a").forEach(a => {
                a.onclick = e => {
                    e.preventDefault();
                    setLanguage(combo, a.querySelector("span").innerText);

                    // Close dropdown
                    const desktopLangMenu = document.getElementById("desktop-lang-menu");
                    desktopLangMenu.classList.add("hidden", "scale-95", "opacity-0");
                    desktopLangMenu.classList.remove("scale-100", "opacity-100");
                };
            });

            // MOBILE BUTTON
            document.querySelectorAll("#mobile-sidebar .translation-section a")
                .forEach(a => {
                    a.onclick = e => {
                        e.preventDefault();
                        setLanguage(combo, a.querySelector("span").innerText);

                        // Close sidebar
                        document.getElementById("close-sidebar-btn").click();
                    };
                });

            console.log("%cLanguage Buttons Bound!", "color: blue;");
        }




        // ===============================
        // 6. SET Original
        // ===============================
        function resetToOriginal() {
            const combo = document.querySelector(".goog-te-combo");

            if (combo) {
                combo.value = "";
                combo.dispatchEvent(new Event("change"));
            }

            // Hapus kelas terjemahan
            document.body.classList.remove("translated-ltr", "translated-rtl");

            // Hapus iframe Google menu
            const ifr = document.querySelector("iframe.goog-te-menu-frame");
            if (ifr) ifr.remove();

            // Hapus gaya aneh Google
            document.querySelectorAll("[style]").forEach(el => {
                el.style.transform = "";
                el.style.transition = "";
                el.style.fontSize = "";
            });

            // Hapus cookie Google → agar tidak auto-translate
            document.cookie.split(";").forEach(cookie => {
                const name = cookie.trim().split("=")[0];
                if (name.startsWith("googtrans")) {
                    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
                }
            });

            // Reload konten tanpa refresh total
            location.reload();
        }


        // ===============================
        // 7. SET BAHASA
        // ===============================
        function setLanguage(combo, txt) {

            txt = txt.toLowerCase().trim();

            // Jika pilih Indonesia → reset total
            if (txt.includes("indo")) {
                resetToOriginal();
                return;
            }

            // Bahasa lain
            let lang = "id";
            if (txt.includes("english")) lang = "en";
            if (txt.includes("japan")) lang = "ja";

            combo.value = lang;
            combo.dispatchEvent(new Event("change"));
        }





        // ===============================
        // 8. LOAD FOOTER
        // ===============================
        fetch('/src/components/Footer.html')
            .then(response => response.text())
            .then(html => {
                document.getElementById('footer-placeholder').innerHTML = html;
            })
            .catch(error => console.error("Error loading footer:", error));

        }


// =====================================
// Fungsi untuk mengatur item navbar aktif
// =====================================
function setActiveNavbarItem() {
    // Ambil nama file halaman saat ini (misal: 'anime.html' atau 'index.html')
    // Jika kosong (root /), anggap 'index.html'
    let currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "") currentPage = "index.html";

    console.log("Halaman Aktif:", currentPage); // Debugging di Console

    // 1. Desktop Active State
    document.querySelectorAll(".nav-item").forEach(item => {
        const href = item.getAttribute("href");
        // Cek apakah href mengandung nama halaman saat ini
        if (href && href === currentPage) {
            // Tambahkan style aktif (Kuning)
            item.classList.add("bg-[#EFED3C]", "text-black",  "shadow-lg", "font-semibold");
            // Hapus style default putih
            item.classList.remove("bg-white", "text-opacity-50"); 
        }
    });

    // 2. Mobile Active State (PERBAIKAN TOTAL)
    // HTML Mobile Anda tidak punya <span> di dalam <a>, jadi kita style langsung <a> nya
    document.querySelectorAll(".nav-item-mobile").forEach(item => {
        const href = item.getAttribute("href");
        
        if (href && href === currentPage) {
            // Hapus style default (abu-abu / border tipis)
            item.classList.remove("border-gray-200", "text-gray-700", "hover:bg-gray-50");
            
            // Tambahkan style aktif: Border Kuning + Teks Hitam + Background agak kuning dikit
            item.classList.add(
                "border-[#EFED3C]", 
                "border-l-4", 
                "bg-yellow-50", 
                "text-black", 
                "font-bold"
            );
        }
    });
}


// =====================================
// Jalankan setelah halaman siap
// =====================================
document.addEventListener("DOMContentLoaded", initLayout);