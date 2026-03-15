import { useEffect, useState } from 'react';
import { Clock, Calendar, RotateCcw, Flame, TrendingUp, Lightbulb } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Stats {
  todayMinutes: number;
  weekMinutes: number;
  pendingReviews: number;
  streak: number;
  subjectsProgress: { name: string; count: number; color: string }[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    todayMinutes: 0,
    weekMinutes: 0,
    pendingReviews: 0,
    streak: 0,
    subjectsProgress: [],
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [sessionsToday, sessionsWeek, reviews, userStats, subjects, topics] = await Promise.all([
      supabase
        .from('study_sessions')
        .select('duration_minutes')
        .eq('user_id', user.id)
        .gte('created_at', today.toISOString()),

      supabase
        .from('study_sessions')
        .select('duration_minutes')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString()),

      supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', false)
        .lte('scheduled_date', new Date().toISOString().split('T')[0]),

      supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle(),

      supabase
        .from('subjects')
        .select('*')
        .eq('user_id', user.id),

      supabase
        .from('topics')
        .select('*, subjects(name, color)')
        .eq('user_id', user.id),
    ]);

    const todayMinutes = sessionsToday.data?.reduce((sum, s) => sum + s.duration_minutes, 0) || 0;
    const weekMinutes = sessionsWeek.data?.reduce((sum, s) => sum + s.duration_minutes, 0) || 0;
    const pendingReviews = reviews.data?.length || 0;
    const streak = userStats.data?.study_streak || 0;

    const subjectMap = new Map();
    topics.data?.forEach((topic: any) => {
      const subjectName = topic.subjects?.name || 'Sem matéria';
      const subjectColor = topic.subjects?.color || '#3B82F6';

      if (!subjectMap.has(subjectName)) {
        subjectMap.set(subjectName, { name: subjectName, count: 0, color: subjectColor });
      }
      subjectMap.get(subjectName).count++;
    });

    const subjectsProgress = Array.from(subjectMap.values());

    setStats({
      todayMinutes,
      weekMinutes,
      pendingReviews,
      streak,
      subjectsProgress,
    });

    generateSuggestions(pendingReviews, topics.data || []);
    setLoading(false);
  };

  const generateSuggestions = (pendingReviews: number, topics: any[]) => {
    const suggestions: string[] = [];

    if (pendingReviews > 0) {
      suggestions.push(`Você tem ${pendingReviews} revisão${pendingReviews > 1 ? 'ões' : ''} pendente${pendingReviews > 1 ? 's' : ''} para hoje`);
    }

    const reviewTopics = topics.filter(t => t.status === 'review');
    if (reviewTopics.length > 0) {
      suggestions.push(`${reviewTopics.length} tópico${reviewTopics.length > 1 ? 's' : ''} aguardando revisão`);
    }

    const consolidateTopics = topics.filter(t => t.status === 'consolidate');
    if (consolidateTopics.length > 0) {
      suggestions.push(`${consolidateTopics.length} tópico${consolidateTopics.length > 1 ? 's' : ''} pronto${consolidateTopics.length > 1 ? 's' : ''} para consolidar conhecimento`);
    }

    const studyingTopics = topics.filter(t => t.status === 'studying');
    if (studyingTopics.length > 0) {
      suggestions.push(`Continue estudando: ${studyingTopics[0].title}`);
    }

    if (suggestions.length === 0) {
      suggestions.push('Ótimo trabalho! Comece um novo tópico de estudo');
    }

    setSuggestions(suggestions);
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Painel Mentor</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Hoje</p>
          <p className="text-3xl font-bold text-gray-800">{stats.todayMinutes}min</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Esta Semana</p>
          <p className="text-3xl font-bold text-gray-800">{stats.weekMinutes}min</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <RotateCcw className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Revisões Pendentes</p>
          <p className="text-3xl font-bold text-gray-800">{stats.pendingReviews}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-red-100 p-3 rounded-lg">
              <Flame className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Sequência</p>
          <p className="text-3xl font-bold text-gray-800">{stats.streak} dias</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="w-6 h-6 text-yellow-600" />
            <h2 className="text-xl font-bold text-gray-800">Sugestões do Mentor</h2>
          </div>
          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-100"
              >
                <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
                <p className="text-gray-700 flex-1">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">Progresso por Matéria</h2>
          </div>
          {stats.subjectsProgress.length > 0 ? (
            <div className="space-y-4">
              {stats.subjectsProgress.map((subject, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: subject.color }}
                      ></div>
                      <span className="text-gray-700 font-medium">{subject.name}</span>
                    </div>
                    <span className="text-gray-600 text-sm">{subject.count} tópicos</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.min((subject.count / Math.max(...stats.subjectsProgress.map(s => s.count))) * 100, 100)}%`,
                        backgroundColor: subject.color,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Nenhuma matéria cadastrada ainda</p>
          )}
        </div>
      </div>
    </div>
  );
}
