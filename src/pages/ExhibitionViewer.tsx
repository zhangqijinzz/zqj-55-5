import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Eye,
  Sparkles,
  ArrowRight,
  Calendar,
  Layers,
} from 'lucide-react';
import ExhibitCard from '../components/ExhibitCard';
import { useMuseumStore } from '../store/useMuseumStore';
import type { Exhibition, Exhibit } from '../types';

export default function ExhibitionViewer() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const {
    getExhibitionByShareToken,
    exhibits,
  } = useMuseumStore();

  const [exhibition, setExhibition] = useState<Exhibition | undefined>();
  const [exhibitList, setExhibitList] = useState<Exhibit[]>([]);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    if (token) {
      const ex = getExhibitionByShareToken(token);
      if (ex) {
        setExhibition(ex);
        setIsValid(true);
        const list = ex.exhibitIds
          .map(eid => exhibits.find(e => e.id === eid))
          .filter(Boolean) as Exhibit[];
        setExhibitList(list);
      } else {
        setIsValid(false);
      }
    }
  }, [token, getExhibitionByShareToken, exhibits]);

  if (isValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-coral-200 border-t-coral-500 rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  if (isValid === false || !exhibition) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm"
        >
          <div className="text-6xl mb-6">🔒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">链接已失效</h2>
          <p className="text-gray-500 mb-8 text-sm leading-relaxed">
            这个展览链接可能已过期或不存在，请向策展人获取最新的分享链接。
          </p>
          <Link
            to="/exhibitions/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-coral-500 to-coral-400 text-white rounded-full font-medium hover:shadow-lg transition-all btn-bounce"
          >
            <Sparkles size={18} />
            我也要创建策展
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 bg-cream-50">
      {/* 顶部封面 */}
      <div
        className="relative min-h-[280px] text-white overflow-hidden"
        style={{ backgroundColor: exhibition.coverColor }}
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/15 rounded-full" />
        <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-white/10 rounded-full" />
        <div className="absolute top-36 right-16 w-24 h-24 bg-white/5 rounded-full" />
        <div className="absolute bottom-24 left-20 w-12 h-12 bg-white/5 rounded-full" />

        <div className="relative z-10 pt-12 px-4 flex justify-between items-start">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <ChevronDown size={22} style={{ transform: 'rotate(90deg)' }} />
          </button>
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-3 py-2">
            <Eye size={14} />
            <span className="text-xs font-medium">访客浏览模式</span>
          </div>
        </div>

        <div className="relative z-10 px-6 pb-10 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-white/80 text-sm mb-2 flex items-center gap-1">
              <Sparkles size={12} />
              主题展览
            </p>
            <h1 className="text-4xl font-bold mb-3 drop-shadow-sm leading-tight">
              {exhibition.name}
            </h1>
            {exhibition.description && (
              <p className="text-white/80 text-sm mb-4 leading-relaxed">
                {exhibition.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-white/70 text-sm">
              <span className="flex items-center gap-1">
                <Layers size={12} />
                {exhibitList.length} 件展品
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(exhibition.createdAt).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 内容区域 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-cream-50 rounded-t-[2rem] -mt-6 relative z-20"
      >
        <div className="px-4 pt-6">
          {exhibitList.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🎨</div>
              <p className="text-gray-500 mb-2">这个策展还没有展品</p>
              <p className="text-sm text-gray-400 mb-6">
                策展人还在精心筹备中，敬请期待~
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <span className="w-1 h-5 bg-coral-500 rounded-full" />
                  展品列表
                </h2>
                <p className="text-xs text-gray-500 mt-1 ml-3">
                  点击展品卡片查看详情
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-4">
                {exhibitList.map((exhibit, index) => (
                  <div key={exhibit.id}>
                    <ExhibitCard
                      exhibit={exhibit}
                      index={index}
                      variant="compact"
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* 底部引导卡片 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="fixed bottom-0 left-0 right-0 z-40"
      >
        <div className="max-w-lg mx-auto px-4 pb-6">
          <div className="bg-gradient-to-br from-coral-500 via-coral-400 to-amber-400 rounded-3xl p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-white" />
                  <h3 className="text-white font-bold text-lg">
                    你也想拥有自己的策展吗？
                  </h3>
                </div>
                <p className="text-white/80 text-sm">
                  简单几步，打造你的专属主题展览
                </p>
              </div>
              <Link
                to="/exhibitions/create"
                className="flex-shrink-0 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
              >
                <ArrowRight size={22} className="text-coral-500" strokeWidth={2.5} />
              </Link>
            </div>
            <Link
              to="/exhibitions/create"
              className="mt-4 w-full py-3 bg-white/20 backdrop-blur rounded-2xl text-white font-medium text-center flex items-center justify-center gap-2 hover:bg-white/30 transition-colors"
            >
              <Sparkles size={16} />
              我也要创建策展
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
