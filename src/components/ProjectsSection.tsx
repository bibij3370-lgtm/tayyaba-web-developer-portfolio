import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PortfolioProject, ProjectFilterGroup } from '../types/portfolio';
import {
  filterProjects,
  formatProjectNumber,
  PROJECT_FILTER_TABS,
  splitFeaturedAndRemaining,
} from '../utils/portfolioLogic';
import { FourPointStar } from './OrnamentIcons';
import { ProjectPreviewMockup } from './ProjectPreviewMockup';

interface ProjectsSectionProps {
  projects: PortfolioProject[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectProject: (project: PortfolioProject) => void;
}

export function ProjectsSection({
  projects,
  loading,
  error,
  onRetry,
  onSelectProject,
}: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectFilterGroup>('all');

  const filteredProjects = useMemo(
    () => filterProjects(projects, activeFilter),
    [projects, activeFilter]
  );

  const { featured, remaining } = useMemo(
    () => splitFeaturedAndRemaining(filteredProjects),
    [filteredProjects]
  );

  const showSplitLayout = activeFilter === 'all' && featured.length > 0;
  const gridProjects = showSplitLayout ? remaining : filteredProjects;

  return (
    <section
      id="projects"
      className="py-16 sm:py-20 lg:py-24 border-b border-[#282B23]/10"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#6B705F] mb-2">
              Portfolio Archive
            </p>
            <div className="flex items-center gap-3">
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-[0.02em] uppercase text-[#282B23] text-balance">
                Selected Projects
              </h2>
              <FourPointStar className="w-4 h-4 text-[#B79C66] shrink-0" />
            </div>
            <p className="mt-2.5 text-sm text-[#585C50] max-w-xl">
              Curated web design and development work across e-commerce,
              editorial, business, and interactive web applications.
            </p>
          </div>

          {!loading && !error && (
            <div className="text-xs tracking-[0.14em] uppercase text-[#6B705F] tabular-nums shrink-0">
              Showing {filteredProjects.length} of {projects.length} Projects
            </div>
          )}
        </div>

        {/* Category Filter Controls */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-[#282B23]/10"
        >
          {PROJECT_FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                aria-pressed={isActive}
                className={`px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344] ${
                  isActive
                    ? 'bg-[#4E5344] text-[#F5F0E8]'
                    : 'bg-[#EDE7DC] text-[#4B4F43] hover:bg-[#E2D9C9] hover:text-[#282B23]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="bg-[#FBF8F3] border border-[#282B23]/10 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#E5DDD0]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-1/2 bg-[#E5DDD0]" />
                  <div className="h-6 w-3/4 bg-[#E5DDD0]" />
                  <div className="h-4 w-full bg-[#E5DDD0]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="py-12 px-6 text-center border border-[#282B23]/12 bg-[#FBF8F3]">
            <p className="font-serif-display text-2xl text-[#282B23]">
              Unable to load projects right now.
            </p>
            <p className="mt-2 text-sm text-[#585C50]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 px-6 py-2.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3B3F33] transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Featured Cards */}
        {!loading && !error && showSplitLayout && (
          <div className="mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map((project, idx) => (
                <article
                  key={project.id}
                  className="group relative bg-[#EDE7DC] border border-[#282B23]/12 overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(40,43,35,0.09)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#D9D2C4]">
                    <ProjectPreviewMockup project={project} />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#23261F]/45 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between bg-[#FBF8F3]">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.11em] uppercase text-[#6B705F] mb-2 whitespace-nowrap overflow-hidden">
                        <span className="tabular-nums shrink-0">
                          {formatProjectNumber(idx)}
                        </span>
                        {project.is_demo && (
                          <>
                            <span aria-hidden="true" className="shrink-0">·</span>
                            <span className="shrink-0">Demo Concept</span>
                          </>
                        )}
                        <span aria-hidden="true" className="shrink-0">·</span>
                        <span className="truncate">{project.category}</span>
                      </div>

                      <h3 className="font-serif-display text-2xl font-medium text-[#282B23] leading-snug">
                        {project.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#585C50]">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#282B23]/10 flex items-center justify-between gap-4">
                      <p className="text-[11px] tracking-[0.04em] text-[#6B705F] truncate">
                        {project.technologies.join(' · ')}
                      </p>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        aria-label={`View ${project.title} details`}
                        className="w-10 h-10 rounded-full border border-[#282B23]/25 flex items-center justify-center text-[#282B23] group-hover:bg-[#4E5344] group-hover:text-[#F5F0E8] group-hover:border-[#4E5344] transition-colors duration-200 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
                      >
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Remaining Projects Grid */}
        {!loading && !error && gridProjects.length > 0 && (
          <div>
            {showSplitLayout && (
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-medium tracking-[0.22em] uppercase text-[#6B705F]">
                  More Projects
                </h3>
                <span className="h-[1px] flex-1 ml-6 bg-[#282B23]/10" aria-hidden="true" />
              </div>
            )}

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${
                showSplitLayout && gridProjects.length % 3 === 2
                  ? 'lg:grid-cols-6'
                  : 'lg:grid-cols-3'
              }`}
            >
              {gridProjects.map((project, index) => {
                const useSixColBalance =
                  showSplitLayout && gridProjects.length % 3 === 2;
                const isBalancedPairTail =
                  useSixColBalance && index >= gridProjects.length - 2;
                const colSpanClass = useSixColBalance
                  ? isBalancedPairTail
                    ? 'lg:col-span-3'
                    : 'lg:col-span-2'
                  : '';

                const displayIndex = showSplitLayout
                  ? featured.length + index
                  : index;

                return (
                  <article
                    key={project.id}
                    className={`group bg-[#FBF8F3] border border-[#282B23]/12 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(40,43,35,0.07)] ${colSpanClass}`}
                  >
                    <div
                      className={`relative w-full overflow-hidden border-b border-[#282B23]/10 ${
                        isBalancedPairTail ? 'aspect-[16/9]' : 'aspect-[16/10]'
                      }`}
                    >
                      <ProjectPreviewMockup project={project} />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B705F] mb-1.5 whitespace-nowrap overflow-hidden">
                          <span className="tabular-nums shrink-0">
                            {formatProjectNumber(displayIndex)}
                          </span>
                          {project.is_demo && (
                            <>
                              <span aria-hidden="true" className="shrink-0">·</span>
                              <span className="shrink-0">Demo Concept</span>
                            </>
                          )}
                          <span aria-hidden="true" className="shrink-0">·</span>
                          <span className="truncate">{project.category}</span>
                        </div>

                        <h3 className="font-serif-display text-[1.4rem] font-medium text-[#282B23] leading-snug">
                          {project.title}
                        </h3>

                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#585C50]">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#282B23]/10 space-y-2.5">
                        <p className="text-[11px] text-[#6B705F] truncate">
                          {project.technologies.join(' · ')}
                        </p>

                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            aria-label={`View project: ${project.title}`}
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#282B23] hover:text-[#6F7463] transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
                          >
                            <span>View Project</span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-[#B79C66] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {!loading && !error && filteredProjects.length === 0 && (
          <div className="py-12 text-center border border-[#282B23]/10 bg-[#FBF8F3]">
            <p className="font-serif-display text-2xl text-[#282B23]">
              No published projects match this filter.
            </p>
            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="mt-4 px-5 py-2.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3B3F33] transition-colors"
              >
                Show All Projects
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
