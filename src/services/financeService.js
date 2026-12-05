import { DEFAULT_BUDGETS } from '../data/demoData';
import { supabase } from '../lib/supabaseClient';

function mapTransactionRow(row) {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    category: row.category,
    amount: Number(row.amount) || 0,
    date: row.date,
    note: row.note || '',
    isDemo: false,
  };
}

export async function fetchTransactions() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('transactions')
    .select('id, title, type, category, amount, date, note, created_at')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapTransactionRow);
}

export async function createTransaction(tx, userId) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const payload = {
    user_id: userId,
    title: tx.title,
    type: tx.type,
    category: tx.category,
    amount: Number(tx.amount),
    date: tx.date,
    note: tx.note || '',
  };

  const { data, error } = await supabase
    .from('transactions')
    .insert(payload)
    .select('id, title, type, category, amount, date, note, created_at')
    .single();

  if (error) throw error;
  return mapTransactionRow(data);
}

export async function removeTransaction(id) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchBudgets() {
  if (!supabase) return DEFAULT_BUDGETS;

  const { data, error } = await supabase
    .from('budgets')
    .select('category, monthly_limit');

  if (error) throw error;

  const savedMap = new Map(
    (data || []).map((row) => [row.category, Number(row.monthly_limit) || 0])
  );

  const merged = DEFAULT_BUDGETS.map((item) => ({
    category: item.category,
    limit: savedMap.has(item.category) ? savedMap.get(item.category) : item.limit,
  }));

  for (const [category, limit] of savedMap.entries()) {
    if (!merged.some((m) => m.category === category)) {
      merged.push({ category, limit });
    }
  }

  return merged;
}

export async function upsertBudget(userId, category, monthlyLimit) {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const { error } = await supabase.from('budgets').upsert(
    {
      user_id: userId,
      category,
      monthly_limit: Number(monthlyLimit),
    },
    { onConflict: 'user_id,category' }
  );

  if (error) throw error;
}
