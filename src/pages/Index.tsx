import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Ministries from "@/components/Ministries";
import Events from "@/components/Events";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Devotional from "@/components/Devotional";
import SEO from "@/components/SEO";
import StudiesHomeSection from "@/components/studies/StudiesHomeSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="AD Ministério Missionário"
        description="Venha fazer parte da nossa comunidade de fé. Conheça a Assembleia de Deus Ministério Missionário, acompanhe nossa programação e envie seu pedido de oração."
        path="/"
      />
      <Header />
      <main>
        <Hero />
        {/* <Ministries /> */}
        <Events />
        <Gallery />
        {/* <About /> */}
        <Devotional />
        <StudiesHomeSection />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
