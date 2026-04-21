import { createMockId, getMockStorage, getSupabase, hasSupabase } from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  static async create({ email, password, name }) {
    const supabase = getSupabase();
    const hashedPassword = await bcrypt.hash(password, 12);
    
    if (hasSupabase()) {
      const { data, error } = await supabase
        .from('users')
        .insert({ email, password: hashedPassword, name })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    }
    
    const mockStorage = getMockStorage();
    const user = {
      id: createMockId('user'),
      email,
      password: hashedPassword,
      name,
      role: 'user',
      isActive: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockStorage.users.set(user.id, user);
    return user;
  }

  static async findOne({ email }) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    const mockStorage = getMockStorage();
    return Array.from(mockStorage.users.values()).find((user) => user.email === email) || null;
  }

  static async findById(id) {
    const supabase = getSupabase();
    
    if (hasSupabase()) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error && error.code !== 'PGRST116') return null;
      return data;
    }
    
    const mockStorage = getMockStorage();
    return mockStorage.users.get(id) || null;
  }

  static async comparePassword(user, candidatePassword) {
    return await bcrypt.compare(candidatePassword, user.password);
  }
}

export default User;
