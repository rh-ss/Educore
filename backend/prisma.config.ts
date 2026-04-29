// Connection pooling for 1M+ users
// In production use: DATABASE_URL with pgBouncer pooler URL from Supabase
// Supabase provides: postgresql://postgres.xxx:password@aws-pooler.supabase.com:6543/postgres?pgbouncer=true

export default {
  earlyAccess: true,
};