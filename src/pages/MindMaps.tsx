import { useEffect, useState } from 'react';
import { Map, Plus, Trash2, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Topic {
  id: string;
  title: string;
  subjects?: { name: string; color: string };
}

interface Branch {
  id: string;
  text: string;
  subBranches: { id: string; text: string }[];
}

interface MindMap {
  id: string;
  central_concept: string;
  branches: Branch[];
  topics: {
    id: string;
    title: string;
    subjects?: { name: string; color: string };
  };
}

export default function MindMaps() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [mindMaps, setMindMaps] = useState<MindMap[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [centralConcept, setCentralConcept] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [editingMap, setEditingMap] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    const [topicsRes, mindMapsRes] = await Promise.all([
      supabase
        .from('topics')
        .select('id, title, subjects(name, color)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('mind_maps')
        .select('*, topics(id, title, subjects(name, color))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    if (topicsRes.data) setTopics(topicsRes.data as Topic[]);
    if (mindMapsRes.data) setMindMaps(mindMapsRes.data as MindMap[]);
    setLoading(false);
  };

  const createMindMap = async () => {
    if (!user || !selectedTopic || !centralConcept) return;

    const { error } = await supabase.from('mind_maps').insert({
      user_id: user.id,
      topic_id: selectedTopic,
      central_concept: centralConcept,
      branches: branches,
    });

    if (!error) {
      resetForm();
      loadData();
    }
  };

  const updateMindMap = async (mapId: string) => {
    const { error } = await supabase
      .from('mind_maps')
      .update({
        central_concept: centralConcept,
        branches: branches,
        updated_at: new Date().toISOString(),
      })
      .eq('id', mapId);

    if (!error) {
      resetForm();
      loadData();
    }
  };

  const deleteMindMap = async (mapId: string) => {
    if (!confirm('Tem certeza que deseja excluir este mapa mental?')) return;

    const { error } = await supabase.from('mind_maps').delete().eq('id', mapId);

    if (!error) loadData();
  };

  const editMap = (map: MindMap) => {
    setEditingMap(map.id);
    setSelectedTopic(map.topics.id);
    setCentralConcept(map.central_concept);
    setBranches(map.branches || []);
  };

  const resetForm = () => {
    setEditingMap(null);
    setSelectedTopic('');
    setCentralConcept('');
    setBranches([]);
  };

  const addBranch = () => {
    const newBranch: Branch = {
      id: Date.now().toString(),
      text: '',
      subBranches: [],
    };
    setBranches([...branches, newBranch]);
  };

  const updateBranch = (branchId: string, text: string) => {
    setBranches(
      branches.map((b) => (b.id === branchId ? { ...b, text } : b))
    );
  };

  const deleteBranch = (branchId: string) => {
    setBranches(branches.filter((b) => b.id !== branchId));
  };

  const addSubBranch = (branchId: string) => {
    setBranches(
      branches.map((b) =>
        b.id === branchId
          ? {
              ...b,
              subBranches: [
                ...b.subBranches,
                { id: Date.now().toString(), text: '' },
              ],
            }
          : b
      )
    );
  };

  const updateSubBranch = (branchId: string, subBranchId: string, text: string) => {
    setBranches(
      branches.map((b) =>
        b.id === branchId
          ? {
              ...b,
              subBranches: b.subBranches.map((sb) =>
                sb.id === subBranchId ? { ...sb, text } : sb
              ),
            }
          : b
      )
    );
  };

  const deleteSubBranch = (branchId: string, subBranchId: string) => {
    setBranches(
      branches.map((b) =>
        b.id === branchId
          ? {
              ...b,
              subBranches: b.subBranches.filter((sb) => sb.id !== subBranchId),
            }
          : b
      )
    );
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="h-96 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Mapas Mentais</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            {editingMap ? 'Editar Mapa Mental' : 'Novo Mapa Mental'}
          </h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecione um tópico
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={!!editingMap}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conceito Central
              </label>
              <input
                type="text"
                value={centralConcept}
                onChange={(e) => setCentralConcept(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: Direitos Fundamentais"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Ramificações
                </label>
                <button
                  onClick={addBranch}
                  className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Ramificação
                </button>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {branches.map((branch) => (
                  <div key={branch.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={branch.text}
                        onChange={(e) => updateBranch(branch.id, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ramificação principal"
                      />
                      <button
                        onClick={() => deleteBranch(branch.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="ml-4 space-y-2">
                      {branch.subBranches.map((subBranch) => (
                        <div key={subBranch.id} className="flex gap-2">
                          <input
                            type="text"
                            value={subBranch.text}
                            onChange={(e) =>
                              updateSubBranch(branch.id, subBranch.id, e.target.value)
                            }
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Sub-ramificação"
                          />
                          <button
                            onClick={() => deleteSubBranch(branch.id, subBranch.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => addSubBranch(branch.id)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        + Sub-ramificação
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              {editingMap && (
                <button
                  onClick={resetForm}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
              )}
              <button
                onClick={() =>
                  editingMap ? updateMindMap(editingMap) : createMindMap()
                }
                disabled={!selectedTopic || !centralConcept || branches.length === 0}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                {editingMap ? 'Salvar Alterações' : 'Criar Mapa Mental'}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Meus Mapas Mentais</h2>

          {mindMaps.length === 0 ? (
            <div className="text-center py-12">
              <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum mapa mental criado ainda</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {mindMaps.map((map) => (
                <div
                  key={map.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-1">
                        {map.topics.title}
                      </h3>
                      {map.topics.subjects && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: map.topics.subjects.color }}
                          ></div>
                          <span className="text-sm text-gray-600">
                            {map.topics.subjects.name}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => editMap(map)}
                        className="text-blue-600 hover:text-blue-700 text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => deleteMindMap(map.id)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 mb-3">
                    <p className="text-center font-semibold text-blue-800">
                      {map.central_concept}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {(map.branches || []).map((branch: Branch) => (
                      <div key={branch.id} className="ml-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                          <span className="text-sm font-medium text-gray-800">
                            {branch.text}
                          </span>
                        </div>
                        {branch.subBranches && branch.subBranches.length > 0 && (
                          <div className="ml-6 mt-1 space-y-1">
                            {branch.subBranches.map((subBranch) => (
                              <div key={subBranch.id} className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                                <span className="text-xs text-gray-600">
                                  {subBranch.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-gray-800 mb-4">Benefícios dos Mapas Mentais</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <div>
              <p className="font-medium mb-1">Organização Visual</p>
              <p className="text-gray-600">
                Estrutura hierárquica facilita compreensão
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <div>
              <p className="font-medium mb-1">Conexões Claras</p>
              <p className="text-gray-600">
                Relaciona conceitos e ideias
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
            <div>
              <p className="font-medium mb-1">Memorização</p>
              <p className="text-gray-600">
                Facilita fixação do conteúdo
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
