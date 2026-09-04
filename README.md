# TAI App - Plataforma Web PWA para Oposiciones TAI (AGE)

Aplicación Web Progresiva (PWA) de alto rendimiento construida con Next.js 14, React 19, TypeScript y Tailwind CSS para la preparación integral de la oposición de **Técnicos Auxiliares de Informática de la Administración General del Estado (TAI)**.

---

## 🌟 Características Principales

- **Temario Canónico Unificado**: 26 temas estructurados secuencialmente por bloques (Bloques I, II, III y IV).
- **Lector Nativo Integrado**: Formato sin bloques Markdown crudos; renderizado limpio con cajas explicativas, tablas y bloques de código con copia rápida.
- **Simulador de Exámenes AGE**: Más de 2.650 preguntas oficial de test con temporizador de 100 min, marcado de preguntas para revisión y corrección oficial de fórmula de examen ($Aciertos - \frac{Fallos}{3}$).
- **Flashcards 3D con Repetición Espaciada**: Tarjetas interactiva para plazos legales, comandos Linux/Windows/SQL, modelos OSI/TCP-IP y puertos.
- **Esquemas Visuales**: Esquemas interactivos de arquitectura de computadores, redes, modelo relacional y flujo de git.
- **Instalable PWA**: Compatible con dispositivos móviles e instalable como app nativa.

---

## 🚀 Despliegue en Vercel con CI/CD (GitHub Actions)

La aplicación incluye un flujo de trabajo de **CI/CD automatizado** mediante **GitHub Actions** en `.github/workflows/deploy.yml`.

### Opción A: Despliegue Automatizado con GitHub Actions (CI/CD)

1. **Subir el código a GitHub**:
   ```bash
   git add .
   git commit -m "feat: setup vercel ci/cd deployment pipeline"
   git push origin main
   ```

2. **Obtener las Credenciales de Vercel**:
   - **`VERCEL_TOKEN`**: Genera un Token de Acceso Personal en [Vercel Account Tokens](https://vercel.com/account/tokens).
   - **`VERCEL_ORG_ID`**: Encuentra tu Org ID en la configuración de tu cuenta/equipo en Vercel (`.vercel/project.json` o Settings > General).
   - **`VERCEL_PROJECT_ID`**: Encuentra el Project ID en la configuración de tu proyecto en Vercel.

3. **Configurar GitHub Secrets**:
   Ve al repositorio en GitHub > **Settings** > **Secrets and variables** > **Actions** > **New repository secret**:
   - `VERCEL_TOKEN`: *(Tu token generado)*
   - `VERCEL_ORG_ID`: *(Tu Org ID)*
   - `VERCEL_PROJECT_ID`: *(Tu Project ID)*

4. **Ejecución Automática**:
   - Cada **Push** a `main` validará el build y desplegará automáticamente a **Producción**.
   - Cada **Pull Request** creará un despliegue de **Preview** para probar cambios aislados.

---

### Opción B: Conexión Directa Vercel + GitHub (Recomendada y más sencilla)

1. Entra en [Vercel Dashboard](https://vercel.com/dashboard).
2. Haz clic en **Add New... > Project**.
3. Importa el repositorio de GitHub (`LeonCarpe/TAI`).
4. Selecciona la carpeta `tai-app` como Root Directory si no está en la raíz.
5. Haz clic en **Deploy**. Vercel gestionará automáticamente las integraciones CI/CD para cada push a `main` y pull requests.

---

## 🛠️ Desarrollo Local

```bash
# 1. Instalar dependencias
npm install

# 2. Ejecutar servidor de desarrollo
npm run dev

# 3. Validar build para producción
npm run build
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.
