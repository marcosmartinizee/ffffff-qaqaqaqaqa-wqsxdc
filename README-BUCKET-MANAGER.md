# Oracle Cloud Bucket Manager

Una aplicación web con interfaz gráfica para gestionar buckets de Oracle Cloud Infrastructure (OCI) con soporte para diferentes subdominios.

## Características

- **Creación de Bucket Individual**: Crea un bucket a la vez con nombre personalizado y subdominio opcional
- **Creación Masiva**: Crea múltiples buckets simultáneamente con diferentes subdominios
- **Listado de Buckets**: Visualiza todos tus buckets existentes con información detallada
- **Eliminación de Buckets**: Elimina buckets con confirmación de seguridad
- **Interfaz Moderna**: UI responsive con diseño gradiente y animaciones

## Requisitos Previos

1. Cuenta de Oracle Cloud Infrastructure
2. Node.js 12.x o superior
3. Credenciales de OCI con permisos para gestionar Object Storage

## Instalación

1. Las dependencias ya están instaladas. Si necesitas reinstalar:
```bash
npm install
```

2. Crea el archivo de configuración de OCI:
```bash
cp oci-config.example.json oci-config.json
```

3. Edita `oci-config.json` con tus credenciales de Oracle Cloud:

```json
{
  "tenancy": "ocid1.tenancy.oc1..aaaaaaaaxxx",
  "user": "ocid1.user.oc1..aaaaaaaaxxx",
  "fingerprint": "aa:bb:cc:dd:ee:ff:00:11:22:33:44:55:66:77:88:99",
  "privateKey": "-----BEGIN PRIVATE KEY-----\nTU_CLAVE_PRIVADA\n-----END PRIVATE KEY-----",
  "region": "us-phoenix-1",
  "namespace": "tu-namespace",
  "compartmentId": "ocid1.compartment.oc1..aaaaaaaaxxx"
}
```

### Cómo Obtener las Credenciales de OCI

1. **Tenancy OCID**:
   - Ir a OCI Console → Profile → Tenancy: [nombre-tenancy]
   - Copiar el OCID

2. **User OCID**:
   - Ir a Profile → User Settings
   - Copiar el OCID

3. **API Key (Fingerprint & Private Key)**:
   - Ir a User Settings → API Keys → Add API Key
   - Generar una nueva API key pair
   - Guardar la clave privada y copiar el fingerprint

4. **Region**:
   - Ejemplo: `us-phoenix-1`, `us-ashburn-1`, `eu-frankfurt-1`

5. **Namespace**:
   - Ir a Object Storage → Buckets
   - El namespace aparece en la parte superior

6. **Compartment OCID**:
   - Ir a Identity → Compartments
   - Seleccionar el compartment donde crear buckets
   - Copiar el OCID

## Uso

### Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

### Acceder al Bucket Manager

Navega a: `http://localhost:3000/bucket-manager`

### Funcionalidades

#### 1. Crear Bucket Individual

- Ir a la pestaña "Single Bucket"
- Ingresar el nombre del bucket
- (Opcional) Ingresar un subdominio
- Si incluyes un subdominio, el nombre final será: `subdominio-nombre-bucket`
- Hacer clic en "Create Bucket"

#### 2. Creación Masiva de Buckets

- Ir a la pestaña "Bulk Creation"
- Completar los campos de nombre y subdominio para cada bucket
- Hacer clic en "Add Another Bucket" para agregar más filas
- Hacer clic en "Create X Buckets" para crear todos

Ejemplo de creación masiva:
```
app1-storage (subdominio: app1, bucket: storage)
app2-storage (subdominio: app2, bucket: storage)
app3-storage (subdominio: app3, bucket: storage)
```

#### 3. Ver y Eliminar Buckets

- Ir a la pestaña "Bucket List"
- Ver todos los buckets existentes con:
  - Nombre del bucket
  - Compartment ID
  - Fecha de creación
- Hacer clic en "Delete" para eliminar un bucket (con confirmación)
- Hacer clic en "Refresh" para actualizar la lista

## Estructura de Archivos

```
/vercel/sandbox/
├── pages/
│   ├── api/
│   │   ├── buckets.js          # API para operaciones CRUD de buckets
│   │   └── bulk-create.js      # API para creación masiva
│   └── bucket-manager.js        # Interfaz gráfica principal
├── styles/
│   └── BucketManager.module.css # Estilos de la aplicación
├── oci-config.json              # Credenciales de OCI (no incluir en git)
└── oci-config.example.json      # Plantilla de configuración
```

## API Endpoints

### GET /api/buckets
Lista todos los buckets en el compartment configurado

**Response:**
```json
{
  "success": true,
  "buckets": [...]
}
```

### POST /api/buckets
Crea un nuevo bucket

**Body:**
```json
{
  "bucketName": "mi-bucket",
  "subdomain": "app1"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bucket \"app1-mi-bucket\" created successfully",
  "bucket": {...}
}
```

### DELETE /api/buckets
Elimina un bucket

**Body:**
```json
{
  "bucketName": "app1-mi-bucket"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Bucket \"app1-mi-bucket\" deleted successfully"
}
```

### POST /api/bulk-create
Crea múltiples buckets simultáneamente

**Body:**
```json
{
  "buckets": [
    { "bucketName": "storage", "subdomain": "app1" },
    { "bucketName": "storage", "subdomain": "app2" }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Created 2 buckets successfully",
  "results": [...],
  "errors": [...]
}
```

## Seguridad

- ⚠️ **IMPORTANTE**: El archivo `oci-config.json` contiene información sensible
- Este archivo está excluido de git mediante `.gitignore`
- Nunca compartas tus credenciales de OCI
- Asegúrate de que tu usuario de OCI tenga solo los permisos necesarios

## Permisos Requeridos en OCI

Tu usuario de OCI necesita los siguientes permisos:

```
Allow user <username> to manage buckets in compartment <compartment-name>
Allow user <username> to manage objects in compartment <compartment-name>
```

## Solución de Problemas

### Error: "OCI configuration file not found"
- Asegúrate de haber creado el archivo `oci-config.json`
- Verifica que el archivo esté en la raíz del proyecto

### Error: "Unauthorized" o "Authentication failed"
- Verifica que tus credenciales de OCI sean correctas
- Confirma que el fingerprint coincida con tu API key
- Asegúrate de que la clave privada esté en el formato correcto (con saltos de línea `\n`)

### Error: "BucketAlreadyExists"
- El nombre del bucket ya existe en tu namespace
- Los nombres de bucket deben ser únicos dentro del namespace

### Error: "Permission denied"
- Verifica que tu usuario tenga los permisos necesarios en el compartment
- Contacta con tu administrador de OCI para solicitar permisos

## Desarrollo

### Compilar para Producción

```bash
npm run build
```

### Desplegar

La aplicación está configurada para Netlify, pero puede desplegarse en cualquier plataforma que soporte Next.js.

## Tecnologías Utilizadas

- **Next.js 12**: Framework de React
- **React 17**: Biblioteca de UI
- **OCI SDK**: SDK oficial de Oracle Cloud Infrastructure
- **CSS Modules**: Estilos con ámbito local

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia del repositorio original.

## Soporte

Si encuentras problemas o tienes preguntas sobre:
- **Oracle Cloud**: Consulta la [documentación oficial de OCI](https://docs.oracle.com/en-us/iaas/Content/home.htm)
- **Esta aplicación**: Revisa los logs de la consola del navegador y del servidor
