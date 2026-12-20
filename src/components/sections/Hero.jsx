import React, { memo } from 'react';
import { motion } from 'framer-motion';
import TypingHero from "../TypingHero";
import TiltCard from "../TiltCard";
import DownloadBtn from "../DownloadBtn";
import { PERSONAL } from "../../data";

// Minimal, calm animation variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 }
  }
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
  }
};

const imageVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 }
  }
};

const Hero = memo(({ navTo }) => {
  return (
    <section className="hero" id="home">
      <div className="container hero-content">
        {/* Left: Text Block */}
        <motion.div
          className="hero-text-block"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.span
            className="section-subtitle hero-subtitle"
            variants={fadeUpVariants}
          >
            Software Engineer &amp; Full Stack Developer
          </motion.span>

          <motion.h1 className="hero-title" variants={fadeUpVariants}>
            I Am <span className="grad-text">Suriya C</span><br />
            <TypingHero />
          </motion.h1>

          <motion.p className="hero-desc" variants={fadeUpVariants}>
            I build <span className="accent-text">AI-powered</span> web applications using{" "}
            <span className="accent-text">Django</span> &amp;{" "}
            <span className="accent-text">Machine Learning</span>.
          </motion.p>

          <motion.ul className="hero-highlights" variants={containerVariants}>
            {[
              "Developing <strong>Scalable Backend with Python &amp; Django</strong>",
              "Integrating <strong>AI to Solve Real-World Challenges</strong>",
              "Crafting <strong>High-Performance Web Experiences</strong>"
            ].map((item, i) => (
              <motion.li key={i} variants={fadeUpVariants}>
                <span className="highlight-icon">→</span>
                <span dangerouslySetInnerHTML={{ __html: item }} />
              </motion.li>
            ))}
          </motion.ul>

          <motion.div className="hero-btns" variants={fadeUpVariants}>
            <button className="btn btn-primary" onClick={() => navTo("projects")}>
              Explore My Work
            </button>
            <DownloadBtn label="Download CV" className="btn btn-outline" />
          </motion.div>
        </motion.div>

        {/* Right: Profile Image */}
        <motion.div
          className="hero-profile-container"
          variants={imageVariants}
          initial="hidden"
          animate="visible"
        >
          <TiltCard>
            <img
              src="/suriya_img.webp"
              srcSet="/suriya_img_mobile.webp 400w, /suriya_img.webp 800w"
              sizes="(max-width: 768px) 400px, 800px"
              alt={PERSONAL.name}
              className="hero-profile-img"
              width="450"
              height="450"
              style={{ aspectRatio: "1 / 1" }}
              fetchPriority="high"
              decoding="async"
              onError={(e) => { e.target.src = "/suriya_img.webp"; }}
            />
            <div className="hero-img-overlay"></div>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
});

export default Hero;
