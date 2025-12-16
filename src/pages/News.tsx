import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/frontend/layout/Layout";
import workshop1 from "@/assets/news/workshop-1.jpg";
import landscape1 from "@/assets/portfolio/landscape-1.jpg";
import temple1 from "@/assets/portfolio/temple-1.jpg";
import portrait1 from "@/assets/portfolio/portrait-1.jpg";

const allNews = [
  {
    id: 1,
    image: workshop1,
    date: "Aug 29, 2025",
    title: "2026 Thailand Workshop",
    excerpt:
      "Explore the vibrant streets of Bangkok and the ancient temples of Chiang Mai in this exclusive photography workshop.",
    details: [
      "Session 1: June 15 - 21, 2026 (SOLD OUT)",
      "Session 2: June 22 - 28, 2026",
    ],
  },
  {
    id: 2,
    image: landscape1,
    date: "Aug 8, 2025",
    title: "Mountain Photography Tour",
    excerpt:
      "Join our extraordinary adventure through the misty mountains and capture breathtaking landscapes at golden hour. Perfect for landscape enthusiasts.",
  },
  {
    id: 3,
    image: temple1,
    date: "Nov 18, 2024",
    title: "Online Masterclass",
    excerpt:
      "Learn the art of documentary photography from the comfort of your home with our comprehensive online course covering composition, lighting, and storytelling.",
  },
  {
    id: 4,
    image: portrait1,
    date: "Oct 5, 2024",
    title: "Portrait Photography Exhibition",
    excerpt:
      'Opening soon: "Faces of Asia" - A collection of portraits documenting the diverse cultures and people across Southeast Asia.',
  },
];

const News = () => {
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
            <h1 className="section-title mb-6">News & Workshops</h1>
            <p className="body-text max-w-2xl">
              Stay updated with upcoming workshops, exhibitions, and
              announcements. Join our photography community and learn from
              hands-on experiences.
            </p>
          </motion.div>

          {/* News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {allNews.map((item, index) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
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
                    <p className="inline-flex items-center gap-2 text-sm text-foreground underline underline-offset-4 pt-2 group-hover:gap-3 transition-all">
                      More Information
                      <ArrowRight size={14} />
                    </p>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default News;
