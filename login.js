const form = document.getElementById("loginForm");
const errorMsg = document.getElementById("errorMessage");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (email === "admin@puntosverdes.com" && password === "1234") {
        window.location.href = "mapa.html";
    } else {
        errorMsg.textContent = "Correo o contraseña incorrectos.";
    }
});