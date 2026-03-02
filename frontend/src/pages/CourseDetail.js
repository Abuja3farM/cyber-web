import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { ArrowLeft, BookOpen, Play, Clock, BarChart } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CourseDetail() {
  const { id } = useParams();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const response = await axios.get(`${API}/courses/${id}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Failed to fetch course:', error);
    } finally {
      setLoading(false);
    }
  };

  const getName = (item) => language === 'ar' ? item.title_ar : item.title;
  const getDescription = (item) => language === 'ar' ? item.description_ar : item.description;
  const getContent = (item) => language === 'ar' ? item.content_ar : item.content;
  const getCategory = (item) => language === 'ar' ? item.category_ar : item.category;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00FF94] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#050505]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-500">Course not found</p>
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

        {/* Course Header */}
        {course.image_url && (
          <div className="h-64 mb-6 overflow-hidden border border-[#222222]">
            <img
              src={course.image_url}
              alt={getName(course)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 mb-4">
          <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">
            {getCategory(course)}
          </span>
          <span className={`px-3 py-1 text-xs font-mono ${
            course.level === 'beginner' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
            course.level === 'intermediate' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
            'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            <BarChart className="w-3 h-3 inline me-1" />
            {t(course.level)}
          </span>
          {course.duration && (
            <span className="text-xs text-gray-500 font-mono">
              <Clock className="w-3 h-3 inline me-1" />
              {course.duration}
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{getName(course)}</h1>
        <p className="text-gray-400 text-lg mb-8">{getDescription(course)}</p>

        {/* Video */}
        {course.video_url && (
          <div className="mb-8">
            <div className="bg-[#0A0A0A] border border-[#222222] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Play className="w-5 h-5 text-[#00FF94]" />
                <span className="font-mono text-sm text-gray-400">VIDEO LESSON</span>
              </div>
              <a
                href={course.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00FF94] hover:underline font-mono text-sm"
              >
                {course.video_url}
              </a>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="bg-[#0A0A0A] border border-[#222222] p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#222222]">
            <BookOpen className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">
              {t('content')}
            </span>
          </div>
          <div className="prose prose-invert max-w-none">
            <div 
              className="text-gray-300 leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: getContent(course).replace(/\n/g, '<br/>') }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
