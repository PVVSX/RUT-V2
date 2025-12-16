import { useState } from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/frontend/layout/Layout";
import { Lightbox } from "@/components/frontend/ui/Lightbox";
import portrait1 from "@/assets/portfolio/portrait-1.jpg";
import landscape1 from "@/assets/portfolio/landscape-1.jpg";
import street1 from "@/assets/portfolio/street-1.jpg";
import temple1 from "@/assets/portfolio/temple-1.jpg";
import heroMain from "@/assets/hero-main.jpg";

const categories = [
  { id: "all", label: "All" },
  { id: "portraits", label: "Portraits" },
  { id: "landscapes", label: "Landscapes" },
  { id: "street", label: "Street" },
  { id: "documentary", label: "Documentary" },
];

const portfolioImages = [
  {
    id: 1,
    src: portrait1,
    title: "The Elder",
    caption: "A portrait capturing wisdom and life experience in rural Thailand.",
    category: "portraits",
    aspect: "tall",
  },
  {
    id: 2,
    src: landscape1,
    title: "Golden Dawn",
    caption: "Misty mountains at sunrise, Northern Thailand.",
    category: "landscapes",
    aspect: "wide",
  },
  {
    id: 3,
    src: street1,
    title: "Market Life",
    caption: "The vibrant energy of a local market in Southeast Asia.",
    category: "street",
    aspect: "wide",
  },
  {
    id: 4,
    src: temple1,
    title: "Morning Rituals",
    caption: "Buddhist monks beginning their daily journey at dawn.",
    category: "documentary",
    aspect: "wide",
  },
  {
    id: 5,
    src: heroMain,
    title: "The Photographer",
    caption: "Behind the lens - capturing the moment.",
    category: "documentary",
    aspect: "wide",
  },
];

const Works = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const filteredImages =
    activeCategory === "all"
      ? portfolioImages
      : portfolioImages.filter((img) => img.category === activeCategory);

  const lightboxImages = filteredImages.map((img) => ({
    src: img.src,
    title: img.title,
    caption: img.caption,
  }));

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  return (
    <Layout>
      <div className="pt-28 pb-20 md:pt-36 md:pb-32">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 md:mb-16"
          >
            <h1 className="section-title mb-6">Selected Works</h1>
            <p className="body-text max-w-2xl">
              A curated collection of photographs from my journeys across Asia
              and beyond, capturing the essence of human stories and natural
              beauty.
            </p>
          </motion.div>

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-4 mb-12"
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`text-sm tracking-wider uppercase transition-all pb-1 border-b-2 ${
                  activeCategory === cat.id
                    ? "text-foreground border-foreground"
                    : "text-muted-foreground border-transparent hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </motion.div>

          {/* Masonry Gallery */}
          <div className="masonry-grid">
            {filteredImages.map((image, index) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="masonry-item"
              >
                <button
                  onClick={() => openLightbox(index)}
                  className="group block w-full overflow-hidden cursor-zoom-in"
                >
                  <div
                    className={`relative overflow-hidden ${
                      image.aspect === "tall" ? "aspect-[3/4]" : "aspect-[4/3]"
                    }`}
                  >
                    <img
                      src={image.src}
                      alt={image.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-overlay/0 group-hover:bg-overlay/40 transition-colors duration-500 flex items-end p-6">
                      <div className="translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                        <h3 className="font-serif text-xl text-primary-foreground">
                          {image.title}
                        </h3>
                        <p className="text-sm text-primary-foreground/80 mt-1">
                          {image.category}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <Lightbox
        images={lightboxImages}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onPrevious={() =>
          setCurrentImageIndex((prev) => Math.max(0, prev - 1))
        }
        onNext={() =>
          setCurrentImageIndex((prev) =>
            Math.min(lightboxImages.length - 1, prev + 1)
          )
        }
      />
    </Layout>
  );
};

export default Works;
