import React from 'react';
import Navbar from './components/Navbar';
import AnimatedHero3D from './components/AnimatedHero3D';
import About from './components/About';
import Services from './components/Services';
import Projects from './components/Projects';
import Process from './components/Process';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import GlobalFX from './components/GlobalFX';
import './index.css';
import './App.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  return (
    <div className="app-container">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <GlobalFX />

      <div style={{ position: 'relative', zIndex: 10 }}>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <AnimatedHero3D />
          <About />
          <Services />
          <Projects />
          <Process />
          <Experience />
          <Skills />
          <Achievements />
          <Contact />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
