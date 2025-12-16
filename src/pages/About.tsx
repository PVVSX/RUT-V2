import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { Layout } from "@/components/frontend/layout/Layout";
import artistPortrait from "@/assets/about/artist-portrait.jpg";

const About = () => {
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
                  src={artistPortrait}
                  alt="The Photographer"
                  className="w-full h-full object-cover"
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
                  ช่างภาพสารคดี
                </h2>
                <p className="text-muted-foreground tracking-wider uppercase text-sm">
                  Documentary & Fine Art Photographer
                </p>
              </div>

              {/* Artist Statement */}
              <div className="space-y-4">
                <h3 className="font-serif text-xl tracking-wide">
                  Artist Statement
                </h3>
                <p className="body-text">
                  ข้าพเจ้าเชื่อว่าการถ่ายภาพเป็นมากกว่าการบันทึกภาพ
                  มันคือการเล่าเรื่องราวของมนุษย์ผ่านแสงและเงา
                  การเดินทางของข้าพเจ้าในฐานะช่างภาพเริ่มต้นจากความหลงใหลในวัฒนธรรมและผู้คน
                </p>
                <p className="body-text">
                  I believe photography is more than capturing images—it is
                  telling human stories through light and shadow. My journey as
                  a photographer began with a fascination for culture and
                  people. Through my lens, I seek to reveal the extraordinary in
                  the ordinary, to find beauty in everyday moments, and to
                  preserve fleeting instances of human connection.
                </p>
                <p className="body-text">
                  Each photograph is a collaboration between the subject, the
                  environment, and the moment itself. I approach every project
                  with patience and respect, allowing authentic stories to
                  unfold naturally.
                </p>
              </div>

              {/* Biography */}
              <div className="space-y-4">
                <h3 className="font-serif text-xl tracking-wide">Biography</h3>
                <div className="body-text space-y-3">
                  <p>
                    <strong>Education:</strong> Bachelor of Fine Arts in
                    Photography, Silpakorn University, Bangkok
                  </p>
                  <p>
                    <strong>Experience:</strong> Over 15 years of professional
                    photography experience, specializing in documentary and
                    portrait photography across Southeast Asia.
                  </p>
                </div>
              </div>

              {/* Selected Exhibitions */}
              <div className="space-y-4">
                <h3 className="font-serif text-xl tracking-wide">
                  Selected Exhibitions
                </h3>
                <ul className="body-text space-y-2">
                  <li>2024 — "Human Stories" Solo Exhibition, Bangkok Art Center</li>
                  <li>2023 — Asia Photo Festival, Tokyo</li>
                  <li>2022 — "Beyond Borders" Group Exhibition, Singapore</li>
                  <li>2021 — National Geographic Thailand Feature</li>
                  <li>2020 — "Light & Life" Solo Exhibition, Chiang Mai</li>
                </ul>
              </div>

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
