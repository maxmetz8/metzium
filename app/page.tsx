import Hero from "@/components/Hero";
import SmartHome from "@/components/SmartHome";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import About from "@/components/About";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Hero />
      <SmartHome />
      <Services />
      <Projects />
      <About />
      <Footer />
    </div>
  );
}
