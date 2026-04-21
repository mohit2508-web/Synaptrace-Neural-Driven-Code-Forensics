import { createMockId, getMockStorage, getSupabase, hasSupabase } from '../config/database.js';

class Analysis {
  static async create({ userId, code, language, fileName }) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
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
    
    const mockStorage = getMockStorage();
    const analysis = {
      id: createMockId('analysis'),
      user_id: userId,
      code,
      language,
      file_name: fileName || 'code_snippet',
      status: 'pending',
      progress: 0,
      result: null,
      error: null,
      processing_time: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockStorage.analyses.set(analysis.id, analysis);
    return analysis;
  }

  static async findById(id) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    const mockStorage = getMockStorage();
    return mockStorage.analyses.get(id) || null;
  }

  static async findByUserId(userId, limit = 50) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) return [];
      return data || [];
    }
    
    const mockStorage = getMockStorage();
    return Array.from(mockStorage.analyses.values())
      .filter((analysis) => analysis.user_id === userId)
      .sort((left, right) => new Date(right.created_at) - new Date(left.created_at))
      .slice(0, limit);
  }

  static async updateStatus(id, status, progress = null, result = null, error = null, processingTime = null) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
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
    
    const mockStorage = getMockStorage();
    const analysis = mockStorage.analyses.get(id);

    if (!analysis) {
      return null;
    }

    analysis.status = status;
    if (progress !== null) analysis.progress = progress;
    if (result !== null) analysis.result = result;
    if (error !== null) analysis.error = error;
    if (processingTime !== null) analysis.processing_time = processingTime;
    analysis.updated_at = new Date().toISOString();

    mockStorage.analyses.set(id, analysis);
    return analysis;
  }
}

export default Analysis;
