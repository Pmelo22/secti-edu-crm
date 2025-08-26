import { NextResponse } from 'next/server';
import { createClient, executeWithRetry } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    const categories = await executeWithRetry(async () => {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .order('nome', { ascending: true });

      if (error) {
        console.error('Erro ao buscar categorias:', error);
        throw new Error('Erro ao buscar categorias: ' + error.message);
      }

      return data;
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return NextResponse.json({ error: 'Erro ao buscar categorias' }, { status: 500 });
  }
}
