# 🔧 Solución: "Error guardando la idea"

## ✅ Cambios Realizados

He mejorado significativamente el manejo de errores para que puedas ver exactamente qué está fallando:

### 1. **Mensajes de Error Detallados**
Ahora cuando falle, verás mensajes específicos como:
- "Error de base de datos: [mensaje específico]"
- "Error al subir imagen: [detalle del problema]"
- Logs en consola con información completa

### 2. **Botón de Prueba de Conexión** 🔧
En la pantalla principal ahora hay un botón azul "🔧 Probar Conexión" que:
- Verifica la conexión a Supabase
- Prueba insertar, leer y eliminar datos
- Verifica que el bucket de Storage existe
- Te dice exactamente qué está mal si algo falla

### 3. **Manejo Robusto de Imágenes**
- Si falla la subida de imagen, continúa guardando la idea sin imagen
- Mejor detección de errores en Storage
- Logs detallados de cada paso

## 🚀 Cómo Diagnosticar el Problema

### Paso 1: Ejecuta la App
```bash
cd /Users/leidycarvajal/Desktop/emprendeIdeas/ideasApp
npx expo start
```

### Paso 2: Usa el Botón de Prueba
1. Abre la app
2. Presiona el botón "🔧 Probar Conexión"
3. Verás un mensaje con el resultado

### Paso 3: Lee los Logs
- En la terminal donde corre Expo, verás logs detallados
- Busca mensajes que empiecen con ❌ o ⚠️

## 🔍 Problemas Comunes y Soluciones

### Problema 1: "relation 'public.ideas' does not exist"
**Solución**: Crea la tabla en Supabase:

```sql
CREATE TABLE ideas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Problema 2: "new row violates row-level security policy"
**Solución**: Configura los permisos en Supabase:

```sql
-- Activar RLS
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir todo (para desarrollo)
CREATE POLICY "Permitir todo en ideas" ON ideas
  FOR ALL USING (true) WITH CHECK (true);
```

### Problema 3: "Error al subir imagen"
**Solución**: Configura el Storage:

1. Ve a **Storage** en Supabase Dashboard
2. Crea un bucket llamado **ideas**
3. Haz clic en el bucket → **Configuration** → **Public bucket** → Actívalo
4. Ve a **Policies** y crea:

```sql
CREATE POLICY "Permitir subir a ideas" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'ideas');

CREATE POLICY "Permitir leer de ideas" ON storage.objects
  FOR SELECT USING (bucket_id = 'ideas');
```

### Problema 4: Credenciales Incorrectas
Verifica `services/supabase.js`:
- La URL debe terminar en `.supabase.co`
- Usa la **anon/public key**, NO la service_role key

## 📝 Archivos Modificados

1. **screens/IdeaForm.js**
   - Mejores mensajes de error
   - Logs detallados
   - Continúa sin imagen si falla la subida

2. **screens/IdeaList.js**
   - Botón de prueba de conexión
   - Mejor manejo de errores al cargar

3. **utils/testSupabase.js** (NUEVO)
   - Función para diagnosticar problemas
   - Prueba completa de todas las funcionalidades

4. **TROUBLESHOOTING.md** (NUEVO)
   - Guía completa de solución de problemas

## 💡 Próximos Pasos

1. **Ejecuta la app** y presiona "🔧 Probar Conexión"
2. **Lee el mensaje** que aparece
3. **Si hay error**, copia el mensaje y síguelo
4. **Revisa la consola** para más detalles

Si el test pasa ✅ pero sigues teniendo problemas:
- Intenta crear una idea SIN foto primero
- Revisa los logs en la consola cuando intentes guardar
- El mensaje de error ahora te dirá exactamente qué falla

## 📞 ¿Necesitas Más Ayuda?

Si el botón de prueba muestra un error específico, ese es el problema que hay que resolver. Los mensajes ahora incluyen:
- ❌ Qué falló
- 📝 Detalles técnicos
- 💡 Sugerencia de cómo arreglarlo
