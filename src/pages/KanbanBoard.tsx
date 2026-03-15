import { useEffect, useState } from 'react';
import { Plus, BookOpen, Tag, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Topic {
  id: string;
  title: string;
  status: string;
  notes: string;
  keywords: string[];
  subject_id: string;
  subjects?: { name: string; color: string };
  created_at: string;
}

interface Subject {
  id: string;
  name: string;
  color: string;
}

const columns = [
  { id: 'to_study', label: 'Para Estudar', color: 'bg-gray-100', icon: '📚' },
  { id: 'studying', label: 'Estudando', color: 'bg-blue-100', icon: '📖' },
  { id: 'consolidate', label: 'Consolidar', color: 'bg-yellow-100', icon: '🧠' },
  { id: 'review', label: 'Revisar', color: 'bg-orange-100', icon: '🔁' },
  { id: 'mastered', label: 'Dominado', color: 'bg-green-100', icon: '✅' },
];

export default function KanbanBoard() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [showNewSubject, setShowNewSubject] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: '', subject_id: '', notes: '' });
  const [newSubject, setNewSubject] = useState({ name: '', color: '#3B82F6' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    const [topicsRes, subjectsRes] = await Promise.all([
      supabase
        .from('topics')
        .select('*, subjects(name, color)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('subjects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true }),
    ]);

    if (topicsRes.data) setTopics(topicsRes.data as Topic[]);
    if (subjectsRes.data) setSubjects(subjectsRes.data);
    setLoading(false);
  };

  const createTopic = async () => {
    if (!user || !newTopic.title || !newTopic.subject_id) return;

    const { error } = await supabase.from('topics').insert({
      user_id: user.id,
      title: newTopic.title,
      subject_id: newTopic.subject_id,
      notes: newTopic.notes,
      status: 'to_study',
    });

    if (!error) {
      setNewTopic({ title: '', subject_id: '', notes: '' });
      setShowNewTopic(false);
      loadData();
    }
  };

  const createSubject = async () => {
    if (!user || !newSubject.name) return;

    const { error } = await supabase.from('subjects').insert({
      user_id: user.id,
      name: newSubject.name,
      color: newSubject.color,
    });

    if (!error) {
      setNewSubject({ name: '', color: '#3B82F6' });
      setShowNewSubject(false);
      loadData();
    }
  };

  const moveTopicToColumn = async (topicId: string, newStatus: string) => {
    const { error } = await supabase
      .from('topics')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', topicId);

    if (!error) {
      loadData();
    }
  };

  const deleteTopic = async (topicId: string) => {
    const { error } = await supabase.from('topics').delete().eq('id', topicId);
    if (!error) loadData();
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex-1 h-96 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Quadro de Estudos</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowNewSubject(true)}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <Tag className="w-4 h-4" />
            Nova Matéria
          </button>
          <button
            onClick={() => setShowNewTopic(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Novo Tópico
          </button>
        </div>
      </div>

      {showNewSubject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Nova Matéria</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                <input
                  type="text"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Direito Constitucional"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cor</label>
                <input
                  type="color"
                  value={newSubject.color}
                  onChange={(e) => setNewSubject({ ...newSubject, color: e.target.value })}
                  className="w-full h-10 rounded-lg cursor-pointer"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowNewSubject(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={createSubject}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Criar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNewTopic && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Novo Tópico</h2>
            {subjects.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">Você precisa criar uma matéria primeiro</p>
                <button
                  onClick={() => {
                    setShowNewTopic(false);
                    setShowNewSubject(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Criar Matéria
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                  <input
                    type="text"
                    value={newTopic.title}
                    onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Artigo 5º - Direitos Fundamentais"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Matéria</label>
                  <select
                    value={newTopic.subject_id}
                    onChange={(e) => setNewTopic({ ...newTopic, subject_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione uma matéria</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Anotações</label>
                  <textarea
                    value={newTopic.notes}
                    onChange={(e) => setNewTopic({ ...newTopic, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Opcional"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowNewTopic(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={createTopic}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Criar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const columnTopics = topics.filter((t) => t.status === column.id);

          return (
            <div key={column.id} className="flex-shrink-0 w-80">
              <div className={`${column.color} rounded-xl p-4 mb-4`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{column.icon}</span>
                  <h2 className="font-bold text-gray-800">{column.label}</h2>
                  <span className="ml-auto bg-white px-2 py-1 rounded-full text-sm font-medium">
                    {columnTopics.length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {columnTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-800 flex-1">{topic.title}</h3>
                      <button
                        onClick={() => deleteTopic(topic.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        ×
                      </button>
                    </div>

                    {topic.subjects && (
                      <div className="flex items-center gap-2 mb-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: topic.subjects.color }}
                        ></div>
                        <span className="text-sm text-gray-600">{topic.subjects.name}</span>
                      </div>
                    )}

                    {topic.notes && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{topic.notes}</p>
                    )}

                    <div className="flex gap-2 flex-wrap">
                      {columns
                        .filter((c) => c.id !== column.id)
                        .map((targetColumn) => (
                          <button
                            key={targetColumn.id}
                            onClick={() => moveTopicToColumn(topic.id, targetColumn.id)}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                          >
                            → {targetColumn.label}
                          </button>
                        ))}
                    </div>
                  </div>
                ))}

                {columnTopics.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    Nenhum tópico
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
