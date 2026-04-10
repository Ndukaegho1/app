import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MarketingLayout } from '../layouts/MarketingLayout';
import axios from 'axios';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  Share2,
  Bookmark,
  User,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BlogPostPage = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      const { data } = await axios.get(`${API}/blog/posts/${postId}`);
      setPost(data);
    } catch (err) {
      console.error('Failed to fetch post:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const getReadTime = (content) => {
    const words = content?.split(/\s+/).length || 0;
    return Math.ceil(words / 200);
  };

  if (loading) {
    return (
      <MarketingLayout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="animate-pulse space-y-6">
            <div className="h-6 bg-[#E8F0ED] rounded w-1/4" />
            <div className="h-12 bg-[#E8F0ED] rounded w-3/4" />
            <div className="h-64 bg-[#E8F0ED] rounded" />
            <div className="space-y-4">
              <div className="h-4 bg-[#E8F0ED] rounded" />
              <div className="h-4 bg-[#E8F0ED] rounded" />
              <div className="h-4 bg-[#E8F0ED] rounded w-5/6" />
            </div>
          </div>
        </div>
      </MarketingLayout>
    );
  }

  if (!post) {
    return (
      <MarketingLayout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-2xl font-bold text-[#1A211E] mb-4">Article not found</h1>
          <Link to="/insights" className="text-[#2D5A4C] hover:underline">
            ← Back to Insights
          </Link>
        </div>
      </MarketingLayout>
    );
  }

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="py-12 lg:py-20 bg-gradient-to-b from-[#E8F0ED]/30 to-transparent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Link */}
          <Link
            to="/insights"
            data-testid="back-to-insights"
            className="inline-flex items-center gap-2 text-[#687671] hover:text-[#2D5A4C] mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Insights
          </Link>

          {/* Category */}
          <span className="inline-block text-xs font-semibold text-[#D48C70] uppercase tracking-wider mb-4">
            {post.category}
          </span>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk'] leading-tight">
            {post.title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-[#687671]">
            {post.author_name && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#E8F0ED] flex items-center justify-center">
                  <User className="w-4 h-4 text-[#2D5A4C]" />
                </div>
                <span>{post.author_name}</span>
              </div>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDate(post.created_at)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {getReadTime(post.content)} min read
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {post.views} views
            </span>
          </div>
        </div>
      </section>

      {/* Cover Image */}
      {post.cover_image && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-12">
          <img
            src={post.cover_image}
            alt={post.title}
            className="w-full h-auto rounded-3xl shadow-xl"
          />
        </div>
      )}

      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12">
            {/* Main Content */}
            <article className="lg:col-span-8">
              <div className="prose prose-lg max-w-none prose-headings:font-['Cabinet_Grotesk'] prose-headings:text-[#1A211E] prose-p:text-[#687671] prose-p:leading-relaxed prose-a:text-[#2D5A4C] prose-strong:text-[#1A211E]">
                {post.content?.split('\n\n').map((paragraph, i) => {
                  if (paragraph.startsWith('## ')) {
                    return (
                      <h2 key={i} className="text-2xl font-bold text-[#1A211E] mt-8 mb-4">
                        {paragraph.replace('## ', '')}
                      </h2>
                    );
                  }
                  if (paragraph.startsWith('- ')) {
                    const items = paragraph.split('\n').filter(line => line.startsWith('- '));
                    return (
                      <ul key={i} className="list-disc list-inside space-y-2 my-4">
                        {items.map((item, j) => (
                          <li key={j} className="text-[#687671]">
                            {item.replace('- ', '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p key={i} className="text-[#687671] leading-relaxed mb-4">
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="mt-12 pt-8 border-t border-[#E5E5E0]">
                  <p className="text-sm font-semibold text-[#1A211E] mb-4">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-full bg-[#E8F0ED] text-sm text-[#2D5A4C]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {/* Share */}
                <div className="p-6 rounded-2xl bg-white border border-[#E5E5E0] card-neumorphic">
                  <p className="text-sm font-semibold text-[#1A211E] mb-4">Share this article</p>
                  <div className="flex gap-2">
                    <button className="w-10 h-10 rounded-xl bg-[#E8F0ED] flex items-center justify-center text-[#2D5A4C] hover:bg-[#2D5A4C] hover:text-white transition-colors">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 rounded-xl bg-[#E8F0ED] flex items-center justify-center text-[#2D5A4C] hover:bg-[#2D5A4C] hover:text-white transition-colors">
                      <Bookmark className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Related CTA */}
                <div className="p-6 rounded-2xl bg-[#2D5A4C] text-white">
                  <h3 className="text-lg font-bold mb-2 font-['Cabinet_Grotesk']">
                    Ready to modernize your healthcare operations?
                  </h3>
                  <p className="text-white/80 text-sm mb-4">
                    See how Lumina OS can help your organization.
                  </p>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#2D5A4C] rounded-xl text-sm font-medium hover:bg-[#E8F0ED] transition-colors"
                  >
                    Start Free Trial
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default BlogPostPage;
