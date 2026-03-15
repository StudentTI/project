/*
  # APP Mentor - Sistema Inteligente de Organização de Estudos
  
  ## Resumo
  Este schema cria toda a estrutura de dados necessária para o APP Mentor,
  um sistema de organização de estudos baseado em neurociência.
  
  ## Novas Tabelas
  
  ### 1. subjects (Matérias)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `name` (texto, nome da matéria)
  - `color` (texto, cor para identificação visual)
  - `created_at` (timestamp)
  
  ### 2. topics (Tópicos de estudo - Cartões)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `subject_id` (uuid, referência à matéria)
  - `title` (texto, título do tópico)
  - `status` (texto, status no Kanban: to_study, studying, consolidate, review, mastered)
  - `notes` (texto, anotações do aluno)
  - `keywords` (array de texto, palavras-chave)
  - `last_studied_at` (timestamp, última vez que estudou)
  - `times_reviewed` (inteiro, quantas vezes foi revisado)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
  
  ### 3. study_sessions (Sessões de estudo)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `topic_id` (uuid, referência ao tópico)
  - `duration_minutes` (inteiro, duração em minutos)
  - `notes` (texto, anotações da sessão)
  - `completed` (booleano, se foi completada)
  - `created_at` (timestamp)
  
  ### 4. reviews (Revisões agendadas)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `topic_id` (uuid, referência ao tópico)
  - `scheduled_date` (date, data agendada)
  - `completed` (booleano, se foi completada)
  - `completed_at` (timestamp, quando foi completada)
  - `created_at` (timestamp)
  
  ### 5. challenges (Desafios cognitivos completados)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `topic_id` (uuid, referência ao tópico)
  - `challenge_type` (texto, tipo: explanation, active_recall, create_question, practical_application)
  - `response` (texto, resposta do aluno)
  - `created_at` (timestamp)
  
  ### 6. mind_maps (Mapas mentais)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `topic_id` (uuid, referência ao tópico)
  - `central_concept` (texto, conceito central)
  - `branches` (jsonb, estrutura de ramificações)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
  
  ### 7. user_stats (Estatísticas do usuário)
  - `id` (uuid, chave primária)
  - `user_id` (uuid, referência ao usuário)
  - `study_streak` (inteiro, sequência de dias estudando)
  - `last_study_date` (date, última data de estudo)
  - `total_study_minutes` (inteiro, total de minutos estudados)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
  
  ## Segurança (RLS)
  
  Todas as tabelas têm RLS habilitado com políticas restritivas:
  - Usuários só podem acessar seus próprios dados
  - Todas as operações (SELECT, INSERT, UPDATE, DELETE) verificam auth.uid()
*/

-- Tabela de matérias
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  color text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subjects"
  ON subjects FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own subjects"
  ON subjects FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subjects"
  ON subjects FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own subjects"
  ON subjects FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de tópicos (cartões)
CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  status text DEFAULT 'to_study' CHECK (status IN ('to_study', 'studying', 'consolidate', 'review', 'mastered')),
  notes text DEFAULT '',
  keywords text[] DEFAULT '{}',
  last_studied_at timestamptz,
  times_reviewed integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own topics"
  ON topics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own topics"
  ON topics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own topics"
  ON topics FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own topics"
  ON topics FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de sessões de estudo
CREATE TABLE IF NOT EXISTS study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE,
  duration_minutes integer DEFAULT 0,
  notes text DEFAULT '',
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own study sessions"
  ON study_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own study sessions"
  ON study_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study sessions"
  ON study_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own study sessions"
  ON study_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de revisões agendadas
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE NOT NULL,
  scheduled_date date NOT NULL,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de desafios cognitivos
CREATE TABLE IF NOT EXISTS challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE NOT NULL,
  challenge_type text NOT NULL CHECK (challenge_type IN ('explanation', 'active_recall', 'create_question', 'practical_application')),
  response text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own challenges"
  ON challenges FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own challenges"
  ON challenges FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own challenges"
  ON challenges FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own challenges"
  ON challenges FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de mapas mentais
CREATE TABLE IF NOT EXISTS mind_maps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE NOT NULL,
  central_concept text NOT NULL,
  branches jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE mind_maps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own mind maps"
  ON mind_maps FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own mind maps"
  ON mind_maps FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mind maps"
  ON mind_maps FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own mind maps"
  ON mind_maps FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tabela de estatísticas do usuário
CREATE TABLE IF NOT EXISTS user_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  study_streak integer DEFAULT 0,
  last_study_date date,
  total_study_minutes integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own stats"
  ON user_stats FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own stats"
  ON user_stats FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own stats"
  ON user_stats FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own stats"
  ON user_stats FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_topics_user_id ON topics(user_id);
CREATE INDEX IF NOT EXISTS idx_topics_subject_id ON topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_topics_status ON topics(status);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_scheduled_date ON reviews(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_challenges_user_id ON challenges(user_id);
CREATE INDEX IF NOT EXISTS idx_mind_maps_user_id ON mind_maps(user_id);