import { useState, useEffect } from "react"

const slides = [
    {
        id: 1,
        title: "THE FUTURE OF INNOVATION",
        subtitle: "TECHNOLOGY & GADGETS",
        description: "Discover a new era of performance and design with our curated tech collection.",
        image: "/hero1.png",
    },
    {
        id: 2,
        title: "ELEGANCE IN EVERY DETAIL",
        subtitle: "EXCLUSIVE FASHION",
        description: "Redefine your style with premium fabrics and timeless designs crafted for you.",
        image: "/hero2.png",
    },
    {
        id: 3,
        title: "MORDERN LIVING SPACES",
        subtitle: "LUXURY INTERIOR",
        description: "Elevate your environment with sophisticated accessories and smart home solutions.",
        image: "/hero3.png",
    }
]

const HeroSection = () => {
    const [currentSlide, setCurrentSlide] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length)
        }, 3000)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="relative overflow-hidden w-full h-[350px] md:h-[450px] mb-12 rounded-3xl shadow-2xl shadow-gray-200 bg-black">
            {/* Background Slides */}
            {slides.map((slide, index) => (
                <div 
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-1000 ease-in-out ${index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-110"}`}
                >
                    {/* Background Image */}
                    <img 
                        src={slide.image} 
                        alt={slide.title} 
                        className="w-full h-full object-cover select-none" 
                    />
                    
                    {/* Cinematic Overlay - Darker on left for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-black/10 to-transparent z-10" />
                    <div className="absolute inset-0 bg-black/10 z-10" />

                    {/* Content Overlay */}
                    <div className="absolute inset-0 z-20 flex items-center px-10 md:px-24">
                        <div className="max-w-2xl">
                            <span className={`inline-block px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-[10px] font-bold tracking-[0.4em] text-[#DB4444] mb-6 transform transition-all duration-1000 delay-300 ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                                {slide.subtitle}
                            </span>
                            
                            <h2 className={`text-4xl md:text-5xl font-bold text-white leading-[1.1] mb-6 tracking-tighter uppercase transform transition-all duration-1000 delay-500 ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
                                {slide.title}
                            </h2>

                            <p className={`text-gray-300 text-sm md:text-base font-medium max-w-lg mb-10 leading-relaxed transform transition-all duration-1000 delay-700 ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"}`}>
                                {slide.description}
                            </p>

                            <div className={`flex items-center gap-6 transform transition-all duration-1000 delay-900 ${index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"}`}>
                                <div className="h-1 w-20 bg-[#DB4444] rounded-full" />
                                <span className="text-[10px] text-white/80 font-bold uppercase tracking-[0.3em]">Mazen Ahmed Developer</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default HeroSection
