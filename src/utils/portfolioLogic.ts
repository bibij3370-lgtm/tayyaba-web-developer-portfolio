import type { PortfolioProject, ProjectFilterGroup } from '../types/portfolio';

export interface FilterTab {
  id: ProjectFilterGroup;
  label: string;
}

export const PROJECT_FILTER_TABS: FilterTab[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'featured', label: 'Featured' },
  { id: 'ecommerce', label: 'E-Commerce' },
  { id: 'business', label: 'Business & SaaS' },
  { id: 'editorial', label: 'Editorial & Creative' },
  { id: 'platforms', label: 'Platforms & Apps' },
];

export function classifyProjectGroup(
  project: PortfolioProject
): Exclude<ProjectFilterGroup, 'all' | 'featured'> {
  const text = `${project.category} ${project.title} ${project.mockup_variant}`.toLowerCase();
  if (
    text.includes('e-commerce') ||
    text.includes('ecommerce') ||
    text.includes('retail') ||
    text.includes('store') ||
    text.includes('fashion') ||
    text.includes('product showcase') ||
    text.includes('hardware')
  ) {
    return 'ecommerce';
  }
  if (
    text.includes('business') ||
    text.includes('saas') ||
    text.includes('real estate') ||
    text.includes('agency') ||
    text.includes('healthcare') ||
    text.includes('corporate') ||
    text.includes('consulting')
  ) {
    return 'business';
  }
  if (
    text.includes('dashboard') ||
    text.includes('education') ||
    text.includes('booking') ||
    text.includes('web application') ||
    text.includes('platform') ||
    text.includes('webapp')
  ) {
    return 'platforms';
  }
  return 'editorial';
}

export function filterProjects(
  projects: PortfolioProject[],
  activeGroup: ProjectFilterGroup
): PortfolioProject[] {
  if (activeGroup === 'all') {
    return projects;
  }
  if (activeGroup === 'featured') {
    return projects.filter((project) => project.featured);
  }
  return projects.filter((project) => classifyProjectGroup(project) === activeGroup);
}

export function splitFeaturedAndRemaining(projects: PortfolioProject[]): {
  featured: PortfolioProject[];
  remaining: PortfolioProject[];
} {
  const featured = projects.filter((project) => project.featured);
  const remaining = projects.filter((project) => !project.featured);
  return { featured, remaining };
}

export function formatProjectNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateContactForm(values: ContactFormValues): {
  valid: boolean;
  errors: ContactFormErrors;
} {
  const errors: ContactFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(
  recipientEmail: string,
  values?: Partial<ContactFormValues>
): string {
  if (!values || (!values.name && !values.message)) {
    return `mailto:${recipientEmail}`;
  }
  const subject = encodeURIComponent(
    `Portfolio Inquiry from ${values.name?.trim() || 'Website Visitor'}`
  );
  const bodyLines = [
    values.name ? `Name: ${values.name.trim()}` : '',
    values.email ? `Email: ${values.email.trim()}` : '',
    '',
    values.message ? values.message.trim() : '',
  ]
    .filter((line, index, arr) => !(line === '' && arr[index - 1] === ''))
    .join('\n');

  return `mailto:${recipientEmail}?subject=${subject}&body=${encodeURIComponent(bodyLines)}`;
}

export function formatWhatsAppUrl(localPhone: string): string {
  const digits = localPhone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `https://wa.me/92${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}
