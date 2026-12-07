import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '../lib/api';
import { resolveBlogImage } from '../lib/media';

export const BlogDetailPage = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get(`/blogs/${id}`)
      .then((res) => {
        if (active) setBlog(res.data.blog);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Blog not found')))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-emerald-950/40" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-bold">Blog not found.</p>
        <Link to="/blogs" className="mt-4 inline-block text-emerald-600 underline">
          Back to Blogs
        </Link>
      </div>
    );
  }

  const infoSections = [
    ['Cultivation Time', blog.cultivationTime],
    ['Climate', blog.cultivationClimate],
    ['Soil Type', blog.cultivationSoil],
    ['How to Plant', blog.howToPlant],
    ['Diseases', blog.deseases],
    ['Remedies', blog.remedies],
    ['Pesticides', blog.pestisides],
  ].filter(([, val]) => Boolean(val));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        to="/blogs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Blogs
      </Link>

      <article className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-lg dark:border-emerald-800/40 dark:bg-[#0f1b14]">
        <img
          src={resolveBlogImage(blog.picture)}
          alt={blog.name}
          className="h-72 w-full object-cover sm:h-96"
        />
        <div className="p-7 sm:p-10">
          {blog.categoryName && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {blog.categoryName}
            </span>
          )}
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            {blog.name}
          </h1>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{blog.description}</p>

          {infoSections.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {infoSections.map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-emerald-900/40 dark:bg-[#09120d]"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {label}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">{val}</p>
                </div>
              ))}
            </div>
          )}

          {blog.pictureGallery?.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 font-display text-lg font-bold">Gallery</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {blog.pictureGallery.map((img, i) => (
                  <img
                    key={i}
                    src={resolveBlogImage(img)}
                    alt={`${blog.name} ${i + 1}`}
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
