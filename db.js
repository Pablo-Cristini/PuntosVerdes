
import fs from "fs";

const filePath = "usuarios.json"; // usaremos un JSON como almacenamiento real

// Si el archivo no existe, lo creamos vacío
if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
}

// Leer usuarios
export function getUsuarios() {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
}

// Guardar usuarios
export function saveUsuarios(usuarios) {
    fs.writeFileSync(filePath, JSON.stringify(usuarios, null, 2));
}
