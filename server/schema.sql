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

-- The assistant's library: official pages, fetched and chunked by
-- `npm run ingest:sources`.
create table if not exists sources (
  url text primary key,
  title text not null,
  content_hash text not null,
  fetched_at timestamptz not null default now()
);

create table if not exists source_chunks (
  id bigserial primary key,
  source_url text not null references sources (url) on delete cascade,
  chunk_index int not null,
  title text not null,
  content text not null,
  embedding vector(768) not null,
  fts tsvector generated always as (
    setweight(to_tsvector('english', title), 'A') ||
    setweight(to_tsvector('english', content), 'B')
  ) stored,
  unique (source_url, chunk_index)
);

create index if not exists source_chunks_embedding_idx on source_chunks using hnsw (embedding vector_cosine_ops);
create index if not exists source_chunks_fts_idx on source_chunks using gin (fts);

-- Link-only pages (content/further-reading.yaml). Only our own description is
-- embedded; the pages themselves are never fetched.
create table if not exists reading_links (
  url text primary key,
  title text not null,
  about text not null,
  embedding vector(768) not null
);

-- The API connects with the database owner role. Keep these tables out of
-- Supabase's public REST API.
alter table articles enable row level security;
alter table chunks enable row level security;
alter table sources enable row level security;
alter table source_chunks enable row level security;
alter table reading_links enable row level security;
