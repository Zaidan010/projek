export function Hero(data) {
    return `
    <div class="relative w-full rounded-xl overflow-hidden mb-8 group shadow-lg">
        <img src="${data.img}" alt="${data.title}" class="w-full h-[500px] object-cover">
        
        <div class="absolute top-0 right-0 h-full w-full md:w-1/3 bg-black/80 md:bg-gray-900/90 p-8 flex flex-col justify-center text-white backdrop-blur-sm md:backdrop-blur-none">
            <h2 class="text-3xl font-extrabold uppercase mb-4 tracking-wide leading-tight">
                ${data.title}
            </h2>
            <p class="text-gray-300 text-sm leading-relaxed line-clamp-4">
                ${data.desc}
            </p>
        </div>
        <a href="/src/pages/article.html" class="absolute inset-0 z-10"></a>
    </div>
    `;
}