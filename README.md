# 📊 Trading Journal

Tu diario de trading personal — PWA lista para instalar en móvil.

---

## 🚀 Subir a Vercel en 5 minutos

### 1. Instala Git (si no lo tienes)
https://git-scm.com/downloads

### 2. Crea cuenta en GitHub
https://github.com → Sign up (gratis)

### 3. Sube el proyecto a GitHub
Abre una terminal en la carpeta `trading-journal` y ejecuta:

```bash
git init
git add .
git commit -m "Trading Journal v1"
git branch -M main
```

Luego ve a GitHub → New Repository → ponle nombre → crea sin README.
Copia los comandos que te da y pégalos en la terminal (algo como):

```bash
git remote add origin https://github.com/TU_USUARIO/trading-journal.git
git push -u origin main
```

### 4. Despliega en Vercel
1. Ve a https://vercel.com → Sign up con tu cuenta de GitHub
2. Click en **"Add New Project"**
3. Selecciona tu repositorio `trading-journal`
4. Click en **Deploy** (Vercel detecta todo automáticamente)
5. En ~1 minuto tendrás tu URL: `https://trading-journal-xxx.vercel.app`

### 5. Instala como app en tu iPhone
1. Abre la URL en **Safari** (importante, no Chrome)
2. Toca el botón **Compartir** (cuadrado con flecha ↑)
3. Scroll abajo → **"Añadir a pantalla de inicio"**
4. ¡Listo! Aparece como app nativa 🎉

---

## 💻 Desarrollo local

```bash
npm install
npm start
```

Abre http://localhost:3000

---

## 📁 Estructura

```
trading-journal/
├── public/
│   ├── index.html      # HTML base con meta tags PWA
│   └── manifest.json   # Config de la PWA (icono, nombre, color)
├── src/
│   ├── index.js        # Punto de entrada React
│   └── App.jsx         # La app completa
├── package.json
└── vercel.json
```
