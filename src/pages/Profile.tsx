import React from "react";
import { PageBanner } from "../components/PageBanner";
import { useProfileData } from "./profilePage/hooks/useProfileData";
import { VisionMission } from "./profilePage/components/VisionMission";
import { StructureSection } from "./profilePage/components/StructureSection";
import { Timeline } from "./profilePage/components/Timeline";
import { GallerySection } from "./profilePage/components/GallerySection";

export const Profile: React.FC = () => {
  const { structure, gallery } = useProfileData();

  return (
    <div id="profile-page" className="bg-slate-50/55 min-h-screen">
      <PageBanner
        eyebrow="Mengenal UMP"
        title="Profil Sentra Halal UMP"
        description="Sentra Halal Universitas Muhammadiyah Purwokerto hadir sebagai pusat unggulan dalam pendampingan sertifikasi halal, penelitian, edukasi, dan pengembangan industri halal."
      />
      <VisionMission />
      <StructureSection members={structure} />
      <Timeline />
      <GallerySection items={gallery} />
    </div>
  );
};
