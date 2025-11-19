import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import fs from "fs";

const app = express();
const PORT = 3000;

// Archivos de datos
const usuariosPath = "usuarios.json";
const puntosPath = "puntos.json";
const materialesPath = "materiales.json";
const reclamosPath = "reclamos.json";

// Inicializar archivos si no existen
if (!fs.existsSync(usuariosPath)) {
    fs.writeFileSync(usuariosPath, JSON.stringify([]));
}
if (!fs.existsSync(puntosPath)) {
    fs.writeFileSync(puntosPath, JSON.stringify([]));
}
if (!fs.existsSync(materialesPath)) {
    fs.writeFileSync(materialesPath, JSON.stringify([]));
}
if (!fs.existsSync(reclamosPath)) {
    fs.writeFileSync(reclamosPath, JSON.stringify([]));
}

// Funciones helper
function getUsuarios() {
    try {
        const data = fs.readFileSync(usuariosPath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error leyendo usuarios:", error);
        return [];
    }
}

function saveUsuarios(usuarios) {
    try {
        fs.writeFileSync(usuariosPath, JSON.stringify(usuarios, null, 2));
    } catch (error) {
        console.error("Error guardando usuarios:", error);
    }
}

function getPuntos() {
    try {
        const data = fs.readFileSync(puntosPath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error leyendo puntos:", error);
        return [];
    }
}

function savePuntos(puntos) {
    try {
        fs.writeFileSync(puntosPath, JSON.stringify(puntos, null, 2));
    } catch (error) {
        console.error("Error guardando puntos:", error);
    }
}

function getMateriales() {
    try {
        const data = fs.readFileSync(materialesPath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Error leyendo materiales:", error);
        return [];
    }
}

function saveMateriales(materiales) {
    try {
        fs.writeFileSync(materialesPath, JSON.stringify(materiales, null, 2));
    } catch (error) {
        console.error("Error guardando materiales:", error);
    }
}

function getReclamos() {
    try {
        // Verificar si el archivo existe
        if (!fs.existsSync(reclamosPath)) {
            console.log("⚠️ reclamos.json no existe, creándolo...");
            fs.writeFileSync(reclamosPath, JSON.stringify([]));
            return [];
        }
        const data = fs.readFileSync(reclamosPath, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("❌ Error leyendo reclamos:", error);
        return [];
    }
}

function saveReclamos(reclamos) {
    try {
        fs.writeFileSync(reclamosPath, JSON.stringify(reclamos, null, 2));
        console.log("✅ Reclamos guardados correctamente");
    } catch (error) {
        console.error("❌ Error guardando reclamos:", error);
        throw error;
    }
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Log de todas las peticiones
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use(express.static("public"));

// ---- RUTAS DE AUTENTICACIÓN ----
app.post("/login", (req, res) => {
    const { email, password } = req.body;
    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === email && u.password === password);

    if (user) {
        res.json({
            success: true,
            message: "Login correcto",
            user: {
                email: user.email,
                nombre: user.nombre || email,
                rol: user.rol || 'cliente'
            }
        });
    } else {
        res.json({ success: false, message: "Email o contraseña incorrectos" });
    }
});

app.post("/register", (req, res) => {
    const { email, password, nombre } = req.body;
    const usuarios = getUsuarios();

    const existe = usuarios.find(u => u.email === email);
    if (existe) {
        return res.json({ success: false, message: "El usuario ya existe" });
    }

    const nuevoUsuario = {
        email,
        password,
        nombre: nombre || email,
        rol: 'cliente'
    };
    usuarios.push(nuevoUsuario);
    saveUsuarios(usuarios);

    res.json({ success: true, message: "Usuario registrado correctamente" });
});

// ---- RUTAS DE PUNTOS VERDES ----
app.get("/puntos", (req, res) => {
    const puntos = getPuntos();
    res.json({ success: true, puntos });
});

// Responsabilidad Unico

app.post("/puntos", (req, res) => {
    const { lat, lng, titulo, descripcion, materiales, userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos para agregar puntos" });
    }

    const puntos = getPuntos();
    const nuevoPunto = {
        id: Date.now(),
        lat,
        lng,
        titulo,
        descripcion,
        materiales: materiales || [],
        creadoPor: userEmail,
        fecha: new Date().toISOString()
    };

    puntos.push(nuevoPunto);
    savePuntos(puntos);

    res.json({ success: true, message: "Punto agregado correctamente", punto: nuevoPunto });
});

app.put("/puntos/:id", (req, res) => {
    const { id } = req.params;
    const { materiales, userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos" });
    }

    let puntos = getPuntos();
    const index = puntos.findIndex(p => p.id === parseInt(id));

    if (index !== -1) {
        puntos[index].materiales = materiales;
        savePuntos(puntos);
        res.json({ success: true, message: "Materiales actualizados", punto: puntos[index] });
    } else {
        res.json({ success: false, message: "Punto no encontrado" });
    }
});

app.delete("/puntos/:id", (req, res) => {
    const { id } = req.params;
    const { userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos para eliminar puntos" });
    }

    let puntos = getPuntos();
    puntos = puntos.filter(p => p.id !== parseInt(id));
    savePuntos(puntos);

    res.json({ success: true, message: "Punto eliminado correctamente" });
});

// ---- RUTAS DE MATERIALES RECICLABLES ----
app.get("/materiales", (req, res) => {
    const materiales = getMateriales();
    res.json({ success: true, materiales });
});

app.post("/materiales", (req, res) => {
    const { nombre, descripcion, color, ejemplos, userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos para agregar materiales" });
    }

    const materiales = getMateriales();
    const nuevoMaterial = {
        id: Date.now(),
        nombre,
        descripcion,
        color,
        ejemplos,
        creadoPor: userEmail,
        fecha: new Date().toISOString()
    };

    materiales.push(nuevoMaterial);
    saveMateriales(materiales);

    res.json({ success: true, message: "Material agregado correctamente", material: nuevoMaterial });
});

app.delete("/materiales/:id", (req, res) => {
    const { id } = req.params;
    const { userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos para eliminar materiales" });
    }

    let materiales = getMateriales();
    materiales = materiales.filter(m => m.id !== parseInt(id));
    saveMateriales(materiales);

    res.json({ success: true, message: "Material eliminado correctamente" });
});

// ---- RUTAS DE RECLAMOS/SUGERENCIAS ----
app.get("/reclamos", (req, res) => {
    try {
        const reclamos = getReclamos();
        res.json({ success: true, reclamos });
    } catch (error) {
        console.error("Error al obtener reclamos:", error);
        res.json({ success: false, message: "Error al cargar reclamos" });
    }
});

app.post("/reclamos", (req, res) => {
    try {
        console.log("\n📥 POST /reclamos - Nueva solicitud recibida");
        console.log("Body recibido:", req.body);

        const { tipo, asunto, mensaje, userEmail, userName } = req.body;

        // Validar datos
        if (!tipo || !asunto || !mensaje || !userEmail || !userName) {
            console.log("❌ Faltan campos requeridos");
            return res.json({
                success: false,
                message: "Faltan campos requeridos"
            });
        }

        console.log("✅ Datos válidos, obteniendo reclamos existentes...");
        const reclamos = getReclamos();
        console.log(`📊 Reclamos existentes: ${reclamos.length}`);

        const nuevoReclamo = {
            id: Date.now(),
            tipo,
            asunto,
            mensaje,
            userEmail,
            userName,
            estado: 'pendiente',
            fecha: new Date().toISOString()
        };

        console.log("📝 Nuevo reclamo creado:", nuevoReclamo);

        reclamos.push(nuevoReclamo);

        console.log("💾 Guardando reclamos...");
        saveReclamos(reclamos);

        console.log("✅ Reclamo guardado exitosamente\n");
        res.json({ success: true, message: "Reclamo/Sugerencia enviado correctamente" });
    } catch (error) {
        console.error("❌ ERROR en POST /reclamos:", error);
        console.error("Stack trace:", error.stack);
        res.status(500).json({
            success: false,
            message: "Error al enviar el reclamo: " + error.message
        });
    }
});

app.patch("/reclamos/:id", (req, res) => {
    const { id } = req.params;
    const { estado, userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos" });
    }

    let reclamos = getReclamos();
    const index = reclamos.findIndex(r => r.id === parseInt(id));

    if (index !== -1) {
        reclamos[index].estado = estado;
        saveReclamos(reclamos);
        res.json({ success: true, message: "Estado actualizado" });
    } else {
        res.json({ success: false, message: "Reclamo no encontrado" });
    }
});

app.delete("/reclamos/:id", (req, res) => {
    const { id } = req.params;
    const { userEmail } = req.body;

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === userEmail);

    if (!user || user.rol !== 'admin') {
        return res.json({ success: false, message: "No tienes permisos" });
    }

    let reclamos = getReclamos();
    reclamos = reclamos.filter(r => r.id !== parseInt(id));
    saveReclamos(reclamos);

    res.json({ success: true, message: "Reclamo eliminado" });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log("\n" + "=".repeat(50));
    console.log("🌿 SERVIDOR PUNTOS VERDES INICIADO");
    console.log("=".repeat(50));
    console.log(`\n📍 URL: http://localhost:${PORT}`);
    console.log("\n📁 Archivos verificados:");
    console.log(`   ${fs.existsSync(usuariosPath) ? '✅' : '❌'} usuarios.json`);
    console.log(`   ${fs.existsSync(puntosPath) ? '✅' : '❌'} puntos.json`);
    console.log(`   ${fs.existsSync(materialesPath) ? '✅' : '❌'} materiales.json`);
    console.log(`   ${fs.existsSync(reclamosPath) ? '✅' : '❌'} reclamos.json`);
    console.log("\n🔑 Crear usuario administrador:");
    console.log("   node crear-admin.js");
    console.log("\n" + "=".repeat(50) + "\n");
});