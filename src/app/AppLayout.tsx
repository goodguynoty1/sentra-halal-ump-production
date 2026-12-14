import React from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { WhatsAppFloat } from "../components/WhatsAppFloat";
import { AppRoutes } from "./AppRoutes";
import { ScrollToTop } from "../components/ScrollToTop";
import { PageTransition } from "../components/motion/PageTransition";

export const AppLayout: React.FC = () => {
  const isAdminPath = useLocation().pathname.startsWith("/admin");

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!isAdminPath && <Navbar />}
      <main className="flex-grow">
        <PageTransition>
          <AppRoutes />
        </PageTransition>
      </main>
      {!isAdminPath && <Footer />}
      {!isAdminPath && <WhatsAppFloat />}
    </div>
  );
};
