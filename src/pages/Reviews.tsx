import { useEffect, useState } from 'react';
import { RotateCcw, CheckCircle, Clock, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Review {
  id: string;
  scheduled_date: string;
  completed: boolean;
  topics: {
    id: string;
    title: string;
    notes: string;
    keywords: string[];
    subjects?: { name: string; color: string };
  };
}

export default function Reviews() {
  const { user } = useAuth();
  const [todayReviews, setTodayReviews] = useState<Review[]>([]);
  const [upcomingReviews, setUpcomingReviews] = useState<Review[]>([]);
  const [completedReviews, setCompletedReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [user]);

  const loadReviews = async () => {
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];

    const [todayRes, upcomingRes, completedRes] = await Promise.all([
      supabase
        .from('reviews')
        .select('*, topics(id, title, notes, keywords, subjects(name, color))')
        .eq('user_id', user.id)
        .eq('completed', false)
        .lte('scheduled_date', today)
        .order('scheduled_date', { ascending: true }),

      supabase
        .from('reviews')
        .select('*, topics(id, title, notes, keywords, subjects(name, color))')
        .eq('user_id', user.id)
        .eq('completed', false)
        .gt('scheduled_date', today)
        .order('scheduled_date', { ascending: true })
        .limit(10),

      supabase
        .from('reviews')
        .select('*, topics(id, title, notes, keywords, subjects(name, color))')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('completed_at', { ascending: false })
        .limit(10),
    ]);

    if (todayRes.data) setTodayReviews(todayRes.data as Review[]);
    if (upcomingRes.data) setUpcomingReviews(upcomingRes.data as Review[]);
    if (completedRes.data) setCompletedReviews(completedRes.data as Review[]);
    setLoading(false);
  };

  const completeReview = async (reviewId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('reviews')
      .update({
        completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq('id', reviewId);

    if (!error) {
      setSelectedReview(null);
      loadReviews();
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Sistema de Revisão Espaçada</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-3xl font-bold text-gray-800">{todayReviews.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Revisões de Hoje</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-gray-800">{upcomingReviews.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Próximas Revisões</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-gray-800">{completedReviews.length}</span>
          </div>
          <p className="text-gray-600 font-medium">Concluídas</p>
        </div>
      </div>

      {selectedReview ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="mb-6">
            <button
              onClick={() => setSelectedReview(null)}
              className="text-blue-600 hover:underline mb-4"
            >
              ← Voltar
            </button>

            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {selectedReview.topics.title}
                </h2>
                {selectedReview.topics.subjects && (
                  <div className="flex items-center gap-2 mb-4">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: selectedReview.topics.subjects.color }}
                    ></div>
                    <span className="text-gray-600">{selectedReview.topics.subjects.name}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => completeReview(selectedReview.id)}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Marcar como Revisado
              </button>
            </div>
          </div>

          {selectedReview.topics.notes && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Anotações</h3>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-700 whitespace-pre-wrap">{selectedReview.topics.notes}</p>
              </div>
            </div>
          )}

          {selectedReview.topics.keywords && selectedReview.topics.keywords.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Palavras-chave</h3>
              <div className="flex flex-wrap gap-2">
                {selectedReview.topics.keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <RotateCcw className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-bold text-gray-800">Para Hoje</h2>
            </div>

            {todayReviews.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma revisão para hoje</p>
            ) : (
              <div className="space-y-3">
                {todayReviews.map((review) => (
                  <button
                    key={review.id}
                    onClick={() => setSelectedReview(review)}
                    className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all"
                  >
                    <h3 className="font-semibold text-gray-800 mb-2">
                      {review.topics.title}
                    </h3>
                    {review.topics.subjects && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: review.topics.subjects.color }}
                        ></div>
                        <span className="text-sm text-gray-600">
                          {review.topics.subjects.name}
                        </span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-800">Próximas</h2>
            </div>

            {upcomingReviews.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma revisão agendada</p>
            ) : (
              <div className="space-y-3">
                {upcomingReviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <h3 className="font-semibold text-gray-800 mb-2">
                      {review.topics.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      {review.topics.subjects && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: review.topics.subjects.color }}
                          ></div>
                          <span className="text-sm text-gray-600">
                            {review.topics.subjects.name}
                          </span>
                        </div>
                      )}
                      <span className="text-xs text-gray-500">
                        {new Date(review.scheduled_date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-bold text-gray-800">Concluídas</h2>
            </div>

            {completedReviews.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhuma revisão concluída</p>
            ) : (
              <div className="space-y-3">
                {completedReviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                  >
                    <h3 className="font-semibold text-gray-700 mb-2">
                      {review.topics.title}
                    </h3>
                    {review.topics.subjects && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: review.topics.subjects.color }}
                        ></div>
                        <span className="text-sm text-gray-600">
                          {review.topics.subjects.name}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl p-6 border border-orange-200">
        <h3 className="font-bold text-gray-800 mb-4">Como funciona a Revisão Espaçada?</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p>Após completar um desafio cognitivo, o sistema agenda revisões automáticas:</p>
          <div className="grid grid-cols-5 gap-2 mt-4">
            <div className="bg-white rounded-lg p-3 text-center border border-orange-200">
              <p className="font-bold text-orange-600">1 dia</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-orange-200">
              <p className="font-bold text-orange-600">3 dias</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-orange-200">
              <p className="font-bold text-orange-600">7 dias</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-orange-200">
              <p className="font-bold text-orange-600">15 dias</p>
            </div>
            <div className="bg-white rounded-lg p-3 text-center border border-orange-200">
              <p className="font-bold text-orange-600">30 dias</p>
            </div>
          </div>
          <p className="mt-4">
            Este método científico maximiza a retenção de memória de longo prazo
          </p>
        </div>
      </div>
    </div>
  );
}
