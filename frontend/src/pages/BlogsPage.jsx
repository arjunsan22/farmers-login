import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveBlogImage } from '../lib/media';

export const BlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/blogs')
      .then((res) => {
        if (active) setBlogs(res.data.blogs || []);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load blogs')))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <BookOpen className="h-3.5 w-3.5" /> Cultivation Guides
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-slate-900 dark:text-white">
          Farmers Knowledge Hub
        </h1>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-emerald-950/40" />
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">No farming blogs published yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog, idx) => (
            <motion.article
              key={blog._id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-emerald-800/40 dark:bg-[#0f1b14]"
            >
              <img
                src={resolveBlogImage(blog.picture)}
                alt={blog.name}
                className="h-52 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                {blog.categoryName && (
                  <span className="mb-2 w-fit rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {blog.categoryName}
                  </span>
                )}
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {blog.name}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                  {blog.description}
                </p>
                <Link
                  to={`/blogs/${blog._id}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Read Guide <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
};
