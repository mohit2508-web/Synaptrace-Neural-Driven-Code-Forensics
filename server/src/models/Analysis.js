import { getSupabase } from '../config/database.js';

class Analysis {
  static async create({ userId, code, language, fileName }) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('analyses')
        .insert({
          user_id: userId,
          code,
          language,
          file_name: fileName || 'code_snippet',
          status: 'pending',
          progress: 0
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    }
    
    const id = Date.now().toString();
    return {
      id,
      user_id: userId,
      code,
      language,
      file_name: fileName || 'code_snippet',
      status: 'pending',
      progress: 0,
      result: null,
      error: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
  }

  static async findById(id) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    return null;
  }

  static async findByUserId(userId, limit = 50) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) return [];
      return data || [];
    }
    
    return [];
  }

  static async updateStatus(id, status, progress = null, result = null, error = null, processingTime = null) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const updates = { status };
      if (progress !== null) updates.progress = progress;
      if (result !== null) updates.result = result;
      if (error !== null) updates.error = error;
      if (processingTime !== null) updates.processing_time = processingTime;
      updates.updated_at = new Date().toISOString();
      
      const { data, error: updateError } = await supabase
        .from('analyses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      return data;
    }
    
    return { id, status, progress, result, error };
  }
}

export default Analysis;
