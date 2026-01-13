# Oracle Cloud Infrastructure (OCI) Bucket Manager - Setup Guide

## 📋 Descripción

Esta aplicación te permite gestionar buckets de Oracle Cloud Infrastructure (OCI) Object Storage a través de una interfaz gráfica web moderna. Puedes:

- ✅ Crear buckets con diferentes subdominios
- ✅ Listar todos tus buckets existentes
- ✅ Eliminar buckets cuando ya no los necesites
- ✅ Configurar acceso público/privado
- ✅ Ver información detallada de cada bucket

## 🚀 Configuración Inicial

### Paso 1: Obtener Credenciales de OCI

Para usar esta aplicación, necesitas configurar las credenciales de tu cuenta de Oracle Cloud:

#### 1.1 Tenancy OCID
1. Inicia sesión en [Oracle Cloud Console](https://cloud.oracle.com)
2. Haz clic en tu perfil (esquina superior derecha)
3. Selecciona **Tenancy: [tu-tenancy-name]**
4. Copia el **OCID** que aparece

#### 1.2 User OCID
1. En Oracle Cloud Console, haz clic en tu perfil
2. Selecciona **User Settings**
3. Copia tu **User OCID**

#### 1.3 Generar API Key y Fingerprint
1. En **User Settings**, ve a la sección **API Keys**
2. Haz clic en **Add API Key**
3. Selecciona **Generate API Key Pair**
4. Descarga la **Private Key** (archivo `.pem`)
5. Haz clic en **Add** - verás el **Fingerprint** generado
6. Copia el **Fingerprint**

#### 1.4 Region
Tu región de OCI (ejemplo: `us-phoenix-1`, `us-ashburn-1`, `eu-frankfurt-1`)

#### 1.5 Compartment OCID (Opcional)
1. Ve a **Identity & Security** → **Compartments**
2. Selecciona el compartment donde quieres crear buckets
3. Copia el **OCID** del compartment
4. Si no lo especificas, se usará el compartment raíz (tenancy)

### Paso 2: Configurar Variables de Entorno

#### Opción A: Archivo .env (Desarrollo Local)

1. Copia el archivo de ejemplo:
```bash
cp .env.example .env
```

2. Edita el archivo `.env` con tus credenciales:
```bash
OCI_TENANCY_ID=ocid1.tenancy.oc1..aaaaaaaa...
OCI_USER_ID=ocid1.user.oc1..aaaaaaaa...
OCI_FINGERPRINT=aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99
OCI_PRIVATE_KEY=LS0tLS1CRUdJTiBSU0EgUFJJVkFURSBLRVktLS0tLQ...
OCI_REGION=us-phoenix-1
OCI_COMPARTMENT_ID=ocid1.compartment.oc1..aaaaaaaa...
```

#### Opción B: Codificar Private Key en Base64

Para facilitar el uso de la clave privada como variable de entorno:

```bash
# En Linux/Mac:
cat ~/.oci/oci_api_key.pem | base64 -w 0

# En Mac (alternativa):
cat ~/.oci/oci_api_key.pem | base64

# Copia el resultado y úsalo como valor de OCI_PRIVATE_KEY
```

#### Opción C: Variables de Entorno del Sistema

```bash
export OCI_TENANCY_ID="ocid1.tenancy.oc1..aaaaaaaa..."
export OCI_USER_ID="ocid1.user.oc1..aaaaaaaa..."
export OCI_FINGERPRINT="aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99"
export OCI_PRIVATE_KEY="LS0tLS1CRUdJTiBSU0EgUFJJVkFURSBLRVktLS0tLQ..."
export OCI_REGION="us-phoenix-1"
export OCI_COMPARTMENT_ID="ocid1.compartment.oc1..aaaaaaaa..."
```

### Paso 3: Instalar Dependencias

```bash
npm install
```

### Paso 4: Ejecutar la Aplicación

#### Modo Desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:3000

#### Modo Producción:
```bash
npm run build
npm start
```

## 🎯 Uso de la Aplicación

### Crear un Bucket

1. Haz clic en el botón **"+ Create New Bucket"**
2. Completa el formulario:
   - **Subdomain** (opcional): Prefijo para el nombre del bucket (ej: `dev`, `staging`, `prod`)
   - **Bucket Name** (requerido): Nombre base del bucket
   - **Public Access**: Marca si quieres permitir acceso público de lectura
3. Haz clic en **"Create Bucket"**

**Ejemplo:**
- Subdomain: `dev`
- Bucket Name: `images`
- Resultado: `dev-images`

### Listar Buckets

Los buckets se cargan automáticamente al abrir la aplicación. Puedes refrescar la lista haciendo clic en el botón **"↻ Refresh"**.

### Eliminar un Bucket

1. Encuentra el bucket que quieres eliminar
2. Haz clic en el botón **"🗑 Delete"**
3. Confirma la eliminación

**⚠️ Nota:** No puedes eliminar un bucket que contenga objetos. Primero debes eliminar todos los objetos del bucket.

## 🔧 Estructura del Proyecto

```
/vercel/sandbox/
├── lib/
│   └── ociConfig.js          # Configuración del SDK de OCI
├── pages/
│   ├── api/
│   │   └── buckets.js        # API endpoints para operaciones de buckets
│   ├── index.js              # Interfaz gráfica principal
│   └── _app.js
├── styles/
│   └── globals.css           # Estilos de la aplicación
├── .env.example              # Plantilla de variables de entorno
└── OCI_SETUP_GUIDE.md        # Esta guía
```

## 🛠️ API Endpoints

### GET /api/buckets
Lista todos los buckets en tu compartment.

**Respuesta:**
```json
{
  "success": true,
  "buckets": [
    {
      "name": "dev-images",
      "namespace": "your-namespace",
      "timeCreated": "2026-01-13T10:00:00Z",
      "publicAccessType": "NoPublicAccess"
    }
  ],
  "namespace": "your-namespace"
}
```

### POST /api/buckets
Crea un nuevo bucket.

**Body:**
```json
{
  "bucketName": "images",
  "subdomain": "dev",
  "publicAccess": false
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Bucket created successfully",
  "bucket": {
    "name": "dev-images",
    "namespace": "your-namespace",
    "url": "https://objectstorage.us-phoenix-1.oraclecloud.com/n/your-namespace/b/dev-images/o/"
  }
}
```

### DELETE /api/buckets
Elimina un bucket existente.

**Body:**
```json
{
  "bucketName": "dev-images"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Bucket deleted successfully",
  "bucketName": "dev-images"
}
```

## ⚠️ Solución de Problemas

### Error: "Missing required environment variables"
- Verifica que todas las variables de entorno estén configuradas correctamente
- Asegúrate de que el archivo `.env` esté en la raíz del proyecto
- Reinicia el servidor después de modificar las variables de entorno

### Error: "Failed to create bucket" (409)
- El nombre del bucket ya existe
- Los nombres de bucket deben ser únicos dentro del namespace
- Intenta con un nombre diferente

### Error: "Bucket not empty" (409)
- No puedes eliminar un bucket que contiene objetos
- Primero elimina todos los objetos del bucket desde la consola de OCI

### Error: "Authentication failed"
- Verifica que tu API Key esté activa en OCI Console
- Confirma que el Fingerprint coincida con el de tu API Key
- Asegúrate de que la Private Key esté correctamente formateada

### Error: "Permission denied"
- Verifica que tu usuario tenga los permisos necesarios
- Necesitas políticas IAM que permitan `manage object-family` en el compartment

## 📚 Recursos Adicionales

- [OCI Object Storage Documentation](https://docs.oracle.com/en-us/iaas/Content/Object/home.htm)
- [OCI SDK for Node.js](https://docs.oracle.com/en-us/iaas/Content/API/SDKDocs/typescriptsdk.htm)
- [OCI API Keys Setup](https://docs.oracle.com/en-us/iaas/Content/API/Concepts/apisigningkey.htm)

## 🔐 Seguridad

- **Nunca** compartas tu archivo `.env` o tus credenciales de OCI
- Agrega `.env` a tu `.gitignore` (ya incluido)
- Usa variables de entorno del sistema en producción
- Rota tus API Keys periódicamente
- Usa compartments separados para diferentes entornos (dev, staging, prod)

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
