import { createClient } from '@/lib/supabase/server';

export async function getUserRole() {
  const supabase = await createClient();
  
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) return null;
  
  return profile.role as 'admin' | 'teacher' | 'student' | 'parent';
}
