# SportCheck - Plataforma de Prevención de Lesiones Deportivas

<div align="center">
  <img src="frontend/public/logo.png" alt="SportCheck Logo" width="200"/>
  
  **Prevención de lesiones basada en ciencia para clubes amateurs**
  
</div>

---

## 📋 Tabla de Contenidos

- [Sobre el Proyecto](#sobre-el-proyecto)
- [Stack Tecnológico](#stack-tecnológico)
- [Instalación y Setup](#instalación-y-setup)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Desarrollo](#desarrollo)
- [Testing](#testing)
- [Equipo](#equipo)

---

## 🎯 Sobre el Proyecto

SportCheck es una plataforma web que ayuda a clubes deportivos amateurs a **prevenir lesiones** mediante:

- 📊 Cálculo del **Índice Global de Riesgo (IGR)** multifactorial
- 💪 Registro diario de **wellness** (sueño, fatiga, dolor, ánimo)
- 📈 Método científico **ACWR** (Acute:Chronic Workload Ratio)
- 🦵 Sistema de **recomendaciones preventivas** por zona muscular
- ⚠️ **Alertas automáticas** para entrenadores
- 📱 Diseño **responsive** (móvil first)

**Contexto académico:** Proyecto de la asignatura *Laboratori Integrat del Software (LIS)*, curso 2024-2025.

---

## 🛠️ Stack Tecnológico

### Frontend
- **React 18.2** - Framework UI
- **React Router 6** - Routing SPA
- **Chart.js** - Gráficos interactivos
- **Tailwind CSS** - Estilos utility-first
- **Vite** - Build tool

### Backend
- **PHP 8.0+** - Lenguaje servidor
- **MySQL 8.0** - Base de datos relacional
- **mysqli** - Driver nativo PHP-MySQL

### Herramientas
- **XAMPP** - Entorno desarrollo local
- **Git/GitHub** - Control versiones
- **Jira** - Gestión proyecto Scrum
- **Postman** - Testing API

---

## 🚀 Instalación y Setup

### Prerrequisitos
```bash
# Verificar versiones
node --version   # >= 18.0.0
npm --version    # >= 9.0.0
php --version    # >= 8.0.0
mysql --version  # >= 8.0.0
```

### 1. Clonar el Repositorio
```bash
git clone https://github.com/tu-usuario/sportcheck.git
cd sportcheck
```

### 2. Setup Backend (PHP + MySQL)

#### A) Instalar XAMPP (si no lo tienes)

**Windows:**
- Descargar desde [https://www.apachefriends.org](https://www.apachefriends.org)
- Instalar en `C:\xampp`
- Iniciar Apache y MySQL desde el panel de control

**macOS:**
```bash
brew install --cask xampp
```

**Linux:**
```bash
# Descargar desde la web oficial
sudo chmod 755 xampp-linux-*-installer.run
sudo ./xampp-linux-*-installer.run
```

#### B) Crear Base de Datos

1. Abrir phpMyAdmin: `http://localhost/phpmyadmin`
2. Crear nueva base de datos:
   - Nombre: `sportcheck_db`
   - Cotejamiento: `utf8mb4_unicode_ci`
3. Importar schema:
   - Seleccionar `sportcheck_db`
   - Ir a pestaña **Importar**
   - Seleccionar archivo `db/schema.sql`
   - Clic en **Continuar**

**Alternativa (línea de comandos):**
```bash
# Windows
cd C:\xampp\mysql\bin
mysql -u root -p

# macOS/Linux
mysql -u root -p

# Dentro de MySQL
CREATE DATABASE sportcheck_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sportcheck_db;
SOURCE /ruta/al/proyecto/sportcheck/db/schema.sql;
```

#### C) Configurar Conexión BD

El archivo `backend/config/database.php` ya está configurado con valores por defecto:
```php
$host = "localhost";
$user = "root";
$password = "";  // Vacío en XAMPP por defecto
$database = "sportcheck_db";
```

**⚠️ Si tu MySQL tiene contraseña:** Edita `backend/config/database.php`

#### D) Verificar Conexión
```bash
# Navegar a:
http://localhost/sportcheck/backend/api/test.php

# Deberías ver:
{"message":"Conexión con la base de datos OK"}
```

### 3. Setup Frontend (React)
```bash
cd frontend
npm install
npm start
```

La aplicación se abrirá en `http://localhost:3000`

---

## 📁 Estructura del Proyecto
```
sportcheck/
├── backend/                    # Servidor PHP
│   ├── api/                   # Endpoints REST
│   │   ├── test.php          # Test conexión BD
│   │   ├── login.php         # Autenticación
│   │   ├── register.php      # Registro usuarios
│   │   ├── wellness.php      # CRUD wellness
│   │   └── ...
│   ├── classes/               # Lógica negocio (POO)
│   │   ├── Database.php
│   │   ├── User.php
│   │   ├── IGRCalculator.php
│   │   └── ...
│   ├── config/                # Configuración
│   │   └── database.php      # Conexión MySQL
│   ├── middleware/            # Seguridad
│   │   └── auth.php
│   └── utils/
│
├── frontend/                   # Cliente React
│   ├── public/                # Archivos estáticos
│   │   ├── index.html
│   │   ├── logo.png
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/        # Componentes React
│   │   ├── pages/             # Páginas/Vistas
│   │   ├── services/          # API client
│   │   ├── context/           # Context API
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
│
├── db/                         # Base de datos
│   ├── schema.sql             # Estructura tablas
│   └── seed.sql               # Datos de prueba
│
├── docs/                       # Documentación
│   ├── api.md                 # Endpoints documentados
│   ├── decisiones-arquitectura.md
│   └── manual-usuario.pdf
│
├── .gitignore
└── README.md
```

---

## 💻 Desarrollo

### Workflow Git

**Ramas:**
- `main` - Código estable (producción)
- `develop` - Desarrollo activo
- `feature/nombre-funcionalidad` - Nuevas características
- `bugfix/nombre-bug` - Correcciones

**Proceso:**
```bash
# 1. Crear rama desde develop
git checkout develop
git pull origin develop
git checkout -b feature/login-component

# 2. Hacer commits
git add .
git commit -m "feat: implementar componente Login"

# 3. Push y crear Pull Request
git push origin feature/login-component

# 4. Code review en GitHub
# 5. Merge a develop (aprobar PR)
# 6. Borrar rama feature
```

**Convención de commits:**
```
feat: Nueva funcionalidad
fix: Corrección bug
docs: Documentación
style: Formato código
refactor: Refactorización
test: Añadir tests
chore: Tareas mantenimiento
```

### Endpoints API Disponibles

**Base URL:** `http://localhost/sportcheck/backend/api`

| Método | Endpoint | Descripción | Estado |
|--------|----------|-------------|--------|
| GET | `/test.php` | Test conexión BD | ✅ |
| POST | `/register.php` | Registrar usuario | 🚧 Sprint 1 |
| POST | `/login.php` | Login | 🚧 Sprint 1 |
| POST | `/logout.php` | Logout | 🚧 Sprint 1 |
| POST | `/wellness.php` | Guardar wellness | 🚧 Sprint 2 |
| GET | `/wellness.php?player_id=X` | Obtener wellness | 🚧 Sprint 2 |
| POST | `/workload.php` | Registrar entrenamiento | 🚧 Sprint 2 |
| GET | `/igr/:playerId` | Calcular IGR | 🚧 Sprint 2 |

**Documentación completa:** Ver `docs/api.md`

### Testing Local

**Backend:**
```bash
# Probar endpoint con Postman o curl
curl http://localhost/sportcheck/backend/api/test.php
```

**Frontend:**
```bash
cd frontend
npm test
```

---

## 🧪 Testing

### Testing Manual

**Checklist Sprint 1:**
- [ ] Usuario puede registrarse
- [ ] Usuario puede hacer login
- [ ] Usuario ve "Bienvenido, [Nombre]"
- [ ] Usuario puede hacer logout
- [ ] Sesión persiste al recargar página

### Testing con Postman

Colección disponible en: `docs/postman-collection.json`

**Importar colección:**
1. Abrir Postman
2. File → Import
3. Seleccionar `docs/postman-collection.json`

---

## 👥 Equipo

| Nombre | Rol | Responsabilidades |
|--------|-----|-------------------|
| **Iván López** | Scrum Master / PO | Gestión Jira, Backend, Documentación |
| **Sergi Ruiz** | Co-Líder Técnico | Arquitectura, Full-Stack, Autenticación |
| **Xavier Valero** | Backend Specialist | Endpoints API, Clases PHP, BD |
| **Pau Lage** | Full-Stack | Formularios React, Endpoints, Testing |
| **Jordi Viera** | Frontend Lead | UI/UX, Chart.js, SVG Cuerpo, Responsive |
| **Wenyu Dong** | Full-Stack Developer | Componentes React, CRUD Backend |

**Metodología:** Scrum (6 sprints × 2 semanas)


---

## 📄 Licencia

Este proyecto es académico (asignatura LIS). Todos los derechos reservados al equipo.

---

## 🙏 Agradecimientos

- Profesores de LIS por la guía y recursos
- Documentación oficial de React y PHP

---

**Estado actual:** 🚧 Sprint 1 en progreso

**Última actualización:** Marzo 2025

## Notes added later by dwy1027

SportCheck is a web app for amateur sports clubs. Players and coaches register and log in. Players fill in a daily wellness form (sleep, fatigue, muscle pain, and mood), record training, report pain on a muscle map, and view history and charts. The backend calculates ACWR from recent training load and an injury-risk score (IGR) from ACWR and wellness. Coaches manage teams and sessions, review player status, and see alerts.

### Tech Stack

- Frontend: React 19 with Create React App (`react-scripts`), React Router, Chart.js (`react-chartjs-2` and `chartjs-plugin-zoom`), and CSS
- Backend: PHP REST endpoints that use PDO
- Database: MySQL or MariaDB database named `sportcheck_db`; the matching phpMyAdmin dump is `db/sportcheck_db.sql`
- Local PHP config in `backend/config/database.php` uses host `localhost`, user `root`, an empty password, and database `sportcheck_db`, and its comments refer to XAMPP

### How to run locally

1. Install PHP, Apache, and MySQL or MariaDB. The database config comments assume XAMPP.
2. Create an empty database named `sportcheck_db`.
3. Import `db/sportcheck_db.sql` into `sportcheck_db`. That dump creates the tables; it does not create the database.
4. Place this repository in the web server document root as `SportCheck`. The frontend calls `http://localhost/SportCheck/backend/api/`.
5. If your database login is not the default above, edit `backend/config/database.php`.
6. Start Apache and MySQL or MariaDB.
7. In the `frontend` directory, run `npm install` and then `npm start`.
8. Open `http://localhost:3000`.

### Team and contributions

This was an academic team project for the course Laboratori Integrat del Software (LIS), 2024-2025. The team used Scrum.

- Iván López, Scrum Master / Product Owner: Jira management, backend, documentation
- Sergi Ruiz, Co-Technical Lead: architecture, full-stack, authentication
- Xavier Valero, Backend Specialist: API endpoints, PHP classes, database
- Pau Lage, Full-Stack: React forms, endpoints, testing
- Jordi Viera, Frontend Lead: UI/UX, Chart.js, SVG body map, responsive design
- Wenyu Dong, Full-Stack Developer: React components, backend CRUD

This section was added after the course by dwy1027. The original team project content is unchanged.
