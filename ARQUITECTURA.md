# Arquitectura y Flujos — Canteras Votación en Vivo

## 1. Arquitectura del Sistema

Vista de alto nivel: cómo se conectan las cuatro capas del sistema.

```mermaid
graph TB
    subgraph Browser["🌐 Browser (puerto 5173)"]
        React["React App<br/>(Vite)"]
        LS["localStorage<br/>(voto por encuesta)"]
    end

    subgraph Backend["⚙️ Backend Node.js (puerto 3001)"]
        Express["Express Server"]
        Routes["/api/encuestas<br/>Router"]
        Models["Mongoose Models<br/>(Encuesta · Voto)"]
    end

    subgraph Docker["🐳 Docker Compose"]
        Mongo["MongoDB 7.0<br/>(puerto 27017)"]
        MongoExpress["Mongo Express<br/>(puerto 8081)"]
    end

    React -->|"fetch() HTTP"| Express
    Express --> Routes
    Routes --> Models
    Models -->|"Mongoose ODM"| Mongo
    MongoExpress -->|"admin UI"| Mongo
    React <-->|"lee/escribe"| LS
```

---

## 2. Árbol de Componentes React

Cómo se componen los componentes y qué datos pasan entre ellos.

```mermaid
graph TD
    App["App.jsx<br/>estado: encuestas · seleccionada · mostrarAdmin"]

    App -->|"encuestas, seleccionada, onSeleccionar"| PollList
    App -->|"onCreada"| PollAdmin
    App -->|"encuestaId"| VotingApp

    VotingApp["VotingApp.jsx<br/>estado: datos · miVoto · cargando<br/>persiste: localStorage"]
    VotingApp -->|"opcion, onVotar, yaVote, cargando"| VotingOption
    VotingApp -->|"opcion, total, esVotada"| ResultsBar

    PollList["PollList.jsx<br/>lista de encuestas clickeables"]
    PollAdmin["PollAdmin.jsx<br/>formulario crear encuesta"]
    VotingOption["VotingOption.jsx<br/>botón de voto"]
    ResultsBar["ResultsBar.jsx<br/>barra animada de resultados"]
```

---

## 3. Modelo de Datos (MongoDB)

Dos colecciones y su relación.

```mermaid
erDiagram
    ENCUESTA {
        ObjectId _id PK
        String pregunta
        Array opciones
        Boolean activa
        Date createdAt
        Date updatedAt
    }
    OPCION {
        String id
        String label
    }
    VOTO {
        ObjectId _id PK
        ObjectId encuestaId FK
        String opcion
        Date createdAt
    }

    ENCUESTA ||--o{ OPCION : "embeds"
    ENCUESTA ||--o{ VOTO : "referenced by"
```

---

## 4. API REST — Endpoints

```mermaid
graph LR
    subgraph GET
        G1["GET /health<br/>estado del servidor"]
        G2["GET /api/encuestas<br/>lista con totalVotos"]
        G3["GET /api/encuestas/:id<br/>resultados por opción"]
    end
    subgraph POST
        P1["POST /api/encuestas<br/>crear encuesta"]
        P2["POST /api/encuestas/:id/votos<br/>registrar voto"]
    end
```

| Método | Ruta | Body | Respuesta |
|--------|------|------|-----------|
| GET | `/health` | — | `{ servidor, mongodb, timestamp }` |
| GET | `/api/encuestas` | — | `[{ _id, pregunta, opciones, totalVotos }]` |
| POST | `/api/encuestas` | `{ pregunta, opciones: [{id, label}] }` | Encuesta creada |
| GET | `/api/encuestas/:id` | — | `{ pregunta, opciones: [{id, label, votos}], total }` |
| POST | `/api/encuestas/:id/votos` | `{ opcion: "a" }` | Voto creado |

---

## 5. Flujo: Crear una Encuesta

```mermaid
sequenceDiagram
    actor Instructor
    participant PollAdmin
    participant api.js
    participant Backend
    participant MongoDB

    Instructor->>PollAdmin: Click "+ Nueva"
    PollAdmin->>PollAdmin: muestra formulario
    Instructor->>PollAdmin: escribe pregunta + opciones
    Instructor->>PollAdmin: click "Crear encuesta"
    PollAdmin->>PollAdmin: valida (pregunta no vacía, ≥2 opciones)
    PollAdmin->>api.js: crearEncuesta(pregunta, opciones)
    api.js->>Backend: POST /api/encuestas
    Backend->>Backend: valida body
    Backend->>MongoDB: Encuesta.save()
    MongoDB-->>Backend: documento guardado
    Backend-->>api.js: 201 + encuesta JSON
    api.js-->>PollAdmin: nueva encuesta
    PollAdmin->>App: onCreada(nueva._id)
    App->>api.js: obtenerEncuestas()
    api.js->>Backend: GET /api/encuestas
    Backend->>MongoDB: Encuesta.find() + Voto.aggregate()
    MongoDB-->>Backend: lista con totales
    Backend-->>App: lista actualizada
    App->>PollList: re-render con nueva encuesta
    App->>VotingApp: muestra nueva encuesta seleccionada
```

---

## 6. Flujo: Registrar un Voto

```mermaid
sequenceDiagram
    actor Participante
    participant VotingApp
    participant localStorage
    participant api.js
    participant Backend
    participant MongoDB

    Participante->>VotingApp: click opción (ej: "Pizza")
    VotingApp->>VotingApp: verifica miVoto === null
    VotingApp->>VotingApp: setCargando(true)
    VotingApp->>api.js: registrarVoto(encuestaId, "b")
    api.js->>Backend: POST /api/encuestas/:id/votos
    Backend->>MongoDB: Encuesta.findById() — valida opción existe
    Backend->>MongoDB: Voto.save()
    MongoDB-->>Backend: voto guardado
    Backend-->>api.js: 201 + voto JSON
    api.js-->>VotingApp: OK
    VotingApp->>localStorage: setItem("canteras_voto_<id>", "b")
    VotingApp->>VotingApp: setMiVoto("b")
    VotingApp->>api.js: obtenerEncuesta(encuestaId)
    api.js->>Backend: GET /api/encuestas/:id
    Backend->>MongoDB: aggregate votos por opción
    MongoDB-->>Backend: conteos actualizados
    Backend-->>VotingApp: { pregunta, opciones con votos, total }
    VotingApp->>VotingApp: oculta botones, muestra ResultsBar
    VotingApp->>VotingApp: setCargando(false)
```

---

## 7. Flujo: Persistencia entre Recargas

```mermaid
flowchart TD
    A([Usuario recarga la página]) --> B[App monta y llama GET /api/encuestas]
    B --> C{¿Hay encuestas?}
    C -->|No| D[Mostrar mensaje vacío]
    C -->|Sí| E[Seleccionar primera encuesta automáticamente]
    E --> F[VotingApp monta con encuestaId]
    F --> G[Lee localStorage.getItem 'canteras_voto_id']
    G --> H{¿Existe voto guardado?}
    H -->|Sí| I[setMiVoto = opción guardada<br/>oculta botones de votación]
    H -->|No| J[miVoto = null<br/>muestra botones de votación]
    I --> K[GET /api/encuestas/:id → carga resultados de MongoDB]
    J --> K
    K --> L[Render: ResultsBar con votos reales de MongoDB]
    L --> M[setInterval cada 3s → repite K]
```

---

## 8. Flujo: Polling de Resultados en Tiempo Real

```mermaid
flowchart LR
    A([VotingApp monta]) -->|"useEffect"| B[cargarVotos]
    B --> C[GET /api/encuestas/:id]
    C --> D[MongoDB aggregate]
    D --> E[setDatos con resultados]
    E --> F[ResultsBar re-render con animación CSS]
    F --> G[setInterval 3000ms]
    G -->|tick| B
    H([VotingApp desmonta]) -->|"clearInterval"| I([polling detenido])
```

---

## 9. Ciclo de Vida Completo

```mermaid
stateDiagram-v2
    [*] --> SinEncuestas: app carga

    SinEncuestas --> CreandoEncuesta: instructor click "+ Nueva"
    CreandoEncuesta --> SinEncuestas: cancelar
    CreandoEncuesta --> EncuestaActiva: POST exitoso

    EncuestaActiva --> EsperandoVoto: usuario no ha votado<br/>(miVoto = null)
    EncuestaActiva --> VotoRegistrado: ya votó en sesión anterior<br/>(localStorage tiene voto)

    EsperandoVoto --> Votando: click en opción
    Votando --> VotoRegistrado: POST exitoso + localStorage guardado
    Votando --> EsperandoVoto: error de red (reintento)

    VotoRegistrado --> VotoRegistrado: polling cada 3s actualiza resultados
    EncuestaActiva --> EncuestaActiva: seleccionar otra encuesta del panel
```
