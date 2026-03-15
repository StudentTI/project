import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Topic {
  id: string;
  title: string;
  subjects?: { name: string; color: string };
}

export default function StudySession() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);

  const [studyTime, setStudyTime] = useState(25);
  const [breakTime, setBreakTime] = useState(5);
  const [timeLeft, setTimeLeft] = useState(studyTime * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  useEffect(() => {
    loadTopics();
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const loadTopics = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('topics')
      .select('id, title, subjects(name, color)')
      .eq('user_id', user.id)
      .in('status', ['to_study', 'studying', 'consolidate'])
      .order('created_at', { ascending: false });

    if (data) setTopics(data as Topic[]);
  };

  const startSession = async () => {
    if (!selectedTopic || !user) return;

    const { data, error } = await supabase
      .from('study_sessions')
      .insert({
        user_id: user.id,
        topic_id: selectedTopic,
        notes: notes,
        completed: false,
        duration_minutes: 0,
      })
      .select()
      .single();

    if (!error && data) {
      setSessionId(data.id);
      setIsRunning(true);
      setTimeLeft(studyTime * 60);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resumeTimer = () => {
    setIsRunning(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(isBreak ? breakTime * 60 : studyTime * 60);
  };

  const handleTimerComplete = () => {
    setIsRunning(false);

    if (!isBreak) {
      setCompletedPomodoros((prev) => prev + 1);
      setIsBreak(true);
      setTimeLeft(breakTime * 60);
    } else {
      setIsBreak(false);
      setTimeLeft(studyTime * 60);
    }
  };

  const completeSession = async () => {
    if (!sessionId || !user) return;

    const duration = completedPomodoros * studyTime;

    await supabase
      .from('study_sessions')
      .update({
        duration_minutes: duration,
        notes: notes,
        completed: true,
      })
      .eq('id', sessionId);

    if (selectedTopic) {
      await supabase
        .from('topics')
        .update({
          last_studied_at: new Date().toISOString(),
          status: 'consolidate',
        })
        .eq('id', selectedTopic);
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: stats } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (stats) {
      const lastStudyDate = stats.last_study_date;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let newStreak = stats.study_streak;
      if (lastStudyDate === yesterdayStr) {
        newStreak += 1;
      } else if (lastStudyDate !== today) {
        newStreak = 1;
      }

      await supabase
        .from('user_stats')
        .update({
          study_streak: newStreak,
          last_study_date: today,
          total_study_minutes: stats.total_study_minutes + duration,
        })
        .eq('user_id', user.id);
    } else {
      await supabase.from('user_stats').insert({
        user_id: user.id,
        study_streak: 1,
        last_study_date: today,
        total_study_minutes: duration,
      });
    }

    setSessionId(null);
    setSelectedTopic('');
    setNotes('');
    setCompletedPomodoros(0);
    setIsBreak(false);
    setTimeLeft(studyTime * 60);
    setIsRunning(false);

    alert('Sessão concluída com sucesso!');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak
    ? ((breakTime * 60 - timeLeft) / (breakTime * 60)) * 100
    : ((studyTime * 60 - timeLeft) / (studyTime * 60)) * 100;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Sessão de Estudo</h1>

      {!sessionId ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Iniciar Nova Sessão</h2>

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
                <option value="">Escolha um tópico para estudar</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title} {topic.subjects ? `- ${topic.subjects.name}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Anotações da sessão
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="Faça anotações sobre o que você está estudando..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tempo de estudo (minutos)
                </label>
                <input
                  type="number"
                  value={studyTime}
                  onChange={(e) => setStudyTime(Number(e.target.value))}
                  min="1"
                  max="60"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tempo de pausa (minutos)
                </label>
                <input
                  type="number"
                  value={breakTime}
                  onChange={(e) => setBreakTime(Number(e.target.value))}
                  min="1"
                  max="30"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              onClick={startSession}
              disabled={!selectedTopic}
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              Iniciar Sessão
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
              <div
                className={`inline-block px-4 py-2 rounded-full text-sm font-medium mb-4 ${
                  isBreak ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                }`}
              >
                {isBreak ? 'Pausa' : 'Estudando'}
              </div>

              <div className="text-6xl font-bold text-gray-800 mb-4">{formatTime(timeLeft)}</div>

              <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                <div
                  className={`h-3 rounded-full transition-all ${
                    isBreak ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-center gap-4">
                {!isRunning ? (
                  <button
                    onClick={resumeTimer}
                    className="bg-blue-600 text-white p-4 rounded-full hover:bg-blue-700 transition-colors"
                  >
                    <Play className="w-6 h-6" />
                  </button>
                ) : (
                  <button
                    onClick={pauseTimer}
                    className="bg-yellow-600 text-white p-4 rounded-full hover:bg-yellow-700 transition-colors"
                  >
                    <Pause className="w-6 h-6" />
                  </button>
                )}

                <button
                  onClick={resetTimer}
                  className="bg-gray-600 text-white p-4 rounded-full hover:bg-gray-700 transition-colors"
                >
                  <RotateCcw className="w-6 h-6" />
                </button>

                <button
                  onClick={completeSession}
                  className="bg-green-600 text-white p-4 rounded-full hover:bg-green-700 transition-colors"
                >
                  <Check className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-4">
              {Array.from({ length: completedPomodoros }).map((_, i) => (
                <div key={i} className="w-3 h-3 bg-blue-600 rounded-full"></div>
              ))}
            </div>

            <p className="text-center text-gray-600">
              {completedPomodoros} pomodoro{completedPomodoros !== 1 ? 's' : ''} completo
              {completedPomodoros !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-800 mb-3">Anotações</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={6}
              placeholder="Continue fazendo anotações..."
            />
          </div>
        </div>
      )}
    </div>
  );
}
