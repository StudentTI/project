import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Clock, Target, Book, Brain, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Stats {
  totalMinutes: number;
  totalSessions: number;
  totalTopics: number;
  masteredTopics: number;
  completedChallenges: number;
  completedReviews: number;
  streak: number;
  subjectStats: { name: string; minutes: number; color: string }[];
  recentSessions: any[];
}

export default function Statistics() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalMinutes: 0,
    totalSessions: 0,
    totalTopics: 0,
    masteredTopics: 0,
    completedChallenges: 0,
    completedReviews: 0,
    streak: 0,
    subjectStats: [],
    recentSessions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    const [
      sessions,
      topics,
      challenges,
      reviews,
      userStats,
    ] = await Promise.all([
      supabase
        .from('study_sessions')
        .select('*, topics(title, subjects(name, color))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('topics')
        .select('*, subjects(name, color)')
        .eq('user_id', user.id),
      supabase
        .from('challenges')
        .select('*')
        .eq('user_id', user.id),
      supabase
        .from('reviews')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', true),
      supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle(),
    ]);

    const totalMinutes = sessions.data?.reduce((sum, s) => sum + s.duration_minutes, 0) || 0;
    const totalSessions = sessions.data?.length || 0;
    const totalTopics = topics.data?.length || 0;
    const masteredTopics = topics.data?.filter((t) => t.status === 'mastered').length || 0;
    const completedChallenges = challenges.data?.length || 0;
    const completedReviews = reviews.data?.length || 0;
    const streak = userStats.data?.study_streak || 0;

    const subjectMap = new Map();
    sessions.data?.forEach((session: any) => {
      if (session.topics?.subjects) {
        const subjectName = session.topics.subjects.name;
        const subjectColor = session.topics.subjects.color;

        if (!subjectMap.has(subjectName)) {
          subjectMap.set(subjectName, {
            name: subjectName,
            minutes: 0,
            color: subjectColor,
          });
        }
        subjectMap.get(subjectName).minutes += session.duration_minutes;
      }
    });

    const subjectStats = Array.from(subjectMap.values()).sort(
      (a, b) => b.minutes - a.minutes
    );

    const recentSessions = sessions.data?.slice(0, 10) || [];

    setStats({
      totalMinutes,
      totalSessions,
      totalTopics,
      masteredTopics,
      completedChallenges,
      completedReviews,
      streak,
      subjectStats,
      recentSessions,
    });

    setLoading(false);
  };

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}min`;
    return `${hours}h ${mins}min`;
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Estatísticas</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-8 h-8" />
            <BarChart3 className="w-6 h-6 opacity-50" />
          </div>
          <p className="text-blue-100 text-sm mb-1">Tempo Total de Estudo</p>
          <p className="text-3xl font-bold">{formatMinutes(stats.totalMinutes)}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-8 h-8" />
            <TrendingUp className="w-6 h-6 opacity-50" />
          </div>
          <p className="text-green-100 text-sm mb-1">Sessões de Estudo</p>
          <p className="text-3xl font-bold">{stats.totalSessions}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Book className="w-8 h-8" />
            <CheckCircle className="w-6 h-6 opacity-50" />
          </div>
          <p className="text-purple-100 text-sm mb-1">Tópicos Dominados</p>
          <p className="text-3xl font-bold">
            {stats.masteredTopics}/{stats.totalTopics}
          </p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Brain className="w-8 h-8" />
            <TrendingUp className="w-6 h-6 opacity-50" />
          </div>
          <p className="text-orange-100 text-sm mb-1">Desafios Completados</p>
          <p className="text-3xl font-bold">{stats.completedChallenges}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Tempo por Matéria</h2>

          {stats.subjectStats.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Nenhum dado disponível</p>
          ) : (
            <div className="space-y-4">
              {stats.subjectStats.map((subject, index) => {
                const maxMinutes = Math.max(...stats.subjectStats.map((s) => s.minutes));
                const percentage = (subject.minutes / maxMinutes) * 100;

                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: subject.color }}
                        ></div>
                        <span className="text-gray-700 font-medium">{subject.name}</span>
                      </div>
                      <span className="text-gray-600 text-sm font-semibold">
                        {formatMinutes(subject.minutes)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="h-3 rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: subject.color,
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Visão Geral</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
                <span className="font-medium text-gray-700">Tópicos Totais</span>
              </div>
              <span className="text-2xl font-bold text-gray-800">{stats.totalTopics}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-100">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <span className="font-medium text-gray-700">Revisões Completadas</span>
              </div>
              <span className="text-2xl font-bold text-gray-800">{stats.completedReviews}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-100">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <span className="font-medium text-gray-700">Sequência de Estudos</span>
              </div>
              <span className="text-2xl font-bold text-gray-800">{stats.streak} dias</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Sessões Recentes</h2>

        {stats.recentSessions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhuma sessão registrada</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Tópico
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Matéria
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Duração
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Data
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.recentSessions.map((session: any) => (
                  <tr key={session.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-800">
                      {session.topics?.title || 'Sem tópico'}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {session.topics?.subjects && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: session.topics.subjects.color }}
                          ></div>
                          <span className="text-gray-700">
                            {session.topics.subjects.name}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-800">
                      {formatMinutes(session.duration_minutes)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(session.created_at).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
