import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { portfolioAlbums } from "@/data/portfolio";

export const FeaturedWorks = () => {
  // Select first 4 albums to display
  const displayedWorks = portfolioAlbums.slice(0, 4);

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="section-title">Selected Works</h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link
              to="/works"
              className="hidden md:flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-foreground transition-colors group"
            >
              View all works
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </motion.div>
        </div>

        {/* Works Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {displayedWorks.map((album, index) => (
            <motion.div
              key={album.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link
                to="/works"
                className="group block relative overflow-hidden aspect-[3/4]"
              >
                <img
                  src={album.coverImage}
                  alt={album.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-overlay/0 group-hover:bg-overlay/30 transition-colors duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-overlay/70 to-transparent">
                  <h3 className="font-serif text-xl text-primary-foreground">
                    {album.title}
                  </h3>
                  <p className="text-primary-foreground/80 text-xs uppercase tracking-wider mt-1">
                    {album.category}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Mobile View All Link */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 md:hidden text-center"
        >
          <Link
            to="/works"
            className="inline-flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            View all works
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
