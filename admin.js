import fs from "fs";

const usuariosPath = "usuarios.json";

if (!fs.existsSync(usuariosPath)) {
    fs.writeFileSync(usuariosPath, JSON.stringify([]));
}

const data = fs.readFileSync(usuariosPath, "utf8");
const usuarios = JSON.parse(data);

const adminEmail = "admin@puntosverdes.com";
const existe = usuarios.find(u => u.email === adminEmail);

if (existe) {
    console.log("❌ El usuario admin ya existe");
} else {
    const admin = {
        email: adminEmail,
        password: "admin123",
        nombre: "Administrador",
        rol: "admin"
    };

    usuarios.push(admin);
    fs.writeFileSync(usuariosPath, JSON.stringify(usuarios, null, 2));

    console.log("✅ Usuario administrador creado:");
    console.log("📧 Email: admin@puntosverdes.com");
    console.log("🔒 Password: admin123");
}