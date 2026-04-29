import Navbar       from "@/components/Navbar";
import Hero         from "@/components/Hero";
import Stats        from "@/components/Stats";
import Features     from "@/components/Features";
import HowItWorks   from "@/components/HowItWorks";
import Pricing      from "@/components/Pricing";
import Demo         from "@/components/Demo";
import Footer       from "@/components/Footer";
import ExplorePage from "./explore/page";

export default function Home() {
  return (
    <main style={{ background: "#050816", minHeight: "100vh" }}>
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Pricing />
      <Demo />
      <Footer />
    </main>
  );
}