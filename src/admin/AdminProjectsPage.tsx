import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Pencil,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { ProjectPreviewMockup } from '../components/ProjectPreviewMockup';
import { ProjectModal } from '../components/ProjectModal';
import type { ProjectUpsertInput } from './api';
import { ProjectFormModal } from './ProjectFormModal';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import {
  createFirestoreProject,
  deleteFirestoreProject,
  ensureAdminProfileAndSeedProjects,
  subscribeAdminProjects,
  toggleFirestoreFeatured,
  updateFirestoreProject,
} from '../services/firestorePortfolio';

interface AdminProjectsPageProps {
  currentUser: User;
}

export function AdminProjectsPage({ currentUser }: AdminProjectsPageProps) {
  const [allProjects, setAllProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('order');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(
    null
  );
  const [previewProject, setPreviewProject] =
    useState<PortfolioProject | null>(null);
  const [deletingProject, setDeletingProject] =
    useState<PortfolioProject | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4000);
    },
    []
  );

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function initAdminProjects() {
      setLoading(true);
      setError(null);
      try {
        await ensureAdminProfileAndSeedProjects(currentUser);
        if (!active) return;
        unsubscribe = subscribeAdminProjects(
          (items) => {
            if (!active) return;
            setAllProjects(items);
            setLoading(false);
          },
          (err) => {
            if (!active) return;
            setError(err.message || 'Failed to subscribe to Firestore projects.');
            setLoading(false);
          }
        );
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to initialize Firestore project workspace.'
        );
        setLoading(false);
      }
    }

    void initAdminProjects();

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser]);

  const summary = useMemo(() => {
    let published = 0;
    let draft = 0;
    for (const proj of allProjects) {
      if (proj.status === 'Published') published += 1;
      else draft += 1;
    }
    return {
      total: allProjects.length,
      published,
      draft,
    };
  }, [allProjects]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const proj of allProjects) {
      if (proj.category) set.add(proj.category);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allProjects.filter((proj) => {
      if (categoryFilter !== 'all' && proj.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && proj.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${proj.title} ${proj.category} ${proj.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      return [...list].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    }
    if (sortBy === 'oldest') {
      return [...list].sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }
    return [...list].sort((a, b) => a.display_order - b.display_order);
  }, [allProjects, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedProjects = filteredProjects.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSaveProject = async (
    payload: ProjectUpsertInput,
    editingId?: string | number
  ) => {
    if (editingId !== undefined && editingProject) {
      await updateFirestoreProject(
        editingId,
        payload,
        editingProject,
        currentUser.uid
      );
      showToast('success', `Updated "${payload.title}".`);
    } else {
      await createFirestoreProject(payload, currentUser.uid);
      showToast('success', `Created "${payload.title}".`);
    }
    setFormOpen(false);
    setEditingProject(null);
  };

  const handleToggleFeatured = async (project: PortfolioProject) => {
    try {
      await toggleFirestoreFeatured(project.id, !project.featured);
      showToast(
        'success',
        `"${project.title}" ${
          !project.featured ? 'marked as featured' : 'removed from featured'
        }.`
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to update featured flag.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setDeletingBusy(true);
    try {
      await deleteFirestoreProject(deletingProject.id);
      showToast('success', `Deleted "${deletingProject.title}".`);
      setDeletingProject(null);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to delete project.'
      );
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 shadow-lg border text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-[#3B3F33] text-[#F5F0E8] border-[#B79C66]'
              : 'bg-[#FDF3F2] text-[#8B2E22] border-[#9B3B2E]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Summary Cards + Primary Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#262921]">
            Portfolio Projects
          </h2>
          <p className="text-sm text-[#585C50]">
            Create, edit, publish, reorder, or archive projects stored in
            Firestore.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#3B3F33] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#2C2F27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>+ Add New Project</span>
        </button>
      </div>

      {/* 3 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#282B23]/12 p-5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#6B705F]">
            Total Projects
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#262921] tabular-nums">
            {summary.total}
          </p>
        </div>

        <div className="bg-white border border-[#282B23]/12 p-5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#6B705F]">
            Published Projects
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#3E5C3A] tabular-nums">
            {summary.published}
          </p>
        </div>

        <div className="bg-white border border-[#282B23]/12 p-5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#6B705F]">
            Draft Projects
          </p>
          <p className="mt-2 text-3xl font-semibold text-[#9E824D] tabular-nums">
            {summary.draft}
          </p>
        </div>
      </div>

      {/* Search, Filters & Sort Toolbar */}
      <div className="bg-white border border-[#282B23]/12 p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-[#6B705F] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search projects by title"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects by title or category..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-sm text-[#262921] focus:outline-none focus:border-[#4E5344]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-xs font-medium text-[#262921] focus:outline-none focus:border-[#4E5344]"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-xs font-medium text-[#262921] focus:outline-none focus:border-[#4E5344]"
          >
            <option value="all">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>

          <select
            aria-label="Sort projects"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-xs font-medium text-[#262921] focus:outline-none focus:border-[#4E5344]"
          >
            <option value="order">Sort: Display Order</option>
            <option value="newest">Sort: Newest Updated</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </div>
      </div>

      {/* Table / Error / Loading / Empty States */}
      {loading ? (
        <div className="bg-white border border-[#282B23]/12 p-6 space-y-4 animate-pulse">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-14 bg-[#F2EEE6]" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-white border border-[#282B23]/12 p-8 text-center">
          <p className="text-base font-medium text-[#8B2E22]">{error}</p>
        </div>
      ) : pagedProjects.length === 0 ? (
        <div className="bg-white border border-[#282B23]/12 p-10 text-center">
          <p className="text-lg font-medium text-[#262921]">
            No projects match your current search or filters.
          </p>
          <p className="mt-1 text-sm text-[#585C50]">
            Adjust your filters or add a new portfolio project.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#282B23]/12 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#282B23]/12 bg-[#FAF8F4] text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6B705F]">
                  <th className="py-3.5 px-4">Project Image</th>
                  <th className="py-3.5 px-4">Project Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Featured</th>
                  <th className="py-3.5 px-4">Last Updated</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282B23]/10 text-sm">
                {pagedProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[#FAF8F4]/70 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="w-20 h-13 overflow-hidden border border-[#282B23]/10 bg-[#EDE7DC] shrink-0">
                        <ProjectPreviewMockup project={project} />
                      </div>
                    </td>

                    <td className="py-3 px-4 max-w-[260px]">
                      <div className="font-medium text-[#262921] truncate">
                        {project.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#6B705F] truncate">
                        <span className="tabular-nums">
                          Order #{project.display_order}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">/{project.slug}</span>
                        {isSafeExternalUrl(project.live_url) && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live URL for ${project.title}`}
                            className="inline-flex items-center text-[#9E824D] hover:text-[#262921]"
                          >
                            <ExternalLink
                              className="w-3 h-3"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-xs text-[#4B4F43] whitespace-nowrap">
                      {project.category}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          project.status === 'Published'
                            ? 'text-[#2D6A3E]'
                            : 'text-[#9E7328]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${
                            project.status === 'Published'
                              ? 'bg-[#2D6A3E]'
                              : 'bg-[#B79C66]'
                          }`}
                        />
                        {project.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(project)}
                        aria-label={
                          project.featured
                            ? `Unmark ${project.title} as featured`
                            : `Mark ${project.title} as featured`
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                          project.featured
                            ? 'border-[#B79C66] bg-[#FAF4E8] text-[#7D6331]'
                            : 'border-[#282B23]/15 text-[#6B705F] hover:text-[#262921]'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            project.featured
                              ? 'fill-[#B79C66] text-[#B79C66]'
                              : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{project.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>

                    <td className="py-3 px-4 text-xs text-[#585C50] tabular-nums whitespace-nowrap">
                      {new Date(project.updated_at).toLocaleDateString(
                        undefined,
                        {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        }
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject(project);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${project.title}`}
                          className="p-2 border border-[#282B23]/15 text-[#262921] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewProject(project)}
                          aria-label={`Preview ${project.title}`}
                          className="p-2 border border-[#282B23]/15 text-[#262921] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingProject(project)}
                          aria-label={`Delete ${project.title}`}
                          className="p-2 border border-[#9B3B2E]/25 text-[#9B3B2E] hover:bg-[#FDF3F2] transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3.5 border-t border-[#282B23]/10 bg-[#FAF8F4] flex items-center justify-between gap-4 text-xs text-[#585C50]">
            <span className="tabular-nums">
              Page {safePage} of {totalPages} ({filteredProjects.length} total)
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#282B23]/15 bg-white text-[#262921] disabled:opacity-45 hover:bg-[#F5F0E8] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#282B23]/15 bg-white text-[#262921] disabled:opacity-45 hover:bg-[#F5F0E8] cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <ProjectFormModal
        open={formOpen}
        editingProject={editingProject}
        defaultDisplayOrder={summary.total + 1}
        existingCategories={categories}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
        onPreview={(draft) => setPreviewProject(draft)}
      />

      {/* Live Preview Modal */}
      <ProjectModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
        previewBadge={
          previewProject?.status === 'Draft' ? 'Draft Preview' : 'Live Preview'
        }
      />

      {/* Delete Confirmation Dialog */}
      {deletingProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deletingBusy && setDeletingProject(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#282B23]/15 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="delete-confirm-title"
              className="text-lg font-semibold text-[#262921]"
            >
              Delete &ldquo;{deletingProject.title}&rdquo;?
            </h3>
            <p className="mt-2 text-sm text-[#585C50]">
              This will permanently remove the project from Firestore and your
              public portfolio. This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingProject(null)}
                className="px-4 py-2 border border-[#282B23]/20 text-xs font-medium uppercase tracking-[0.12em] text-[#4B4F43] hover:bg-[#F5F0E8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-[#9B3B2E] text-white text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#7F2E23] disabled:opacity-60 cursor-pointer"
              >
                {deletingBusy ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
