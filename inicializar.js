import fs from "fs";

console.log("🔧 Inicializando sistema Puntos Verdes...\n");

const archivos = [
    { path: "usuarios.json", contenido: [] },
    { path: "puntos.json", contenido: [] },
    { path: "materiales.json", contenido: [] },
    { path: "reclamos.json", contenido: [] }
];

archivos.forEach(archivo => {
    if (!fs.existsSync(archivo.path)) {
        fs.writeFileSync(archivo.path, JSON.stringify(archivo.contenido, null, 2));
        console.log(`✅ Creado: ${archivo.path}`);
    } else {
        console.log(`ℹ️  Ya existe: ${archivo.path}`);
    }
});

console.log("\n🎉 Sistema inicializado correctamente!");
console.log("\n📝 Próximos pasos:");
console.log("1. Ejecuta: node crear-admin.js");
console.log("2. Ejecuta: node server.js");
console.log("3. Abre: http://localhost:3000\n");