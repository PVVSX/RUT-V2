import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Loader2 } from "lucide-react";
import { Layout } from "@/components/frontend/layout/Layout";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
const ASSET_BASE = (import.meta.env.VITE_ASSET_URL ?? API_URL).replace(/\/api$/, "");

interface AboutData {
  name: string;
  title: string;
  profileImage: string;
  artistStatement: string;
  biography: string;
  exhibitions: string[];
}

const resolveImage = (path?: string) => {
  if (!path) return "";
  if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("blob:")) return path;
  if (path.startsWith("/")) return path;
  return `${ASSET_BASE}/assets/about/${path}`;
};

const About = () => {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const res = await fetch(`${API_URL}/about`);
        if (res.ok) {
          const data = await res.json();
          setAboutData(data);
        }
      } catch (error) {
        console.error("Failed to load about data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAbout();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin" size={32} />
        </div>
      </Layout>
    );
  }

  if (!aboutData) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Could not load about data.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-28 pb-20 md:pt-36 md:pb-32">
        <div className="container mx-auto px-6 lg:px-12">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 md:mb-24"
          >
            <h1 className="section-title">About</h1>
          </motion.div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Artist Portrait */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={resolveImage(aboutData.profileImage)}
                  alt={aboutData.name}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = "")}
                />
              </div>
            </motion.div>

            {/* Biography */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-8"
            >
              {/* Name & Title */}
              <div>
                <h2 className="font-serif text-3xl md:text-4xl mb-2">
                  {aboutData.name}
                </h2>
                <p className="text-muted-foreground tracking-wider uppercase text-sm">
                  {aboutData.title}
                </p>
              </div>

              {/* Artist Statement */}
              {aboutData.artistStatement && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl tracking-wide">
                    Artist Statement
                  </h3>
                  <p className="body-text">
                    {aboutData.artistStatement}
                  </p>
                </div>
              )}

              {/* Biography */}
              {aboutData.biography && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl tracking-wide">Biography</h3>
                  <div className="body-text space-y-3">
                    <p>{aboutData.biography}</p>
                  </div>
                </div>
              )}

              {/* Selected Exhibitions */}
              {aboutData.exhibitions && aboutData.exhibitions.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl tracking-wide">
                    Selected Exhibitions
                  </h3>
                  <ul className="body-text space-y-2">
                    {aboutData.exhibitions.map((ex, i) => (
                      <li key={i}>{ex}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CV Download */}
              <div className="pt-4">
                <a
                  href="#"
                  className="inline-flex items-center gap-2 text-sm tracking-wider uppercase border border-foreground px-6 py-3 hover:bg-foreground hover:text-background transition-colors"
                >
                  <Download size={16} />
                  Download CV (PDF)
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default About;
