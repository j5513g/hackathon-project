-- Applied by `npm run db:setup`. Safe to run more than once.
create extension if not exists vector;

create table if not exists articles (
  slug text primary key,
  title text not null,
  topic text not null,
  summary text not null,
  reading_level text not null
);

create table if not exists chunks (
  id bigserial primary key,
  article_slug text not null references articles (slug) on delete cascade,
  chunk_index int not null,
  title text not null,
  content text not null,
  embedding vector(768) not null,
  fts tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', content), 'B')
  ) stored,
  unique (article_slug, chunk_index)
);

create index if not exists chunks_embedding_idx on chunks using hnsw (embedding vector_cosine_ops);
create index if not exists chunks_fts_idx on chunks using gin (fts);

-- The API connects with the database owner role. Keep these tables out of
-- Supabase's public REST API.
alter table articles enable row level security;
alter table chunks enable row level security;
