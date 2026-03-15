# APP Mentor - Sistema Inteligente de Organização de Estudos

Um sistema completo de organização de estudos baseado em neurociência e técnicas comprovadas de aprendizagem.

## Funcionalidades

### 1. Dashboard (Painel Mentor)
- Tempo estudado hoje e na semana
- Revisões pendentes
- Sequência de dias estudando
- Progresso por matéria
- Sugestões inteligentes do mentor

### 2. Quadro Kanban de Estudos
Organização visual estilo Trello com 5 colunas:
- Para Estudar
- Estudando
- Consolidar Conhecimento
- Revisar
- Dominado

### 3. Sessão de Estudo com Pomodoro
- Timer Pomodoro configurável
- Registro de anotações durante o estudo
- Controle de tempo estudado
- Atualização automática de estatísticas

### 4. Desafios Cognitivos
Quatro tipos de desafios para consolidar conhecimento:
- **Técnica de Explicação**: Explique como se ensinasse uma criança
- **Recuperação Ativa**: Escreva tudo que lembra sem consultar
- **Criar Pergunta**: Crie uma pergunta difícil sobre o assunto
- **Aplicação Prática**: Identifique aplicações na vida real

### 5. Sistema de Revisão Espaçada
Baseado em ciência de aprendizagem:
- Revisões automáticas em: 1, 3, 7, 15 e 30 dias
- Maximiza retenção de memória de longo prazo
- Notificações de revisões pendentes

### 6. Mapas Mentais
Baseado no método Tony Buzan:
- Conceito central
- Ramificações principais
- Sub-ramificações
- Organização visual do conhecimento

### 7. Estatísticas Completas
- Tempo total de estudo
- Sessões completadas
- Tópicos dominados
- Desafios completados
- Tempo por matéria
- Histórico de sessões

## Configuração

### 1. Instalar Dependências

\`\`\`bash
npm install
\`\`\`

### 2. Configurar Supabase

1. Crie uma conta em [Supabase](https://supabase.com)
2. Crie um novo projeto
3. Copie a URL do projeto e a chave anônima
4. Edite o arquivo `.env` com suas credenciais:

\`\`\`
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
\`\`\`

### 3. Executar o Projeto

\`\`\`bash
npm run dev
\`\`\`

## Tecnologias Utilizadas

- **React + TypeScript**: Framework e linguagem
- **Vite**: Build tool
- **Tailwind CSS**: Estilização
- **Supabase**: Backend e autenticação
- **Lucide React**: Ícones

## Estrutura do Banco de Dados

O sistema utiliza as seguintes tabelas:

- **subjects**: Matérias de estudo
- **topics**: Tópicos/cartões de estudo
- **study_sessions**: Sessões de estudo com Pomodoro
- **reviews**: Revisões agendadas (sistema espaçado)
- **challenges**: Desafios cognitivos completados
- **mind_maps**: Mapas mentais criados
- **user_stats**: Estatísticas do usuário

Todas as tabelas possuem Row Level Security (RLS) habilitado para garantir que usuários só acessem seus próprios dados.

## Princípios de Aprendizagem

O APP Mentor é baseado em técnicas comprovadas pela neurociência:

- **Revisão Espaçada**: Revisar em intervalos crescentes maximiza retenção
- **Recuperação Ativa**: Tentar lembrar informações fortalece memória
- **Interleaving**: Alternar entre matérias melhora aprendizagem
- **Técnica Feynman**: Explicar com suas palavras aprofunda entendimento
- **Mapas Mentais**: Organização visual facilita conexões neurais
- **Prática Deliberada**: Desafios cognitivos desenvolvem expertise

## Como Usar

1. **Cadastre-se** no sistema
2. **Crie suas matérias** com cores para identificação
3. **Adicione tópicos** ao quadro Kanban
4. **Inicie uma sessão de estudo** com Pomodoro
5. **Complete desafios cognitivos** para consolidar
6. **Revise conforme agendamento** automático
7. **Crie mapas mentais** para organizar conceitos
8. **Acompanhe seu progresso** nas estatísticas

## Segurança

- Autenticação via email/senha com Supabase
- Row Level Security (RLS) em todas as tabelas
- Dados isolados por usuário
- Políticas restritivas de acesso

## Build para Produção

\`\`\`bash
npm run build
\`\`\`

O build será gerado na pasta `dist/`.
