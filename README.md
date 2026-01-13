# Oracle Cloud Infrastructure Bucket Manager 🪣☁️

Una aplicación web moderna para gestionar buckets de Oracle Cloud Infrastructure (OCI) Object Storage con una interfaz gráfica intuitiva.

![Next.js](https://img.shields.io/badge/Next.js-12.1.5-black)
![React](https://img.shields.io/badge/React-17.0.2-blue)
![OCI SDK](https://img.shields.io/badge/OCI_SDK-Latest-red)

## ✨ Características

- 🎨 **Interfaz Gráfica Moderna** - UI limpia y responsive con diseño gradient
- 🪣 **Crear Buckets** - Crea buckets con subdominios personalizados (dev, staging, prod, etc.)
- 📋 **Listar Buckets** - Visualiza todos tus buckets con información detallada
- 🗑️ **Eliminar Buckets** - Elimina buckets de forma segura con confirmación
- 🔒 **Control de Acceso** - Configura buckets públicos o privados
- ⚡ **Tiempo Real** - Actualización automática de la lista de buckets
- 🎯 **Validación** - Validación de nombres y manejo de errores robusto

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 14+ instalado
- Cuenta de Oracle Cloud Infrastructure
- Credenciales de API de OCI configuradas

### Instalación

1. **Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd vercel/sandbox
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de OCI:
```env
OCI_TENANCY_ID=ocid1.tenancy.oc1..aaaaaaaa...
OCI_USER_ID=ocid1.user.oc1..aaaaaaaa...
OCI_FINGERPRINT=aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99
OCI_PRIVATE_KEY=LS0tLS1CRUdJTiBSU0EgUFJJVkFURSBLRVktLS0tLQ...
OCI_REGION=us-phoenix-1
OCI_COMPARTMENT_ID=ocid1.compartment.oc1..aaaaaaaa...
```

4. **Ejecutar en modo desarrollo**
```bash
npm run dev
```

5. **Abrir en el navegador**
```
http://localhost:3000
```

## 📖 Guía de Configuración Completa

Para una guía detallada de configuración de OCI, consulta [OCI_SETUP_GUIDE.md](./OCI_SETUP_GUIDE.md)

## 🎯 Uso

### Crear un Bucket

1. Haz clic en **"+ Create New Bucket"**
2. Ingresa un **subdomain** (opcional): `dev`, `staging`, `prod`
3. Ingresa el **nombre del bucket**: `images`, `documents`, etc.
4. Marca **"Enable Public Access"** si deseas acceso público
5. Haz clic en **"Create Bucket"**

**Ejemplo:**
- Subdomain: `dev`
- Bucket Name: `images`
- Resultado: `dev-images`

### Listar Buckets

Los buckets se cargan automáticamente. Usa el botón **"↻ Refresh"** para actualizar la lista.

### Eliminar un Bucket

1. Encuentra el bucket en la lista
2. Haz clic en **"🗑 Delete"**
3. Confirma la eliminación

⚠️ **Nota:** El bucket debe estar vacío para poder eliminarlo.

## 🏗️ Arquitectura

```
┌─────────────────┐
│   Frontend      │
│   (Next.js)     │
│   React UI      │
└────────┬────────┘
         │
         │ HTTP Requests
         │
┌────────▼────────┐
│   API Routes    │
│   /api/buckets  │
│   (Next.js API) │
└────────┬────────┘
         │
         │ OCI SDK
         │
┌────────▼────────┐
│   OCI Object    │
│   Storage       │
│   Service       │
└─────────────────┘
```

## 📁 Estructura del Proyecto

```
/vercel/sandbox/
├── lib/
│   └── ociConfig.js          # Configuración del SDK de OCI
├── pages/
│   ├── api/
│   │   └── buckets.js        # API endpoints (GET, POST, DELETE)
│   ├── index.js              # Página principal con UI
│   └── _app.js               # Configuración de Next.js
├── styles/
│   └── globals.css           # Estilos globales
├── components/
│   ├── Header.js             # Componente de encabezado
│   └── Footer.js             # Componente de pie de página
├── .env.example              # Plantilla de variables de entorno
├── OCI_SETUP_GUIDE.md        # Guía detallada de configuración
└── README.md                 # Este archivo
```

## 🔌 API Endpoints

### `GET /api/buckets`
Lista todos los buckets.

**Respuesta:**
```json
{
  "success": true,
  "buckets": [...],
  "namespace": "your-namespace"
}
```

### `POST /api/buckets`
Crea un nuevo bucket.

**Body:**
```json
{
  "bucketName": "images",
  "subdomain": "dev",
  "publicAccess": false
}
```

### `DELETE /api/buckets`
Elimina un bucket.

**Body:**
```json
{
  "bucketName": "dev-images"
}
```

## 🛠️ Tecnologías

- **Frontend:** Next.js 12, React 17
- **Backend:** Next.js API Routes
- **Cloud SDK:** OCI SDK for Node.js
- **Styling:** CSS Modules con diseño gradient moderno
- **HTTP Client:** Axios

## 🔐 Seguridad

- ✅ Variables de entorno para credenciales sensibles
- ✅ `.env` incluido en `.gitignore`
- ✅ Validación de entrada en frontend y backend
- ✅ Manejo seguro de claves privadas
- ✅ Confirmación antes de operaciones destructivas

## 🐛 Solución de Problemas

### Error de autenticación
- Verifica que tus credenciales de OCI sean correctas
- Confirma que el API Key esté activo en OCI Console
- Asegúrate de que el Fingerprint coincida

### Bucket ya existe
- Los nombres de bucket deben ser únicos en el namespace
- Intenta con un nombre diferente o subdomain

### No se puede eliminar bucket
- El bucket debe estar vacío
- Elimina todos los objetos primero desde OCI Console

### Variables de entorno no encontradas
- Reinicia el servidor después de modificar `.env`
- Verifica que `.env` esté en la raíz del proyecto

## 📝 Scripts Disponibles

```bash
npm run dev      # Ejecutar en modo desarrollo
npm run build    # Construir para producción
npm run export   # Exportar sitio estático
```

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- Oracle Cloud Infrastructure por su excelente SDK
- Next.js por el framework
- La comunidad de código abierto

## 📞 Soporte

Si tienes preguntas o problemas:

1. Revisa la [Guía de Configuración](./OCI_SETUP_GUIDE.md)
2. Consulta la [Documentación de OCI](https://docs.oracle.com/en-us/iaas/Content/Object/home.htm)
3. Abre un issue en el repositorio

---

Hecho con ❤️ para la comunidad de Oracle Cloud
