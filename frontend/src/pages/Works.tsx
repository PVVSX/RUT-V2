import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/frontend/layout/Layout";
import { Lightbox } from "@/components/frontend/ui/Lightbox";
import { AlbumCard } from "@/components/frontend/ui/AlbumCard";
import { portfolioAlbums, Album } from "@/data/portfolio";
import { ArrowLeft } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
const ASSET_BASE = (import.meta.env.VITE_ASSET_URL ?? API_URL).replace(/\/api$/, "");

const resolveMedia = (path?: string, opts?: { category?: string; folderName?: string; map?: Record<string, string> }) => {
  if (!path) return "";
  if (opts?.map && opts.map[path]) return opts.map[path];
  if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("blob:")) return path;
  if (path.startsWith("/")) return path;
  if (opts?.category && opts.folderName) return `${ASSET_BASE}/assets/${opts.category}/${opts.folderName}/${path}`;
  if (opts?.category) return `${ASSET_BASE}/assets/${opts.category}/${path}`;
  return `${ASSET_BASE}/assets/${path}`;
};

const mapApiAlbumToAlbum = (albumData: any): Album => {
  const folderName = albumData.folderName ?? albumData.title?.replace(/\s+/g, "_") ?? "album";
  const sourceMap = albumData.photoSources ?? {};
  const photosArray = Array.isArray(albumData.photos) ? albumData.photos : [];

  const photos = photosArray.map((photo: any, index: number) => {
    const name = typeof photo === "string" ? photo : photo?.filename || `photo-${index + 1}.jpg`;
    const src = resolveMedia(typeof photo === "string" ? photo : photo?.src || name, {
      category: albumData.category,
      folderName,
      map: sourceMap,
    });
    return {
      id: `${albumData.id}-${name}-${index}`,
      src,
      fileName: name,
      title: "",
      aspect: index % 3 === 0 ? "tall" : "wide",
    };
  });

  const cover = resolveMedia(albumData.coverImage || photosArray[0], {
    category: albumData.category,
    folderName,
    map: sourceMap,
  }) || photos[0]?.src || "";

  return {
    id: albumData.id,
    title: albumData.title,
    category: albumData.category,
    folderName,
    coverImage: cover,
    date: albumData.date ?? "2024",
    description: albumData.description ?? `Collection: ${albumData.title}`,
    photos,
  };
};

const categories = [
  { id: "all", label: "All" },
  { id: "portraits", label: "Portraits" },
  { id: "landscapes", label: "Landscapes" },
  { id: "street", label: "Street" },
  { id: "documentary", label: "Documentary" },
];

const Works = () => {
  const [albums, setAlbums] = useState<Album[]>(portfolioAlbums);
  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);

  // Lightbox State
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Load albums from API (offline mock will respond if backend is absent)
  useEffect(() => {
    const loadAlbums = async () => {
      try {
        setLoadingAlbums(true);
        const res = await fetch(`${API_URL}/albums`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setAlbums(data.map(mapApiAlbumToAlbum));
      } catch (err) {
        // Fallback to bundled albums if API is unavailable
        console.warn("[Works] Using bundled albums (API offline).", err);
        setAlbums(portfolioAlbums);
      } finally {
        setLoadingAlbums(false);
      }
    };
    loadAlbums();
  }, []);

  // Filter Albums
  const filteredAlbums =
    activeCategory === "all"
      ? albums
      : albums.filter((album) => album.category === activeCategory);

  // LIMIT TO 5 ALBUMS as requested
  const displayedAlbums = filteredAlbums.slice(0, 5);

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const lightboxImages = selectedAlbum
    ? selectedAlbum.photos.map((img) => ({
      src: img.src,
      title: img.title,
      caption: img.caption,
    }))
    : [];

  return (
    <Layout>
      <div className="pt-28 pb-20 md:pt-36 md:pb-32">
        <div className="container mx-auto px-6 lg:px-12">

          <AnimatePresence mode="wait">
            {!selectedAlbum ? (
              // ALBUM LIST VIEW
              <motion.div
                key="album-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Page Header */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-12 md:mb-16"
                >
                  <h1 className="section-title mb-6">Selected Works</h1>
                  <p className="body-text max-w-2xl">
                    A curated collection of photographs organized by albums.
                    Select an album to view the complete series.
                  </p>
                </motion.div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-4 mb-12">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`text-sm tracking-wider uppercase transition-all pb-1 border-b-2 ${activeCategory === cat.id
                        ? "text-foreground border-foreground"
                        : "text-muted-foreground border-transparent hover:text-foreground"
                        }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Album Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {displayedAlbums.map((album, index) => (
                    <AlbumCard
                      key={album.id}
                      album={album}
                      index={index}
                      onClick={setSelectedAlbum}
                    />
                  ))}
                </div>

                {loadingAlbums && (
                  <p className="text-muted-foreground py-10">Loading albums...</p>
                )}
                {!loadingAlbums && displayedAlbums.length === 0 && (
                  <p className="text-muted-foreground py-10">No albums found in this category.</p>
                )}
              </motion.div>
            ) : (
              // ALBUM DETAIL VIEW
              <motion.div
                key="album-detail"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                {/* Back Button */}
                <button
                  onClick={() => setSelectedAlbum(null)}
                  className="flex items-center gap-2 text-sm uppercase tracking-wider text-muted-foreground hover:text-foreground mb-8 transition-colors"
                >
                  <ArrowLeft size={16} /> Back to Albums
                </button>

                {/* Album Header */}
                <div className="mb-12">
                  <h1 className="section-title mb-4">{selectedAlbum.title}</h1>
                  <p className="body-text max-w-2xl text-muted-foreground">
                    {selectedAlbum.description}
                  </p>
                </div>

                {/* Photo Grid (Masonry style) */}
                <div className="masonry-grid">
                  {selectedAlbum.photos.map((image, index) => (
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
                          className={`relative overflow-hidden ${image.aspect === "tall" ? "aspect-[3/4]" : "aspect-[4/3]"
                            }`}
                        >
                          <img
                            src={image.src}
                            alt=""
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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
