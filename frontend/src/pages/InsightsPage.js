import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import axios from 'axios';
import {
  Search,
  Calendar,
  Clock,
  Eye,
  ArrowRight,
  Tag,
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const InsightsPage = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [search, selectedCategory]);

  const fetchPosts = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory) params.append('category', selectedCategory);
      
      const { data } = await axios.get(`${API}/blog/posts?${params.toString()}`);
      setPosts(data.posts || []);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get(`${API}/blog/categories`);
      setCategories(data.categories || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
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

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-[#E8F0ED]/30 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-[#D48C70] mb-4">Insights</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1A211E] mb-6 font-['Cabinet_Grotesk'] tracking-tight">
              Healthcare insights & resources
            </h1>
            <p className="text-lg lg:text-xl text-[#687671] leading-relaxed">
              Expert perspectives on telemedicine, healthcare technology, and the future of patient care.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#687671]" />
                <Input
                  type="text"
                  placeholder="Search articles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="search-input"
                  className="pl-12 rounded-xl border-[#E5E5E0] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] h-12"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                data-testid="category-filter"
                className="h-12 px-4 rounded-xl border border-[#E5E5E0] bg-white text-[#1A211E] focus:border-[#2D5A4C] focus:ring-[#2D5A4C] focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills */}
      {categories.length > 0 && (
        <section className="py-8 border-b border-[#E5E5E0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-2 justify-center">
              <Button
                variant={selectedCategory === '' ? 'default' : 'outline'}
                onClick={() => setSelectedCategory('')}
                className={`rounded-full ${
                  selectedCategory === ''
                    ? 'bg-[#2D5A4C] text-white hover:bg-[#22453A]'
                    : 'border-[#E5E5E0] text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]'
                }`}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full ${
                    selectedCategory === cat
                      ? 'bg-[#2D5A4C] text-white hover:bg-[#22453A]'
                      : 'border-[#E5E5E0] text-[#687671] hover:text-[#1A211E] hover:bg-[#E8F0ED]'
                  }`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Posts Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-48 bg-[#E8F0ED] rounded-2xl mb-4" />
                  <div className="h-4 bg-[#E8F0ED] rounded w-1/4 mb-2" />
                  <div className="h-6 bg-[#E8F0ED] rounded w-3/4 mb-2" />
                  <div className="h-4 bg-[#E8F0ED] rounded w-full" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-[#687671]">No articles found</p>
              <p className="text-[#687671] mt-2">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, i) => (
                <Link
                  key={post.id}
                  to={`/insights/${post.id}`}
                  data-testid={`post-card-${i}`}
                  className="group block"
                >
                  <article className="h-full rounded-2xl bg-white border border-[#E5E5E0] overflow-hidden card-neumorphic hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    {/* Cover Image */}
                    <div className="h-48 overflow-hidden bg-[#E8F0ED]">
                      {post.cover_image ? (
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tag className="w-12 h-12 text-[#2D5A4C]/30" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {/* Category */}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-semibold text-[#D48C70] uppercase tracking-wider">
                          {post.category}
                        </span>
                      </div>

                      {/* Title */}
                      <h2 className="text-xl font-bold text-[#1A211E] mb-3 font-['Cabinet_Grotesk'] group-hover:text-[#2D5A4C] transition-colors line-clamp-2">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      <p className="text-[#687671] text-sm leading-relaxed mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>

                      {/* Meta */}
                      <div className="flex items-center justify-between text-xs text-[#687671]">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(post.created_at)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {getReadTime(post.content)} min read
                          </span>
                        </div>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {post.views}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-20 lg:py-32 bg-[#2D5A4C]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 font-['Cabinet_Grotesk']">
            Stay updated on healthcare innovation
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Subscribe to our newsletter for the latest insights on telemedicine, healthcare technology, and industry trends.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email"
              data-testid="newsletter-email"
              className="rounded-xl border-0 bg-white/10 text-white placeholder:text-white/50 focus:bg-white/20"
            />
            <Button className="bg-white text-[#2D5A4C] hover:bg-[#E8F0ED] rounded-xl px-8 font-medium">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default InsightsPage;
