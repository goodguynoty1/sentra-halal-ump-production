import React from "react";
import { Hero } from "./homePage/components/Hero";
import { StatsSection } from "./homePage/components/StatsSection";
import { TrainingsSection } from "./homePage/components/TrainingsSection";
import { LatestNewsSection } from "./homePage/components/LatestNewsSection";
import { CtaSection } from "./homePage/components/CtaSection";

export const Home: React.FC = () => (
  <div id="home-page" className="bg-slate-50 min-h-screen">
    <Hero />
    <StatsSection />
    <TrainingsSection />
    <LatestNewsSection />
    <CtaSection />
  </div>
);
