import { getSupabase } from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  static async create({ email, password, name }) {
    const supabase = getSupabase();
    const hashedPassword = await bcrypt.hash(password, 12);
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('users')
        .insert({ email, password: hashedPassword, name })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    }
    
    const id = Date.now().toString();
    return {
      id,
      email,
      name,
      role: 'user',
      isActive: true,
      created_at: new Date(),
      updated_at: new Date(),
    };
  }

  static async findOne({ email }) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    return null;
  }

  static async findById(id) {
    const supabase = getSupabase();
    
    if (supabase.from) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    return null;
  }

  static async comparePassword(user, candidatePassword) {
    return await bcrypt.compare(candidatePassword, user.password);
  }
}

export default User;
