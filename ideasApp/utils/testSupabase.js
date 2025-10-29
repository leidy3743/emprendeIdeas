import { supabase } from '../services/supabase';

/**
 * Función para probar la conexión a Supabase
 * Úsala desde cualquier componente para verificar que todo funciona
 */
export async function testSupabaseConnection() {
  console.log('=== INICIANDO PRUEBA DE SUPABASE ===');
  
  try {
    // 1. Probar conexión básica
    console.log('1. Probando conexión a Supabase...');
    const { data: testData, error: testError } = await supabase
      .from('ideas')
      .select('count');
    
    if (testError) {
      console.error('❌ Error de conexión:', testError.message);
      return {
        success: false,
        error: 'No se pudo conectar a la base de datos',
        details: testError.message
      };
    }
    
    console.log('✅ Conexión exitosa');
    
    // 2. Probar inserción
    console.log('2. Probando inserción de datos...');
    const testIdea = {
      title: 'Test ' + new Date().toISOString(),
      description: 'Prueba automática de conexión',
      image_url: null,
      lat: null,
      lng: null
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('ideas')
      .insert([testIdea])
      .select();
    
    if (insertError) {
      console.error('❌ Error al insertar:', insertError.message);
      return {
        success: false,
        error: 'No se pudo insertar en la base de datos',
        details: insertError.message,
        hint: 'Verifica los permisos RLS (Row Level Security) en Supabase'
      };
    }
    
    console.log('✅ Inserción exitosa:', insertData);
    const insertedId = insertData[0].id;
    
    // 3. Probar lectura
    console.log('3. Probando lectura de datos...');
    const { data: readData, error: readError } = await supabase
      .from('ideas')
      .select('*')
      .eq('id', insertedId)
      .single();
    
    if (readError) {
      console.error('❌ Error al leer:', readError.message);
      return {
        success: false,
        error: 'No se pudo leer de la base de datos',
        details: readError.message
      };
    }
    
    console.log('✅ Lectura exitosa:', readData);
    
    // 4. Probar eliminación
    console.log('4. Probando eliminación...');
    const { error: deleteError } = await supabase
      .from('ideas')
      .delete()
      .eq('id', insertedId);
    
    if (deleteError) {
      console.error('❌ Error al eliminar:', deleteError.message);
      return {
        success: false,
        error: 'No se pudo eliminar de la base de datos',
        details: deleteError.message
      };
    }
    
    console.log('✅ Eliminación exitosa');
    
    // 5. Probar Storage
    console.log('5. Probando Storage...');
    const { data: buckets, error: bucketError } = await supabase
      .storage
      .listBuckets();
    
    if (bucketError) {
      console.error('⚠️ Error al verificar buckets:', bucketError.message);
      return {
        success: true,
        warning: 'Base de datos funciona pero hay problemas con Storage',
        details: bucketError.message,
        hint: 'Crea un bucket llamado "ideas" y hazlo público'
      };
    }
    
    const ideasBucket = buckets.find(b => b.name === 'ideas');
    if (!ideasBucket) {
      console.warn('⚠️ Bucket "ideas" no encontrado');
      return {
        success: true,
        warning: 'Base de datos funciona pero falta el bucket "ideas"',
        hint: 'Ve a Storage en Supabase y crea un bucket público llamado "ideas"'
      };
    }
    
    console.log('✅ Bucket "ideas" encontrado');
    
    console.log('=== ✅ TODAS LAS PRUEBAS EXITOSAS ===');
    return {
      success: true,
      message: 'Supabase está correctamente configurado'
    };
    
  } catch (error) {
    console.error('❌ Error inesperado:', error);
    return {
      success: false,
      error: 'Error inesperado',
      details: error.message
    };
  }
}

/**
 * Función helper para mostrar el resultado de la prueba
 */
export function showTestResult(result) {
  if (result.success) {
    alert(`✅ ${result.message}${result.warning ? '\n\n⚠️ ' + result.warning : ''}`);
  } else {
    alert(`❌ Error: ${result.error}\n\nDetalles: ${result.details}${result.hint ? '\n\n💡 ' + result.hint : ''}`);
  }
  return result;
}
