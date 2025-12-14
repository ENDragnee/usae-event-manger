"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { Button } from "@/components/ui/button"; // Assuming you have shadcn button

const HeroSection = () => {
  const images = [
    "/images/img.jpg",
    "/images/img1.jpg",
    "/images/img2.jpg",
    "/images/img3.jpg",
  ];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl ring-1 ring-slate-900/5">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        className="w-full h-[50vh] min-h-[400px] md:h-[500px]"
      >
        {images.map((src, index) => (
          <SwiperSlide key={index}>
            <div className="relative w-full h-full">
              <Image
                src={src}
                alt={`Event Slide ${index + 1}`}
                fill
                className="object-cover"
                priority={index === 0}
              />
              {/* Modern Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />

              {/* Text Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto">
                <span className="inline-block py-1 px-3 rounded-full bg-blue-600/90 text-white text-xs font-semibold tracking-wider mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  USAE-EVENTS 2024
                </span>
                <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight tracking-tight drop-shadow-md animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
                  Experience the Spirit of <span className="text-blue-400">Competition</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-200 mb-8 max-w-2xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
                  Discover amazing events, connect with athletes, and witness unforgettable moments.
                </p>
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
                  <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-full px-8">
                    View Schedules
                  </Button>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HeroSection;
