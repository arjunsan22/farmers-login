import { useCallback, useEffect, useState } from 'react';
import { BookOpen, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../../lib/api';
import { resolveBlogImage } from '../../lib/media';
import { Modal } from '../../components/ui/Modal';

const defaultBlogForm = {
  name: '',
  categoryName: '',
  description: '',
  cultivationTime: '',
  cultivationClimate: '',
  cultivationSoil: '',
  howToPlant: '',
  deseases: '',
  remedies: '',
  pestisides: '',
};

export const AdminBlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(defaultBlogForm);
  const [coverFile, setCoverFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/blogs');
      setBlogs(data.blogs || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const handlePublish = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('picture', coverFile);
      galleryFiles.slice(0, 5).forEach((f) => fd.append('pictureGallery', f));

      const { data } = await api.post('/admin/blogs', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setModalOpen(false);
      setForm(defaultBlogForm);
      setCoverFile(null);
      setGalleryFiles([]);
      loadBlogs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/admin/blogs/${deleteTarget._id}`);
      toast.success(data.message);
      setBlogs((prev) => prev.filter((b) => b._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cultivation Guides & Blogs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish farming cultivation tips, soil guides, and disease remedies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Publish Blog Guide
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Loading cultivation guides...
        </div>
      ) : blogs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <BookOpen className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          No cultivation blogs published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {blogs.map((blog) => (
            <article
              key={blog._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
                <img
                  src={resolveBlogImage(blog.picture)}
                  alt={blog.name}
                  className="h-full w-full object-cover"
                />
                {blog.categoryName && (
                  <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                    {blog.categoryName}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2">
                  <h3 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
                    {blog.name}
                  </h3>
                  <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {blog.description}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {blog.cultivationTime && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        Season: {blog.cultivationTime}
                      </span>
                    )}
                    {blog.cultivationSoil && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                        Soil: {blog.cultivationSoil}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800">
                  <span>
                    {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : 'Published'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(blog)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Blog Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Cultivation Blog Guide"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Crop / Guide Title
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Organic Tomato Cultivation"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Category
              </label>
              <input
                type="text"
                value={form.categoryName}
                onChange={(e) => setForm((p) => ({ ...p, categoryName: e.target.value }))}
                placeholder="Vegetables"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Overview & Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Overview of growing requirements and yield expectations..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Cultivation Time
              </label>
              <input
                type="text"
                value={form.cultivationTime}
                onChange={(e) => setForm((p) => ({ ...p, cultivationTime: e.target.value }))}
                placeholder="Oct – Feb"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Climate
              </label>
              <input
                type="text"
                value={form.cultivationClimate}
                onChange={(e) => setForm((p) => ({ ...p, cultivationClimate: e.target.value }))}
                placeholder="Warm & humid"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Soil Type
              </label>
              <input
                type="text"
                value={form.cultivationSoil}
                onChange={(e) => setForm((p) => ({ ...p, cultivationSoil: e.target.value }))}
                placeholder="Well-drained loamy"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              How to Plant
            </label>
            <textarea
              rows={2}
              value={form.howToPlant}
              onChange={(e) => setForm((p) => ({ ...p, howToPlant: e.target.value }))}
              placeholder="Spacing, depth, irrigation schedule..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Common Diseases
              </label>
              <input
                type="text"
                value={form.deseases}
                onChange={(e) => setForm((p) => ({ ...p, deseases: e.target.value }))}
                placeholder="Early blight, wilt"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Organic Remedies
              </label>
              <input
                type="text"
                value={form.remedies}
                onChange={(e) => setForm((p) => ({ ...p, remedies: e.target.value }))}
                placeholder="Neem oil spray"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Pesticides / Care
              </label>
              <input
                type="text"
                value={form.pestisides}
                onChange={(e) => setForm((p) => ({ ...p, pestisides: e.target.value }))}
                placeholder="Bio-fungicide weekly"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Cover Picture
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 text-xs text-slate-600 hover:border-emerald-500 dark:border-slate-700 dark:text-slate-300">
                <ImagePlus className="h-4 w-4 text-emerald-600" />
                <span className="truncate">{coverFile ? coverFile.name : 'Choose cover image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Gallery Images (max 5)
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 text-xs text-slate-600 hover:border-emerald-500 dark:border-slate-700 dark:text-slate-300">
                <ImagePlus className="h-4 w-4 text-emerald-600" />
                <span className="truncate">
                  {galleryFiles.length > 0
                    ? `${galleryFiles.length} file(s) selected`
                    : 'Choose gallery images'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => setGalleryFiles(Array.from(e.target.files || []).slice(0, 5))}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? 'Publishing...' : 'Publish Guide'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Blog Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Cultivation Blog"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {deleteTarget?.name}
            </span>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Delete Blog
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
