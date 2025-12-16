import { Layout } from "@/components/frontend/layout/Layout";
import { HeroSection } from "@/components/frontend/sections/HeroSection";
import { FeaturedWorks } from "@/components/frontend/sections/FeaturedWorks";
import { NewsSection } from "@/components/frontend/sections/NewsSection";

const Index = () => {
  return (
    <Layout headerVariant="transparent">
      <HeroSection />
      <FeaturedWorks />
      <NewsSection />
    </Layout>
  );
};

export default Index;
