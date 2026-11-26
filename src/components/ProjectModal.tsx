import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { ProjectPreviewMockup } from './ProjectPreviewMockup';

interface ProjectModalProps {
  project: PortfolioProject | null;
  projectsList?: PortfolioProject[];
  onClose: () => void;
  onSelectProject?: (project: PortfolioProject) => void;
  previewBadge?: string;
}

export function ProjectModal({
  project,
  projectsList = [],
  onClose,
  onSelectProject,
  previewBadge,
}: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const currentIndex = projectsList.findIndex((item) => item.id === project.id);
  const canNavigate = projectsList.length > 1 && currentIndex >= 0 && Boolean(onSelectProject);
  const prevProject = canNavigate
    ? projectsList[(currentIndex - 1 + projectsList.length) % projectsList.length]
    : null;
  const nextProject = canNavigate
    ? projectsList[(currentIndex + 1) % projectsList.length]
    : null;

  const hasValidLiveUrl = isSafeExternalUrl(project.live_url);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#23261F]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F5F0E8] border border-[#282B23]/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F5F0E8]/95 backdrop-blur-sm px-6 py-4 border-b border-[#282B23]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#6B705F]">
            <span>{previewBadge || (project.is_demo ? 'Demo Concept' : 'Project')}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 inline-flex items-center justify-center border border-[#282B23]/20 text-[#282B23] hover:bg-[#4E5344] hover:text-[#F5F0E8] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-[16/9] w-full bg-[#D9D2C4] border-b border-[#282B23]/10 overflow-hidden">
          <ProjectPreviewMockup project={project} size="modal" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-7">
              <h2
                id="project-modal-title"
                className="font-serif-display text-3xl sm:text-4xl font-normal text-[#282B23]"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#53574B]">
                {project.overview || project.description}
              </p>

              {hasValidLiveUrl && (
                <div className="mt-6">
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3B3F33] transition-colors"
                  >
                    <span>Visit Live Website</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="md:col-span-5 flex flex-col justify-between bg-[#EDE7DC] p-5 border border-[#282B23]/10">
              <div>
                <h3 className="text-xs font-medium tracking-[0.16em] uppercase text-[#6B705F] mb-2">
                  Technologies Used
                </h3>
                <p className="text-sm font-medium text-[#282B23] leading-relaxed">
                  {project.technologies.join(' · ')}
                </p>

                <div className="mt-5 pt-4 border-t border-[#282B23]/10">
                  <h4 className="text-xs font-medium tracking-[0.16em] uppercase text-[#6B705F] mb-1.5">
                    Slug &amp; Status
                  </h4>
                  <p className="text-xs leading-relaxed text-[#585C50]">
                    /{project.slug} · {project.status}
                  </p>
                </div>
              </div>

              {!previewBadge && (
                <div className="mt-6 pt-4 border-t border-[#282B23]/10">
                  <a
                    href="#contact"
                    onClick={onClose}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#3B3F33] transition-colors"
                  >
                    <span>Discuss a Similar Project</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {canNavigate && prevProject && nextProject && onSelectProject && (
            <div className="mt-8 pt-5 border-t border-[#282B23]/10 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onSelectProject(prevProject)}
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#4B4F43] hover:text-[#282B23] transition-colors py-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="truncate max-w-[140px] sm:max-w-none">
                  {prevProject.title}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#4B4F43] hover:text-[#282B23] transition-colors py-2"
              >
                <span className="truncate max-w-[140px] sm:max-w-none">
                  {nextProject.title}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
