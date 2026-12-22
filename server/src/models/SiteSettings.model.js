import mongoose from 'mongoose';

const navItemSubSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const socialLinkSubSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    icon: { type: String, trim: true, default: 'link' },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
      immutable: true,
    },
    siteName: { type: String, required: true, trim: true },
    developerName: { type: String, required: true, trim: true },
    initials: { type: String, trim: true, default: '' },
    role: { type: String, trim: true, default: '' },
    tagline: { type: String, trim: true, default: '' },
    logoUrl: { type: String, trim: true, default: '' },
    faviconUrl: { type: String, trim: true, default: '' },
    profileImageUrl: { type: String, trim: true, default: '' },
    resumeUrl: { type: String, trim: true, default: '' },
    publicEmail: { type: String, required: true, trim: true, lowercase: true },
    location: { type: String, trim: true, default: '' },
    responseTime: { type: String, trim: true, default: '' },
    navItems: { type: [navItemSubSchema], default: [] },
    socialLinks: { type: [socialLinkSubSchema], default: [] },
    theme: {
      accentColor: { type: String, trim: true, default: '#4D8EFF' },
      mode: { type: String, enum: ['dark'], default: 'dark' },
    },
    footer: {
      copyright: { type: String, trim: true, default: '' },
      note: { type: String, trim: true, default: '' },
    },
    availability: {
      label: { type: String, trim: true, default: '' },
      active: { type: Boolean, default: true },
    },
    seoDefaults: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
      ogImage: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export const SiteSettings =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
