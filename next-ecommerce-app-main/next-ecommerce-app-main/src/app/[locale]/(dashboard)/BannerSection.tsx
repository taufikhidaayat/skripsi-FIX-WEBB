'use client';

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Banner } from "@/types/banner/banner";

type BannerSectionProps = {
    banners?: Banner[];
    isPending?: boolean;
};

type StaticSlide = {
    bgImage: string;
    innerBg: string;
    heroImage: string;
    glowColor: string;
    type: 'static';
    variant: 'default' | 'galeri-maduku';
};

type DynamicSlide = {
    bgImage: string;
    innerBg: string;
    heroImage: string;
    glowColor: string;
    type: 'dynamic';
    link: string;
    name: string;
    description: string;
};

type Slide = StaticSlide | DynamicSlide;

const STATIC_SLIDE: StaticSlide = {
    bgImage: '/images/background-banner-background.jpg',
    innerBg: '/images/banner-background.jpg',
    heroImage: '/images/banner.png',
    glowColor: 'bg-green-500',
    type: 'static',
    variant: 'default',
};

const GALERI_MADUKU_SLIDE: StaticSlide = {
    bgImage: '/images/background-banner-background.jpg',
    innerBg: '/images/banner-background.jpg',
    heroImage: '/images/galeri-maduku-hero.svg',
    glowColor: 'bg-yellow-400',
    type: 'static',
    variant: 'galeri-maduku',
};

const GLOW_COLORS = ['bg-orange-400', 'bg-emerald-400', 'bg-violet-400'];

function GaleriMadukuSlide({ isTransitioning, t }: { isTransitioning: boolean; t: (key: string) => string }) {
    return (
        <div className="rounded-2xl sm:rounded-3xl shadow-xl p-2 sm:p-6 md:p-8 flex flex-col md:flex-row items-center gap-3 sm:gap-6 md:gap-12 relative overflow-hidden min-h-[280px] sm:min-h-[340px] md:min-h-[380px] bg-gradient-to-br from-[#0a0a0a] via-[#1a1a1a] to-[#0d0d0d]">
            {/* Decorative gold accent lines */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />
            <div className="absolute top-0 right-0 w-32 h-32 sm:w-64 sm:h-64 bg-yellow-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-48 sm:h-48 bg-yellow-500/5 rounded-full blur-3xl" />

            {/* Subtle pattern overlay */}
            <div className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23fbbf24' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            />

            {/* Text Section */}
            <div
                className="md:w-1/2 text-center md:text-left z-10 transition-all duration-500"
                style={{
                    opacity: isTransitioning ? 0 : 1,
                    transform: isTransitioning ? 'translateY(16px)' : 'translateY(0)',
                }}
            >
                <div className="inline-flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/30 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full mb-3 sm:mb-4">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-400 rounded-full animate-pulse" />
                    <span className="text-yellow-400 text-xs sm:text-sm font-medium tracking-wide uppercase">
                        {t("galeriMaduku.badge")}
                    </span>
                </div>
                <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight mb-2 sm:mb-4 text-white">
                    {t("galeriMaduku.title").split("Galeri Maduku").map((part, i, arr) =>
                        i < arr.length - 1 ? (
                            <span key={i}>{part}<span className="text-yellow-400">Galeri Maduku</span></span>
                        ) : (
                            <span key={i}>{part}</span>
                        )
                    )}
                </h1>
                <p className="text-sm sm:text-lg mb-4 sm:mb-6 text-gray-400 leading-relaxed">
                    {t("galeriMaduku.description")}
                </p>
                <Link
                    href="/products?category=galeriMaduku"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-black px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-xl font-bold shadow-lg shadow-yellow-400/20 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-400/30 hover:-translate-y-0.5 text-sm sm:text-base"
                >
                    {t("galeriMaduku.cta")}
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                </Link>
            </div>

            {/* Image Section */}
            <div
                className="md:w-1/2 relative z-10 transition-all duration-500 flex items-center justify-center"
                style={{
                    opacity: isTransitioning ? 0 : 1,
                    transform: isTransitioning ? 'scale(0.9)' : 'scale(1)',
                }}
            >
                <div className="absolute inset-0 flex justify-center items-center -z-10">
                    <div className="bg-yellow-400 opacity-20 rounded-full blur-3xl w-48 h-48 sm:w-80 sm:h-80 transition-colors duration-700" />
                </div>
                <div className="relative">
                    <div className="absolute -inset-3 sm:-inset-4 border border-yellow-400/20 rounded-2xl sm:rounded-3xl" />
                    <div className="absolute -inset-6 sm:-inset-8 border border-yellow-400/10 rounded-3xl sm:rounded-[2rem]" />
                    <Image
                        src="/images/galeri-maduku-hero.svg"
                        alt="Galeri Maduku"
                        width={280}
                        height={280}
                        className="w-full max-w-[140px] sm:max-w-[280px] mx-auto rounded-2xl drop-shadow-[0_0_30px_rgba(251,191,36,0.15)]"
                    />
                </div>
            </div>
        </div>
    );
}

function DefaultSlide({ slide, isTransitioning, t }: { slide: Slide; isTransitioning: boolean; t: (key: string) => string }) {
    return (
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-2 sm:p-6 md:p-8 flex flex-col md:flex-row items-center gap-3 sm:gap-6 md:gap-12 relative overflow-hidden min-h-[280px] sm:min-h-[340px] md:min-h-[380px]">
            {/* Background */}
            <div
                className="absolute inset-0 -z-10 transition-opacity duration-500"
                style={{
                    backgroundImage: `url("${slide.innerBg}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: 0.7,
                }}
            />

            {/* Text Section */}
            <div
                className="md:w-1/2 text-center md:text-left text-gray-800 z-10 transition-all duration-500"
                style={{
                    opacity: isTransitioning ? 0 : 1,
                    transform: isTransitioning ? 'translateY(16px)' : 'translateY(0)',
                }}
            >
                <p className="bg-green-700 px-3 py-0.5 sm:px-4 sm:py-1 inline-block rounded-full text-xs sm:text-sm mb-2 sm:mb-4 shadow-md text-white">
                    {t("badge")}
                </p>
                <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight mb-2 sm:mb-4">
                    {slide.type === 'dynamic' && slide.name ? slide.name : t("title")}
                </h1>
                <p className="text-sm sm:text-lg mb-3 sm:mb-6 text-gray-600">
                    {slide.type === 'dynamic' && slide.description ? slide.description : t("description")}
                </p>
                <Link
                    href={slide.type === 'dynamic' && slide.link ? slide.link : "/products"}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 sm:px-6 sm:py-3 rounded-lg font-semibold shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 focus:ring-2 sm:focus:ring-4 focus:ring-orange-300 inline-block text-center text-sm sm:text-base"
                >
                    {t("cta")}
                </Link>
            </div>

            {/* Image Section */}
            <div
                className="md:w-1/2 relative z-10 transition-all duration-500"
                style={{
                    opacity: isTransitioning ? 0 : 1,
                    transform: isTransitioning ? 'scale(0.9)' : 'scale(1)',
                }}
            >
                <div className="absolute inset-0 flex justify-center items-center -z-10">
                    <div className={`${slide.glowColor} opacity-50 rounded-full blur-3xl w-48 h-48 sm:w-96 sm:h-96 transition-colors duration-700`} />
                </div>
                <Image
                    src={slide.heroImage}
                    alt={slide.type === 'dynamic' && slide.name ? slide.name : t("imageAlt")}
                    width={180}
                    height={180}
                    className="w-full max-w-[120px] sm:max-w-xs mx-auto rounded-2xl"
                />
            </div>
        </div>
    );
}

export default function BannerSection({ banners = [], isPending = false }: BannerSectionProps) {
    const t = useTranslations("home.banner");
    const [current, setCurrent] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);

    // Slide 1: statis default, Slide 2: Galeri Maduku, Slide 3+: dari API (banner index 6, 7, dst.)
    const slides = useMemo(() => {
        const dynamicBanners = banners.slice(6, 8);
        const dynamicSlides: DynamicSlide[] = dynamicBanners.map((banner, i) => ({
            bgImage: '/images/background-banner-background.jpg',
            innerBg: '/images/banner-background.jpg',
            heroImage: banner.url,
            glowColor: GLOW_COLORS[i % GLOW_COLORS.length],
            type: 'dynamic',
            link: banner.path || '/products',
            name: banner.name,
            description: banner.description,
        }));
        return [STATIC_SLIDE, GALERI_MADUKU_SLIDE, ...dynamicSlides] as Slide[];
    }, [banners]);

    const goTo = useCallback((index: number) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setCurrent(index);
        setTimeout(() => setIsTransitioning(false), 600);
    }, [isTransitioning]);

    const next = useCallback(() => {
        goTo((current + 1) % slides.length);
    }, [current, goTo, slides.length]);

    useEffect(() => {
        if (slides.length <= 1) return;
        const timer = setInterval(next, 3500);
        return () => clearInterval(timer);
    }, [next, slides.length]);

    const slide = slides[current];
    const isGaleriMaduku = slide.type === 'static' && slide.variant === 'galeri-maduku';

    return (
        <section
            className={`text-white py-3 sm:py-5 rounded-3xl relative w-full overflow-hidden transition-colors duration-700 ${isGaleriMaduku ? 'bg-[#0a0a0a]' : ''}`}
            style={!isGaleriMaduku ? {
                backgroundImage: `url("${slide.bgImage}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            } : undefined}
        >
            <div className="w-full max-w-full mx-auto px-2 sm:px-6 lg:px-16">
                {isGaleriMaduku ? (
                    <GaleriMadukuSlide isTransitioning={isTransitioning} t={t} />
                ) : (
                    <DefaultSlide slide={slide} isTransitioning={isTransitioning} t={t} />
                )}

                {/* Dots Indicator */}
                {slides.length > 1 && (
                    <div className="flex justify-center gap-2 mt-3 sm:mt-4">
                        {slides.map((s, idx) => {
                            const isActive = idx === current;
                            const isMadukuDot = s.type === 'static' && s.variant === 'galeri-maduku';
                            return (
                                <button
                                    key={idx}
                                    onClick={() => goTo(idx)}
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                        isActive
                                            ? `w-8 ${isMadukuDot || isGaleriMaduku ? 'bg-yellow-400' : 'bg-white'}`
                                            : `w-2 ${isGaleriMaduku ? 'bg-white/30 hover:bg-white/50' : 'bg-white/50 hover:bg-white/70'}`
                                    }`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
