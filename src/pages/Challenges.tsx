import { useEffect, useState } from 'react';
import { Brain, Lightbulb, HelpCircle, Target, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Topic {
  id: string;
  title: string;
  subjects?: { name: string; color: string };
}

const challengeTypes = [
  {
    id: 'explanation',
    title: 'Técnica de Explicação',
    description: 'Explique este conceito como se estivesse ensinando uma criança',
    icon: Brain,
    color: 'blue',
  },
  {
    id: 'active_recall',
    title: 'Recuperação Ativa',
    description: 'Sem olhar suas anotações, escreva tudo que lembra',
    icon: Lightbulb,
    color: 'yellow',
  },
  {
    id: 'create_question',
    title: 'Criar Pergunta',
    description: 'Crie uma pergunta difícil sobre o assunto',
    icon: HelpCircle,
    color: 'purple',
  },
  {
    id: 'practical_application',
    title: 'Aplicação Prática',
    description: 'Onde esse conhecimento pode ser aplicado na vida real?',
    icon: Target,
    color: 'green',
  },
];

export default function Challenges() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedChallenge, setSelectedChallenge] = useState<string>('');
  const [response, setResponse] = useState('');
  const [completedChallenges, setCompletedChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    const [topicsRes, challengesRes] = await Promise.all([
      supabase
        .from('topics')
        .select('id, title, subjects(name, color)')
        .eq('user_id', user.id)
        .eq('status', 'consolidate')
        .order('created_at', { ascending: false }),
      supabase
        .from('challenges')
        .select('*, topics(title)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    if (topicsRes.data) setTopics(topicsRes.data as Topic[]);
    if (challengesRes.data) setCompletedChallenges(challengesRes.data);
    setLoading(false);
  };

  const submitChallenge = async () => {
    if (!user || !selectedTopic || !selectedChallenge || !response.trim()) return;

    const { error } = await supabase.from('challenges').insert({
      user_id: user.id,
      topic_id: selectedTopic,
      challenge_type: selectedChallenge,
      response: response,
    });

    if (!error) {
      await supabase
        .from('topics')
        .update({ status: 'review' })
        .eq('id', selectedTopic);

      const reviewDates = [1, 3, 7, 15, 30];
      const reviews = reviewDates.map((days) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return {
          user_id: user.id,
          topic_id: selectedTopic,
          scheduled_date: date.toISOString().split('T')[0],
          completed: false,
        };
      });

      await supabase.from('reviews').insert(reviews);

      setResponse('');
      setSelectedTopic('');
      setSelectedChallenge('');
      loadData();

      alert('Desafio concluído! Revisões agendadas com sucesso.');
    }
  };

  const selectedChallengeType = challengeTypes.find((c) => c.id === selectedChallenge);

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Desafios Cognitivos</h1>

      {topics.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Nenhum tópico para consolidar
          </h2>
          <p className="text-gray-600">
            Complete uma sessão de estudo para desbloquear os desafios cognitivos
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Novo Desafio</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selecione um tópico
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Escolha um tópico</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title} {topic.subjects ? `- ${topic.subjects.name}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de desafio
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {challengeTypes.map((challenge) => {
                    const Icon = challenge.icon;
                    const isSelected = selectedChallenge === challenge.id;

                    return (
                      <button
                        key={challenge.id}
                        onClick={() => setSelectedChallenge(challenge.id)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mb-2 text-${challenge.color}-600`} />
                        <p className="font-semibold text-gray-800 text-sm">{challenge.title}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedChallengeType && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700">{selectedChallengeType.description}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sua resposta
                </label>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={8}
                  placeholder="Escreva sua resposta aqui..."
                />
              </div>

              <button
                onClick={submitChallenge}
                disabled={!selectedTopic || !selectedChallenge || !response.trim()}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Concluir Desafio
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Desafios Recentes</h2>

            {completedChallenges.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                Nenhum desafio concluído ainda
              </p>
            ) : (
              <div className="space-y-4">
                {completedChallenges.map((challenge) => {
                  const challengeType = challengeTypes.find((c) => c.id === challenge.challenge_type);
                  const Icon = challengeType?.icon || Brain;

                  return (
                    <div
                      key={challenge.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`bg-${challengeType?.color}-100 p-2 rounded-lg`}>
                          <Icon className={`w-5 h-5 text-${challengeType?.color}-600`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">
                            {challenge.topics?.title || 'Tópico removido'}
                          </h3>
                          <p className="text-sm text-gray-600">{challengeType?.title}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-3">{challenge.response}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(challenge.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-gray-800 mb-4">Por que fazer desafios cognitivos?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <p>Fortalece a memória de longo prazo</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <p>Aprofunda o entendimento do conteúdo</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <p>Identifica lacunas no conhecimento</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <p>Desenvolve pensamento crítico</p>
          </div>
        </div>
      </div>
    </div>
  );
}
