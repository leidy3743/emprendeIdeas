# EmprendeIdeas - App de Gestión de Ideas

Una aplicación móvil desarrollada con React Native y Expo para capturar, gestionar y exportar ideas emprendedoras.

## Características

- Lista de ideas con visualización de tarjetas
- Crear nuevas ideas con título y descripción
- Capturar fotos con la cámara o seleccionar de galería
- Guardar ubicación GPS de las ideas
- Ver detalles completos de cada idea
- Eliminar ideas
- Exportar ideas a formato CSV
- Almacenamiento en Supabase (base de datos y storage)

## Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn
- Expo CLI
- Cuenta de Supabase configurada

## Instalación

1. Navega a la carpeta del proyecto:
```bash
cd ideasApp
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura Supabase:
   - Crea una cuenta en [Supabase](https://supabase.com)
   - Crea un nuevo proyecto
   - Actualiza las credenciales en `services/supabase.js`

4. Crea la tabla en Supabase:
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

5. Crea el bucket de storage:
   - En Supabase, ve a Storage
   - Crea un bucket público llamado "ideas"

## Ejecución

Para iniciar la aplicación:

```bash
npm start
```

Luego elige la plataforma:
- Presiona `i` para iOS (requiere Mac y Xcode)
- Presiona `a` para Android (requiere Android Studio)
- Escanea el QR con Expo Go en tu dispositivo móvil

## Uso de la App

1. **Ver Ideas**: La pantalla principal muestra todas tus ideas guardadas
2. **Nueva Idea**: Toca el botón "Nueva idea" para crear una
3. **Agregar Foto**: Puedes tomar una foto o elegir de la galería
4. **Ubicación**: Captura la ubicación GPS actual
5. **Detalles**: Toca cualquier idea para ver sus detalles completos
6. **Exportar**: Usa el botón "Exportar CSV" para exportar todas tus ideas


## Tecnologías Utilizadas

- React Native
- Expo SDK 54
- React Navigation
- Supabase (Backend & Storage)
- Expo Image Picker
- Expo Location
- Expo File System
- Expo Sharing

## Estructura del Proyecto

```
ideasApp/
├── App.js                 # Punto de entrada con navegación
├── screens/
│   ├── IdeaList.js       # Lista de ideas
│   ├── IdeaForm.js       # Formulario nueva idea
│   └── IdeaDetail.js     # Detalle de idea
├── services/
│   └── supabase.js       # Configuración Supabase
└── utils/
    └── exportCsv.js      # Exportación CSV
```

## Licencia

Este proyecto es de uso educativo y personal.

# EmprendeIdeasSupabase
App móvil (React Native + Expo) de apoyo a mujeres emprendedoras para generar ideas de contenido. Usa Supabase (Postgres).

## Setup 
`npx create-expo-app emprendeIdeasSupabase` or use this repo structure.
`npm install`
`expo start`

## Funcionalidades
- CRUD de ideas (título, descripción, imagen, ubicación)
- Cámara / galería
- Bd Supabase
- Exportar CSV
- Reportes (gráficas)