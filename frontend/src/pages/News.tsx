import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/frontend/layout/Layout";
import workshop1 from "@/assets/news/workshop-1.jpg";
import landscape1 from "@/assets/portfolio/landscapes/Legacy_Landscapes/landscape-1.jpg";
import temple1 from "@/assets/portfolio/documentary/Legacy_Documentary/temple-1.jpg";
import portrait1 from "@/assets/portfolio/portraits/Legacy_Portraits/portrait-1.jpg";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
const ASSET_BASE = (import.meta.env.VITE_ASSET_URL ?? API_URL).replace(/\/api$/, "");

const News = () => {
  const [newsItems, setNewsItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch(`${API_URL}/news`);
        if (!res.ok) throw new Error("Failed to fetch news");
        const data = await res.json();
        setNewsItems(data);
      } catch (error) {
        console.error("Failed to load news", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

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
            <h1 className="section-title mb-6">NEWS</h1>
            <p className="body-text max-w-2xl">
              Stay updated with upcoming workshops, exhibitions, and
              announcements. Join our photography community and learn from
              hands-on experiences.
            </p>
          </motion.div>

          {/* News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {loading ? (
              <div className="col-span-full h-40 flex items-center justify-center text-muted-foreground">
                Loading news...
              </div>
            ) : newsItems.length === 0 ? (
              <div className="col-span-full h-40 flex items-center justify-center text-muted-foreground">
                No news avaiable at the moment.
              </div>
            ) : (
              newsItems.map((item, index) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="card-hover group"
                >
                  <Link to={`/news/${item.id}`} className="block">
                    <div className="aspect-[4/3] overflow-hidden mb-4 bg-muted">
                      <img
                        src={item.image ? (item.image.includes('http') ? item.image : `${ASSET_BASE}/assets/news/${item.image}`) : ""}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          // Fallback for hardcoded "legacy" images if they exist on frontend but not served by backend in same way?
                          // Actually, I should probably handle the initial data migration better.
                          // For now, let's assume valid URLs or migrated images.
                          e.currentTarget.src = "https://placehold.co/600x400?text=No+Image";
                        }}
                      />
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">{item.date}</p>
                      <h3 className="font-serif text-xl md:text-2xl text-foreground group-hover:text-foreground/80 transition-colors">
                        {item.title}
                      </h3>
                      <p className="body-text line-clamp-3">{item.excerpt}</p>
                      {item.details && item.details.length > 0 && (
                        <div className="text-sm text-foreground space-y-1 pt-2">
                          {item.details.map((detail: string, i: number) => (
                            <p key={i} className="font-medium">
                              {detail}
                            </p>
                          ))}
                        </div>
                      )}

                    </div>
                  </Link>
                </motion.article>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default News;
