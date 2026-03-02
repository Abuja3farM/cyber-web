import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { ArrowLeft, FileText, User, Calendar, Tag } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function BlogDetail() {
  const { id } = useParams();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`${API}/blog/${id}`);
      setPost(response.data);
    } catch (error) {
      console.error('Failed to fetch post:', error);
    } finally {
      setLoading(false);
    }
  };

  const getName = (item) => language === 'ar' ? item.title_ar : item.title;
  const getContent = (item) => language === 'ar' ? item.content_ar : item.content;
  const getCategory = (item) => language === 'ar' ? item.category_ar : item.category;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00FF94] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#050505]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-500">Post not found</p>
          <Button onClick={() => navigate('/dashboard')} className="mt-4 cyber-btn-secondary rounded-none">
            {t('back')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <div className="noise-overlay" />
      <Header />

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('back')}
        </Button>

        {/* Post Header */}
        {post.image_url && (
          <div className="h-72 mb-6 overflow-hidden border border-[#222222]">
            <img
              src={post.image_url}
              alt={getName(post)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">
          {getCategory(post)}
        </span>

        <h1 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-6">{getName(post)}</h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-6 mb-8 pb-6 border-b border-[#222222]">
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <User className="w-4 h-4" />
            <span className="font-mono">{post.author}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <Calendar className="w-4 h-4" />
            <span className="font-mono">{new Date(post.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-[#1A1A1A] border border-[#333333] text-gray-400 text-xs font-mono"
              >
                <Tag className="w-3 h-3 inline me-1" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="bg-[#0A0A0A] border border-[#222222] p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#222222]">
            <FileText className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">
              ARTICLE
            </span>
          </div>
          <div className="prose prose-invert max-w-none">
            <div 
              className="text-gray-300 leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: getContent(post).replace(/\n/g, '<br/>') }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
