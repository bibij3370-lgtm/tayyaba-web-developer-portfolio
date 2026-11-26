import React, { useEffect, useState } from 'react';
import { Eye, Save, X } from 'lucide-react';
import type { PortfolioProject, ProjectStatus } from '../types/portfolio';
import type { ProjectUpsertInput } from './api';

interface ProjectFormModalProps {
  open: boolean;
  editingProject: PortfolioProject | null;
  defaultDisplayOrder: number;
  existingCategories: string[];
  onClose: () => void;
  onSave: (payload: ProjectUpsertInput, editingId?: string | number) => Promise<void>;
  onPreview: (draftProject: PortfolioProject) => void;
}

function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function ProjectFormModal({
  open,
  editingProject,
  defaultDisplayOrder,
  existingCategories,
  onClose,
  onSave,
  onPreview,
}: ProjectFormModalProps) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [category, setCategory] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Published');
  const [featured, setFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(1);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formBannerError, setFormBannerError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormBannerError(null);
    if (editingProject) {
      setTitle(editingProject.title);
      setSlug(editingProject.slug);
      setSlugTouched(true);
      setDescription(editingProject.description);
      setImageUrl(editingProject.image_url);
      setLiveUrl(editingProject.live_url);
      setCategory(editingProject.category);
      setTechnologiesText(editingProject.technologies.join(', '));
      setStatus(editingProject.status);
      setFeatured(editingProject.featured);
      setDisplayOrder(editingProject.display_order);
    } else {
      setTitle('');
      setSlug('');
      setSlugTouched(false);
      setDescription('');
      setImageUrl('');
      setLiveUrl('');
      setCategory('');
      setTechnologiesText('React, Tailwind CSS');
      setStatus('Published');
      setFeatured(false);
      setDisplayOrder(defaultDisplayOrder);
    }
  }, [open, editingProject, defaultDisplayOrder]);

  if (!open) return null;

  const parseTechnologies = (): string[] =>
    technologiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

  const validateClient = (): Record<string, string> => {
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 2) {
      nextErrors.title = 'Project title must be at least 2 characters.';
    }
    if (slugifyTitle(slug || title).length < 2) {
      nextErrors.slug = 'Slug must contain at least 2 alphanumeric characters.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (category.trim().length < 2) {
      nextErrors.category = 'Please enter a project category.';
    }
    if (parseTechnologies().length === 0) {
      nextErrors.technologies = 'Add at least one technology (comma-separated).';
    }
    if (
      imageUrl.trim() &&
      !/^(https?:\/\/|\/src\/assets\/|\/assets\/)/i.test(imageUrl.trim())
    ) {
      nextErrors.image_url =
        'Image URL must start with https://, http://, or /src/assets/.';
    }
    if (liveUrl.trim() && !/^https?:\/\//i.test(liveUrl.trim())) {
      nextErrors.live_url = 'Live Website URL must start with https:// or http://.';
    }
    return nextErrors;
  };

  const buildPayload = (): ProjectUpsertInput => ({
    title: title.trim(),
    slug: slugifyTitle(slug || title),
    description: description.trim(),
    overview: description.trim(),
    image_url: imageUrl.trim(),
    live_url: liveUrl.trim(),
    category: category.trim(),
    technologies: parseTechnologies(),
    status,
    featured,
    display_order: Math.max(0, Math.floor(Number(displayOrder) || 1)),
  });

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyTitle(val));
    }
  };

  const handlePreviewClick = () => {
    const payload = buildPayload();
    const previewItem: PortfolioProject = {
      id: editingProject?.id || 0,
      title: payload.title || 'Untitled Project',
      slug: payload.slug || 'untitled-project',
      description: payload.description || 'Project preview description.',
      overview: payload.description || 'Project preview description.',
      image_url: payload.image_url,
      live_url: payload.live_url,
      category: payload.category || 'Web Development',
      technologies:
        payload.technologies.length > 0 ? payload.technologies : ['React'],
      status: payload.status,
      featured: payload.featured,
      display_order: payload.display_order,
      mockup_variant: editingProject?.mockup_variant || 'business',
      accent_tone: editingProject?.accent_tone || 'olive',
      is_demo: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    onPreview(previewItem);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormBannerError(null);
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSave(buildPayload(), editingProject?.id);
    } catch (err) {
      const apiErr = err as Error & { errors?: Record<string, string> };
      if (apiErr.errors) {
        setErrors(apiErr.errors);
      }
      setFormBannerError(apiErr.message || 'Could not save project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
      className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#282B23]/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-[#282B23]/10 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B705F]">
              {editingProject ? 'Edit Portfolio Project' : 'New Portfolio Project'}
            </p>
            <h2
              id="project-form-title"
              className="text-lg font-semibold text-[#262921]"
            >
              {editingProject ? editingProject.title : 'Add New Project'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#282B23]/15 text-[#4B4F43] hover:bg-[#F5F0E8]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
          {formBannerError && (
            <div
              role="alert"
              className="p-3 bg-[#FDF3F2] border border-[#9B3B2E]/30 text-sm text-[#8B2E22]"
            >
              {formBannerError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Project Title */}
            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Title *
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Artisanal Bakery Storefront"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-[#9B3B2E]">{errors.title}</p>
              )}
            </div>

            {/* 2. Project Slug */}
            <div>
              <label
                htmlFor="proj-slug"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Slug *
              </label>
              <input
                id="proj-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="artisanal-bakery-storefront"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              {errors.slug && (
                <p className="mt-1 text-xs text-[#9B3B2E]">{errors.slug}</p>
              )}
            </div>
          </div>

          {/* 3. Project Description */}
          <div>
            <label
              htmlFor="proj-description"
              className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
            >
              Project Description *
            </label>
            <textarea
              id="proj-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise description of the website, key functionality, and design craft..."
              className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-[#9B3B2E]">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 4. Project Image URL */}
            <div>
              <label
                htmlFor="proj-image"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Image URL
              </label>
              <input
                id="proj-image"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or leave blank for UI mockup"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              {errors.image_url && (
                <p className="mt-1 text-xs text-[#9B3B2E]">{errors.image_url}</p>
              )}
            </div>

            {/* 5. Project Live Website URL */}
            <div>
              <label
                htmlFor="proj-live-url"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Live Website URL
              </label>
              <input
                id="proj-live-url"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://yourproject.com"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              {errors.live_url && (
                <p className="mt-1 text-xs text-[#9B3B2E]">{errors.live_url}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 6. Project Category */}
            <div>
              <label
                htmlFor="proj-category"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Category *
              </label>
              <input
                id="proj-category"
                list="project-category-options"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Retail & Storefront"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              <datalist id="project-category-options">
                {existingCategories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              {errors.category && (
                <p className="mt-1 text-xs text-[#9B3B2E]">{errors.category}</p>
              )}
            </div>

            {/* 7. Technologies Used */}
            <div>
              <label
                htmlFor="proj-tech"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Technologies Used (comma-separated) *
              </label>
              <input
                id="proj-tech"
                type="text"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
                placeholder="React, Next.js, Tailwind CSS"
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              />
              {errors.technologies && (
                <p className="mt-1 text-xs text-[#9B3B2E]">
                  {errors.technologies}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#282B23]/10">
            {/* 8. Project Status */}
            <div>
              <label
                htmlFor="proj-status"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Project Status
              </label>
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm focus:outline-none focus:border-[#4E5344]"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>

            {/* 10. Project Display Order */}
            <div>
              <label
                htmlFor="proj-order"
                className="block text-xs font-medium tracking-[0.1em] uppercase text-[#4B4F43] mb-1.5"
              >
                Display Order
              </label>
              <input
                id="proj-order"
                type="number"
                min={0}
                max={9999}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2 bg-[#FAF8F4] border border-[#282B23]/18 text-sm tabular-nums focus:outline-none focus:border-[#4E5344]"
              />
            </div>

            {/* 9. Featured Project Toggle */}
            <div className="flex flex-col justify-end">
              <label className="inline-flex items-center gap-2.5 py-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#4E5344]"
                />
                <span className="text-xs font-medium tracking-[0.08em] uppercase text-[#262921]">
                  Featured Project
                </span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-[#282B23]/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePreviewClick}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#282B23]/25 text-xs font-medium tracking-[0.12em] uppercase text-[#262921] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-[#282B23]/20 text-xs font-medium tracking-[0.12em] uppercase text-[#585C50] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#3B3F33] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#2C2F27] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Saving...'
                    : editingProject
                    ? 'Save Changes'
                    : 'Create Project'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
