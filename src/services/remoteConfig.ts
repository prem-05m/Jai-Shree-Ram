export interface AnnouncementConfig {
  enabled: boolean;
  title: string;
  message: string;
  actionText: string;
  actionUrl: string;
}

export interface ContactConfig {
  badge: string;
  title: string;
  subtitle: string;
  email: string;
  website: string;
  websiteLabel: string;
  highlights: string[];
  messageEn: string;
  messageTa: string;
}

export interface FeaturesConfig {
  showOtherApps: boolean;
  showContactCard: boolean;
}

export interface AppRemoteConfig {
  homeTitle: string;
  accentColor: string;
  announcement: AnnouncementConfig;
  contact: ContactConfig;
  features: FeaturesConfig;
}

export const DEFAULT_REMOTE_CONFIG: AppRemoteConfig = {
  homeTitle: 'Jai Shree Ram Community',
  accentColor: '#FFD700',
  announcement: {
    enabled: false,
    title: '',
    message: '',
    actionText: '',
    actionUrl: '',
  },
  contact: {
    badge: 'AVAILABLE FOR PROJECTS',
    title: 'Contact & Inquiries',
    subtitle: "Let's build something meaningful together",
    email: 'phynex.tech@gmail.com',
    website: 'https://phynex.in',
    websiteLabel: 'phynex.in',
    highlights: [
      'App Development',
      'Web Development',
      'Freelance Projects',
      'Collaborations',
      'Queries & Suggestions',
    ],
    messageEn:
      'For freelance projects, custom app or web development, collaborations, technical queries, suggestions, or general inquiries, feel free to reach out to us.',
    messageTa:
      'ஃப்ரீலான்ஸ் திட்டங்கள், ஆப் அல்லது இணையதள உருவாக்கம், ஒத்துழைப்புகள், சந்தேகங்கள், ஆலோசனைகள் மற்றும் பொதுவான விசாரணைகளுக்கு எங்களைத் தொடர்பு கொள்ளவும்.',
  },
  features: {
    showOtherApps: true,
    showContactCard: true,
  },
};

export async function fetchRemoteConfig(): Promise<AppRemoteConfig> {
  try {
    const res = await fetch(`/config.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return DEFAULT_REMOTE_CONFIG;
    const raw = await res.json();
    if (!raw || typeof raw !== 'object') return DEFAULT_REMOTE_CONFIG;

    return {
      homeTitle:
        typeof raw.homeTitle === 'string' && raw.homeTitle.trim()
          ? raw.homeTitle.trim()
          : DEFAULT_REMOTE_CONFIG.homeTitle,
      accentColor:
        typeof raw.accentColor === 'string' && raw.accentColor.trim()
          ? raw.accentColor.trim()
          : DEFAULT_REMOTE_CONFIG.accentColor,
      announcement: {
        enabled: Boolean(raw.announcement?.enabled),
        title:
          typeof raw.announcement?.title === 'string'
            ? raw.announcement.title
            : '',
        message:
          typeof raw.announcement?.message === 'string'
            ? raw.announcement.message
            : '',
        actionText:
          typeof raw.announcement?.actionText === 'string'
            ? raw.announcement.actionText
            : '',
        actionUrl:
          typeof raw.announcement?.actionUrl === 'string'
            ? raw.announcement.actionUrl
            : '',
      },
      contact: {
        badge:
          typeof raw.contact?.badge === 'string' && raw.contact.badge.trim()
            ? raw.contact.badge.trim()
            : DEFAULT_REMOTE_CONFIG.contact.badge,
        title:
          typeof raw.contact?.title === 'string' && raw.contact.title.trim()
            ? raw.contact.title.trim()
            : DEFAULT_REMOTE_CONFIG.contact.title,
        subtitle:
          typeof raw.contact?.subtitle === 'string' &&
          raw.contact.subtitle.trim()
            ? raw.contact.subtitle.trim()
            : DEFAULT_REMOTE_CONFIG.contact.subtitle,
        email:
          typeof raw.contact?.email === 'string' && raw.contact.email.trim()
            ? raw.contact.email.trim()
            : DEFAULT_REMOTE_CONFIG.contact.email,
        website:
          typeof raw.contact?.website === 'string' && raw.contact.website.trim()
            ? raw.contact.website.trim()
            : DEFAULT_REMOTE_CONFIG.contact.website,
        websiteLabel:
          typeof raw.contact?.websiteLabel === 'string' &&
          raw.contact.websiteLabel.trim()
            ? raw.contact.websiteLabel.trim()
            : DEFAULT_REMOTE_CONFIG.contact.websiteLabel,
        highlights: Array.isArray(raw.contact?.highlights)
          ? raw.contact.highlights.filter(
              (h: unknown): h is string => typeof h === 'string' && h.trim().length > 0
            )
          : DEFAULT_REMOTE_CONFIG.contact.highlights,
        messageEn:
          typeof raw.contact?.messageEn === 'string' &&
          raw.contact.messageEn.trim()
            ? raw.contact.messageEn.trim()
            : DEFAULT_REMOTE_CONFIG.contact.messageEn,
        messageTa:
          typeof raw.contact?.messageTa === 'string' &&
          raw.contact.messageTa.trim()
            ? raw.contact.messageTa.trim()
            : DEFAULT_REMOTE_CONFIG.contact.messageTa,
      },
      features: {
        showOtherApps:
          typeof raw.features?.showOtherApps === 'boolean'
            ? raw.features.showOtherApps
            : DEFAULT_REMOTE_CONFIG.features.showOtherApps,
        showContactCard:
          typeof raw.features?.showContactCard === 'boolean'
            ? raw.features.showContactCard
            : DEFAULT_REMOTE_CONFIG.features.showContactCard,
      },
    };
  } catch {
    return DEFAULT_REMOTE_CONFIG;
  }
}
