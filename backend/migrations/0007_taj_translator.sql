CREATE TABLE IF NOT EXISTS translator_usage(id TEXT PRIMARY KEY,day TEXT NOT NULL,provider TEXT NOT NULL,model TEXT NOT NULL,code TEXT NOT NULL,cost REAL NOT NULL CHECK(cost>=0),state TEXT NOT NULL,input_tokens INTEGER,output_tokens INTEGER);
CREATE INDEX IF NOT EXISTS translator_usage_provider_day ON translator_usage(provider,day);
