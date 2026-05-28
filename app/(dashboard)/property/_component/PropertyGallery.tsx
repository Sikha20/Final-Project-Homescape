"use client";
import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

interface PropertyGalleryProps {
  images: string[];
}

const PropertyGallery = ({ images = [] }: PropertyGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const displayImages = images.length > 0 ? images : ["/placeholder-image.jpg"];

  const handleThumbnailClick = (index: number) => {
    setActiveIndex(index);
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setShowLightbox(true);
  };

  const nextLightboxImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % displayImages.length);
  };

  const prevLightboxImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-auto lg:h-[500px]">
      {/* Main Image View */}
      <div className="w-full lg:w-3/4 h-[350px] lg:h-full relative rounded-2xl overflow-hidden shadow-lg group">
        <Image
          src={displayImages[activeIndex]}
          fill
          className="object-cover transition-transform duration-700 hover:scale-105 cursor-pointer"
          alt="Main Property View"
          priority
          onClick={() => openLightbox(activeIndex)}
        />
        
        {/* Navigation Arrows for Main View */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev + 1) % displayImages.length);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}

        <button 
          onClick={() => openLightbox(activeIndex)}
          className="absolute bottom-4 right-4 p-2.5 rounded-full bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors z-10 sm:block hidden"
        >
          <Maximize2 size={20} />
        </button>
      </div>

      {/* Thumbnails Sidebar */}
      <div className="w-full lg:w-1/4 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto hidden-scrollbar pb-2 lg:pb-0 h-full max-h-[500px]">
        {displayImages.map((img, index) => (
          <div
            key={index}
            onClick={() => handleThumbnailClick(index)}
            className={`relative min-w-[120px] lg:w-full h-[100px] lg:h-[120px] rounded-xl overflow-hidden shadow-sm shrink-0 cursor-pointer transition-all border-2 ${
              index === activeIndex ? "border-[#789274] ring-2 ring-[#789274]/20" : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <Image
              src={img}
              fill
              className="object-cover"
              alt={`Property Thumbnail ${index + 1}`}
            />
          </div>
        ))}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {showLightbox && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center animate-in fade-in duration-300"
          onClick={() => setShowLightbox(false)}
        >
          <button 
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-[10000]"
            onClick={() => setShowLightbox(false)}
          >
            <X size={32} />
          </button>
          
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <button 
              className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-[10000]"
              onClick={prevLightboxImage}
            >
              <ChevronLeft size={40} />
            </button>
            
            <div className="relative max-w-5xl w-full h-[80vh]">
              <Image
                src={displayImages[lightboxIndex]}
                fill
                className="object-contain"
                alt="Enlarged view"
              />
            </div>
            
            <button 
              className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-[10000]"
              onClick={nextLightboxImage}
            >
              <ChevronRight size={40} />
            </button>

            {/* Lightbox Index Indicator */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-lg font-medium">
              {lightboxIndex + 1} / {displayImages.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyGallery;
