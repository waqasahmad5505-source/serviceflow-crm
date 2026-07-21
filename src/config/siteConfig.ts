import { junkRemovalConfig } from "./junkRemovalConfig";
import { plumbingConfig } from "./plumbingConfig";

// WHITE-LABEL CRM + WEBSITE SWITCHBOARD
// To swap the entire public marketing website between businesses,
// simply change the exported variable below to 'plumbingConfig' or back to 'junkRemovalConfig'.
// No component code edits are required!

export const siteConfig = junkRemovalConfig;

// Export the profiles so other components can query or select them if needed
export const availableConfigs = {
  junkRemoval: junkRemovalConfig,
  plumbing: plumbingConfig
};
export type SiteConfig = typeof junkRemovalConfig;
export type ServiceConfig = typeof junkRemovalConfig.services[0];
export type TestimonialConfig = typeof junkRemovalConfig.testimonials[0];
export type FaqConfig = typeof junkRemovalConfig.faqList[0];
export type FeatureConfig = typeof junkRemovalConfig.features[0];
export type ProcessStepConfig = typeof junkRemovalConfig.processSteps[0];
export type GalleryImageConfig = typeof junkRemovalConfig.galleryImages[0];
export type StatConfig = typeof junkRemovalConfig.heroStats[0];
