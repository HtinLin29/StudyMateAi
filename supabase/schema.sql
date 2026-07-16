create table subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  name text not null,
  created_at timestamptz default now()
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references subjects(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  title text not null,
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  note_id uuid references notes(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  role text check (role in ('user', 'assistant')) not null,
  content text not null,
  created_at timestamptz default now()
);

create table quizzes (
  id uuid primary key default gen_random_uuid(),
  note_id uuid references notes(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  questions jsonb not null,
  created_at timestamptz default now()
);

create table quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references quizzes(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  score int not null,
  total int not null,
  created_at timestamptz default now()
);

alter table subjects enable row level security;
alter table notes enable row level security;
alter table chat_messages enable row level security;
alter table quizzes enable row level security;
alter table quiz_attempts enable row level security;

create policy "Users manage own subjects" on subjects for all using (auth.uid() = user_id);
create policy "Users manage own notes" on notes for all using (auth.uid() = user_id);
create policy "Users manage own chats" on chat_messages for all using (auth.uid() = user_id);
create policy "Users manage own quizzes" on quizzes for all using (auth.uid() = user_id);
create policy "Users manage own attempts" on quiz_attempts for all using (auth.uid() = user_id);
