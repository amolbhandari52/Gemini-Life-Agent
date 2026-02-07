import { createClient } from '@supabase/supabase-js';
import { Goal, DayTask } from '@/types/plan';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Create a new goal
export async function createGoal(
  title: string,
  summary: string,
  days: DayTask[]
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .insert({
      title,
      summary,
      days,
      progress: 0,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating goal:', error);
    throw error;
  }

  return data as Goal;
}

// Get the latest goal
export async function getLatestGoal(): Promise<Goal | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      return null;
    }
    console.error('Error fetching goal:', error);
    throw error;
  }

  return data as Goal;
}

// Update a goal's progress
export async function updateGoal(
  id: string,
  progress: number,
  days: DayTask[]
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({
      progress,
      days,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating goal:', error);
    throw error;
  }

  return data as Goal;
}

// Get a goal by ID
export async function getGoalById(id: string): Promise<Goal | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching goal by ID:', error);
    return null;
  }

  return data as Goal;
}
