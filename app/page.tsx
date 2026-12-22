import { getPortfolio } from "@/lib/github";
import Projects from "@/components/projects/Projects";
import Github from "@/components/github/Github";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/footer/Footer";
import Motion from "@/components/motion/Motion";
import About from "@/components/about/About";
import Skills from "@/components/skills/Skills";
import Launcher from "@/components/chatbot/Launcher";
import Nav from "@/components/nav/Nav";
import Hero from "@/components/hero/Hero";
export const revalidate = 3600;
export default async function Page() {
  const { projects, latest } = await getPortfolio();
  return (
    <div id="top">
      <Motion />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects projects={projects} />
        <Github latest={latest} />
        <Contact />
      </main>
      <Footer />
      <Launcher projects={projects} latest={latest} />
    </div>
  );
}
