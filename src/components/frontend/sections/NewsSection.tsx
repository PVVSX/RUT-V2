import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import workshop1 from "@/assets/news/workshop-1.jpg";
import landscape1 from "@/assets/portfolio/landscape-1.jpg";
import temple1 from "@/assets/portfolio/temple-1.jpg";

const newsItems = [
  {
    id: 1,
    image: workshop1,
    date: "Aug 29, 2025",
    title: "2026 Thailand Workshop",
    excerpt:
      "Explore the vibrant streets of Bangkok and the ancient temples of Chiang Mai in this exclusive photography workshop.",
    details: ["Session 1: June 15 - 21, 2026", "Session 2: June 22 - 28, 2026"],
  },
  {
    id: 2,
    image: landscape1,
    date: "Aug 8, 2025",
    title: "Mountain Photography Tour",
    excerpt:
      "Join our extraordinary adventure through the misty mountains and capture breathtaking landscapes at golden hour.",
    link: "More Information",
  },
  {
    id: 3,
    image: temple1,
    date: "Nov 18, 2024",
    title: "Online Masterclass",
    excerpt:
      "Learn the art of documentary photography from the comfort of your home with our comprehensive online course.",
    linkText: "Sign up here",
  },
];

export const NewsSection = () => {
  return (
    <section className="py-20 md:py-32 bg-secondary">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-12 md:mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="section-title"
          >
            News
          </motion.h2>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link
              to="/news"
              className="hidden md:flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-foreground transition-colors group"
            >
              View all news
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </motion.div>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {newsItems.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="card-hover group"
            >
              <Link to={`/news/${item.id}`} className="block">
                <div className="aspect-[4/3] overflow-hidden mb-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">{item.date}</p>
                  <h3 className="font-serif text-xl md:text-2xl text-foreground group-hover:text-foreground/80 transition-colors">
                    {item.title}
                  </h3>
                  <p className="body-text line-clamp-3">{item.excerpt}</p>
                  {item.details && (
                    <div className="text-sm text-foreground space-y-1 pt-2">
                      {item.details.map((detail, i) => (
                        <p key={i} className="font-medium">
                          {detail}
                        </p>
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-foreground underline underline-offset-4 pt-2">
                    More Information
                  </p>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>

        {/* Mobile View All Link */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 md:hidden text-center"
        >
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            View all news
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
