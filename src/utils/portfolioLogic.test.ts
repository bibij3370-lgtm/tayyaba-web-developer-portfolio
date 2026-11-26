import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, SKILLS, PROCESS_STEPS, STATS } from '../data/portfolioData';
import type { PortfolioProject } from '../types/portfolio';
import {
  buildMailtoHref,
  filterProjects,
  formatWhatsAppUrl,
  isSafeExternalUrl,
  splitFeaturedAndRemaining,
  validateContactForm,
} from './portfolioLogic';

const SAMPLE_PROJECTS: PortfolioProject[] = [
  {
    id: 1,
    title: 'E-Commerce Website',
    slug: 'e-commerce-website',
    description: 'Editorial storefront.',
    overview: 'Editorial storefront overview.',
    image_url: '/src/assets/images/project_ecommerce_mockup_1795613704155.jpg',
    live_url: 'https://example.com',
    category: 'Retail & Storefront',
    technologies: ['React', 'Tailwind CSS'],
    status: 'Published',
    featured: true,
    display_order: 1,
    mockup_variant: 'ecommerce',
    accent_tone: 'olive',
    is_demo: true,
    created_at: '2026-11-25T00:00:00Z',
    updated_at: '2026-11-25T00:00:00Z',
  },
  {
    id: 2,
    title: 'SaaS Landing Page',
    slug: 'saas-landing-page',
    description: 'Software landing page.',
    overview: 'Software landing overview.',
    image_url: '',
    live_url: '',
    category: 'Software & Product',
    technologies: ['Next.js', 'Tailwind CSS'],
    status: 'Published',
    featured: false,
    display_order: 2,
    mockup_variant: 'saas',
    accent_tone: 'charcoal',
    is_demo: true,
    created_at: '2026-11-25T00:00:00Z',
    updated_at: '2026-11-25T00:00:00Z',
  },
];

test('portfolio data includes all required profile, stats, skills, and 5 process steps', () => {
  assert.equal(PROFILE.name, 'Tayyaba');
  assert.equal(PROFILE.phone, '03122100405');
  assert.equal(PROFILE.email, 'tk304105@gmail.com');
  assert.equal(STATS.length, 4);
  assert.equal(SKILLS.length, 12);
  assert.equal(PROCESS_STEPS.length, 5);
});

test('filterProjects and splitFeaturedAndRemaining classify dynamic PortfolioProject records', () => {
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'all').length, 2);
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'featured').length, 1);
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'ecommerce').length, 1);
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'business').length, 1);

  const { featured, remaining } = splitFeaturedAndRemaining(SAMPLE_PROJECTS);
  assert.equal(featured.length, 1);
  assert.equal(remaining.length, 1);
});

test('isSafeExternalUrl blocks javascript: and data: URLs', () => {
  assert.equal(isSafeExternalUrl('https://tayyaba.dev'), true);
  assert.equal(isSafeExternalUrl('http://example.com'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,hi'), false);
});

test('validateContactForm detects empty or invalid inputs and accepts valid submissions', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactForm({
    name: 'Amina Khan',
    email: 'amina@example.com',
    message: 'Hello Tayyaba, I would love to collaborate on a new website.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('formatWhatsAppUrl and buildMailtoHref generate accurate contact links', () => {
  assert.equal(formatWhatsAppUrl('03122100405'), 'https://wa.me/923122100405');
  assert.equal(buildMailtoHref('tk304105@gmail.com'), 'mailto:tk304105@gmail.com');
});
