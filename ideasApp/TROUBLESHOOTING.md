# Guía de Solución de Problemas - EmprendeIdeas

## Error: "Error guardando la idea"

Este error puede tener varias causas. Sigue estos pasos para resolverlo:

### 1. Verificar Conexión a Supabase

Abre la consola de desarrollo y busca mensajes de error detallados. Los mensajes ahora incluyen información específica sobre qué falló.

### 2. Configuración de Supabase

#### A. Verificar que la tabla existe:

```sql
-- Ejecuta esto en el SQL Editor de Supabase
CREATE TABLE IF NOT EXISTS ideas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### B. Verificar permisos de la tabla:

```sql
-- Permite insertar datos desde la app
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

-- Crear política para permitir insertar
CREATE POLICY "Permitir insertar ideas" ON ideas
  FOR INSERT WITH CHECK (true);

-- Crear política para permitir leer
CREATE POLICY "Permitir leer ideas" ON ideas
  FOR SELECT USING (true);

-- Crear política para permitir eliminar
CREATE POLICY "Permitir eliminar ideas" ON ideas
  FOR DELETE USING (true);
```

#### C. Configurar Storage (para las imágenes):

1. Ve a Storage en Supabase Dashboard
2. Crea un bucket llamado `ideas`
3. Haz el bucket público:
   - Click en los 3 puntos del bucket `ideas`
   - Selecciona "Make public"

4. Configura las políticas del bucket:

```sql
-- Política para permitir subir archivos
CREATE POLICY "Permitir subir imágenes" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'ideas');

-- Política para permitir leer archivos
CREATE POLICY "Permitir leer imágenes" ON storage.objects
  FOR SELECT USING (bucket_id = 'ideas');

-- Política para permitir eliminar archivos
CREATE POLICY "Permitir eliminar imágenes" ON storage.objects
  FOR DELETE USING (bucket_id = 'ideas');
```

### 3. Errores Comunes y Soluciones

#### Error: "relation 'public.ideas' does not exist"
- **Causa**: La tabla no está creada
- **Solución**: Ejecuta el SQL del punto 2.A

#### Error: "new row violates row-level security policy"
- **Causa**: RLS está activado pero no hay políticas
- **Solución**: Ejecuta el SQL del punto 2.B

#### Error: "Error al subir imagen"
- **Causa**: El bucket no existe o no tiene permisos
- **Solución**: Sigue los pasos del punto 2.C

#### Error: "Not authenticated"
- **Causa**: Las credenciales de Supabase son incorrectas
- **Solución**: Verifica `services/supabase.js` con las credenciales correctas de tu proyecto

### 4. Prueba Sin Imagen

Si el problema persiste con imágenes, intenta:
1. Crear una idea sin foto
2. Esto te dirá si el problema es con Storage o con la tabla

### 5. Ver Logs Detallados

Los nuevos mensajes de error incluyen:
- Punto exacto donde falló (subida de imagen vs. guardado en DB)
- Mensaje de error específico de Supabase
- Información de debug en la consola

### 6. Verificar Credenciales

En `services/supabase.js`:
- URL debe ser: `https://[TU-PROYECTO].supabase.co`
- ANON_KEY debe ser la clave pública (anon/public key), NO la service_role key

### 7. Internet y Conectividad

- Verifica que tienes conexión a internet
- Si usas el emulador, asegúrate que puede acceder a internet
- En iOS simulator, a veces hay que reiniciar para que funcione la red

## Cómo Obtener Más Información

Cuando aparezca el error, abre las Developer Tools:
- En Expo: Presiona `j` para abrir el debugger
- En consola verás logs detallados como:
  ```
  Guardando en Supabase: {title: "...", description: "..."}
  Error de Supabase: {message: "..."}
  ```

Esta información te dirá exactamente qué está fallando.
