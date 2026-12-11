import type { ComponentType } from "react";
import AboutIntroSection from "@/components/sections/AboutIntroSection";
import AwardsSection from "@/components/sections/AwardsSection";
import BlogsSection from "@/components/sections/BlogsSection";
import BrandWorkSection from "@/components/sections/BrandWorkSection";
import BrandingIntroSection from "@/components/sections/BrandingIntroSection";
import BrandingProcessSection from "@/components/sections/BrandingProcessSection";
import BrandingServicesSection from "@/components/sections/BrandingServicesSection";
import BrandingWorkSection from "@/components/sections/BrandingWorkSection";
import BriefingProcessSection from "@/components/sections/BriefingProcessSection";
import ChallengesSection from "@/components/sections/ChallengesSection";
import ClientsSection from "@/components/sections/ClientsSection";
import ComponentsSection from "@/components/sections/ComponentsSection";
import ContactSection from "@/components/sections/ContactSection";
import CreativeProcessSection from "@/components/sections/CreativeProcessSection";
import CtaSection from "@/components/sections/CtaSection";
import FaqsSection from "@/components/sections/FaqsSection";
import GraphicWorksSection from "@/components/sections/GraphicWorksSection";
import HomeBlogsSection from "@/components/sections/HomeBlogsSection";
import IndustriesHeroBannerSection from "@/components/sections/IndustriesHeroBannerSection";
import IndustriesSection from "@/components/sections/IndustriesSection";
import IndustryClientsSection from "@/components/sections/IndustryClientsSection";
import IndustryOurServicesSection from "@/components/sections/IndustryOurServicesSection";
import MainBannerSection from "@/components/sections/MainBannerSection";
import OurProcessSection from "@/components/sections/OurProcessSection";
import OurWorkBannerSection from "@/components/sections/OurWorkBannerSection";
import OurWorkSection from "@/components/sections/OurWorkSection";
import PortfolioSection from "@/components/sections/PortfolioSection";
import ProcessHeroBannerSection from "@/components/sections/ProcessHeroBannerSection";
import QualityProcessSection from "@/components/sections/QualityProcessSection";
import SeoWorkSection from "@/components/sections/SeoWorkSection";
import ServiceWorkSection from "@/components/sections/ServiceWorkSection";
import ServicesSection from "@/components/sections/ServicesSection";
import ShortAnswerSection from "@/components/sections/ShortAnswerSection";
import SubservicesBannerSection from "@/components/sections/SubservicesBannerSection";
import TeamsSection from "@/components/sections/TeamsSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import TheChallengesSection from "@/components/sections/TheChallengesSection";
import TwoColumnImageAndContentSection from "@/components/sections/TwoColumnImageAndContentSection";
import VideoWorkSection from "@/components/sections/VideoWorkSection";
import VisionariesSection from "@/components/sections/VisionariesSection";
import WebWorkSection from "@/components/sections/WebWorkSection";
import WorkAboutSection from "@/components/sections/WorkAboutSection";
import WorkBannerSection from "@/components/sections/WorkBannerSection";
import WorkBrandInActionSection from "@/components/sections/WorkBrandInActionSection";
import WorkChallengeSection from "@/components/sections/WorkChallengeSection";
import WorkFindingsSection from "@/components/sections/WorkFindingsSection";
import WorkImpactSection from "@/components/sections/WorkImpactSection";
import WorkIntroSection from "@/components/sections/WorkIntroSection";
import WorkSolutionSection from "@/components/sections/WorkSolutionSection";
import AllWorks from "@/components/sections/all_works";
import type { BaseSectionData } from "@/types/sections";

export type SectionComponent<TData extends BaseSectionData = BaseSectionData> =
  ComponentType<TData>;

/**
 * Registry mapping every WordPress ACF Flexible Content `acf_fc_layout`
 * from the `honeycomb0` theme to its Next.js React component.
 */
export const sectionRegistry: Record<string, SectionComponent> = {
  about_intro: AboutIntroSection,
  awards: AwardsSection,
  blogs: BlogsSection,
  brand_work: BrandWorkSection,
  branding_intro: BrandingIntroSection,
  branding_process: BrandingProcessSection,
  branding_services: BrandingServicesSection,
  branding_work: BrandingWorkSection,
  briefing_process: BriefingProcessSection,
  challenges: ChallengesSection,
  clients: ClientsSection,
  components: ComponentsSection,
  contact: ContactSection,
  creative_process: CreativeProcessSection,
  cta: CtaSection,
  faqs: FaqsSection,
  graphic_works: GraphicWorksSection,
  home_blogs: HomeBlogsSection,
  industries: IndustriesSection,
  industries_hero_banner: IndustriesHeroBannerSection,
  industry_clients: IndustryClientsSection,
  industry_our_services: IndustryOurServicesSection,
  main_banner: MainBannerSection,
  our_process: OurProcessSection,
  our_work: OurWorkSection,
  our_work_banner: OurWorkBannerSection,
  portfolio: PortfolioSection,
  process_hero_banner: ProcessHeroBannerSection,
  quality_process: QualityProcessSection,
  seo_work: SeoWorkSection,
  service_work: ServiceWorkSection,
  services: ServicesSection,
  short_answer: ShortAnswerSection,
  subservices_banner: SubservicesBannerSection,
  teams: TeamsSection,
  testimonials: TestimonialsSection,
  the_challenges: TheChallengesSection,
  two_column_image_and_content: TwoColumnImageAndContentSection,
  video_work: VideoWorkSection,
  visionaries: VisionariesSection,
  web_work: WebWorkSection,
  work_about: WorkAboutSection,
  work_banner: WorkBannerSection,
  work_brand_in_action: WorkBrandInActionSection,
  work_challenge: WorkChallengeSection,
  work_findings: WorkFindingsSection,
  work_impact: WorkImpactSection,
  work_intro: WorkIntroSection,
  work_solution: WorkSolutionSection,
  all_works: AllWorks,
};

export function getSectionComponent(
  layoutName: string,
): SectionComponent | undefined {
  return sectionRegistry[layoutName];
}
