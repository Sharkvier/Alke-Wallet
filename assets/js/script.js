var saldo = 60000;
var contactoSeleccionado = "";

var contactos = [
    { nombre: "Darling Toledo", datos: "Alias: Darling | Banco Estado | Cuenta: 00124587" },
    { nombre: "Javier Arriagada", datos: "Alias: Shark | Banco de Chile | Cuenta: 00458721" },
    { nombre: "Stephen King", datos: "Alias: Master | Banco Santander | Cuenta: 00841235" },
    { nombre: "Charles Darwin", datos: "Alias: Darwin | Banco BCI | Cuenta: 00963574" },
    { nombre: "Edgar Allan Poe", datos: "Alias: Poe | Banco Itaú | Cuenta: 00231489" },
    { nombre: "Alan Grant", datos: "Alias: Dr. Grant | Banco Scotiabank | Cuenta: 00785612" },
    { nombre: "Indiana Jones", datos: "Alias: Jones | Banco Falabella | Cuenta: 00397854" }
];

var movimientos = [
    { tipo: "Depósito", detalle: "Abono inicial", monto: 60000 }
];

function cargarDatosGuardados() {
    if (localStorage.getItem("alke_saldo")) {
        saldo = parseInt(localStorage.getItem("alke_saldo"));
    }

    if (localStorage.getItem("alke_contactos")) {
        contactos = JSON.parse(localStorage.getItem("alke_contactos"));
    }

    if (localStorage.getItem("alke_movimientos")) {
        movimientos = JSON.parse(localStorage.getItem("alke_movimientos"));
    }
}

function guardarDatos() {
    localStorage.setItem("alke_saldo", saldo);
    localStorage.setItem("alke_contactos", JSON.stringify(contactos));
    localStorage.setItem("alke_movimientos", JSON.stringify(movimientos));
}

function mostrarDinero(numero) {
    return "$" + numero.toLocaleString("es-CL");
}

function actualizarSaldo() {
    $("#balanceMenu").text(mostrarDinero(saldo));
    $("#balanceDeposit").text(mostrarDinero(saldo));
    $("#balanceSend").text(mostrarDinero(saldo));
    $("#balanceTransactions").text(mostrarDinero(saldo));
    $("#saldoResumen").text(mostrarDinero(saldo));
}

function actualizarResumen() {
    $("#cantidadContactos").text(contactos.length);
    $("#cantidadMovimientos").text(movimientos.length);
}

function mostrarContactos(lista) {
    var listaAMostrar = lista || contactos;

    $("#contactsList").html("");

    for (var i = 0; i < listaAMostrar.length; i++) {
        $("#contactsList").append(
            '<div class="tarjeta-contacto" data-nombre="' + listaAMostrar[i].nombre + '">' +
            '<span class="nombre-contacto">' + listaAMostrar[i].nombre + '</span>' +
            '<span class="info-contacto">' + listaAMostrar[i].datos + '</span>' +
            '</div>'
        );
    }
}

function mostrarMovimientos() {
    $("#listaMovimientos").html("");

    for (var i = 0; i < movimientos.length; i++) {
        var claseMonto = "";
        var signo = "";

        if (movimientos[i].monto >= 0) {
            claseMonto = "monto-ok";
            signo = "+";
        } else {
            claseMonto = "monto-mal";
            signo = "-";
        }

        $("#listaMovimientos").append(
            '<article class="movimiento-item">' +
            '<div>' +
            '<span class="movimiento-titulo">' + movimientos[i].tipo + '</span>' +
            '<span class="movimiento-texto">' + movimientos[i].detalle + '</span>' +
            '</div>' +
            '<div class="' + claseMonto + '">' + signo + mostrarDinero(Math.abs(movimientos[i].monto)) + '</div>' +
            '</article>'
        );
    }
}

$(document).ready(function () {
    cargarDatosGuardados();
    actualizarSaldo();
    actualizarResumen();
    mostrarContactos();
    mostrarMovimientos();

    $("#loginForm").submit(function (e) {
        e.preventDefault();

        var usuario = $("#username").val().trim();
        var clave = $("#password").val().trim();

        if (usuario === "javier" && clave === "12345") {
            $("#loginMessage").html('<div class="alert alert-success">Ingreso correcto.</div>');

            setTimeout(function () {
                window.location.href = "menu.html";
            }, 800);
        } else {
            $("#loginMessage").html('<div class="alert alert-danger">Usuario o contraseña incorrectos.</div>');
        }
    });

    $(document).on("click", ".logoutBtn", function (e) {
        e.preventDefault();
        window.location.href = "index.html";
    });

    $("#depositBtn").click(function () {
        var montoDeposito = parseInt($("#amountDeposit").val());

        if (montoDeposito > 0) {
            saldo = saldo + montoDeposito;

            movimientos.unshift({
                tipo: "Depósito",
                detalle: "Depósito realizado en la app",
                monto: montoDeposito
            });

            guardarDatos();
            actualizarSaldo();
            actualizarResumen();
            mostrarMovimientos();

            $("#depositMessage").html('<div class="alert alert-success">Depósito realizado con éxito.</div>');
            $("#amountDeposit").val("");
        } else {
            $("#depositMessage").html('<div class="alert alert-danger">Ingresa un monto válido.</div>');
        }
    });

    $(document).on("click", ".tarjeta-contacto", function () {
        $(".tarjeta-contacto").removeClass("activo");
        $(this).addClass("activo");

        contactoSeleccionado = $(this).data("nombre");
        $("#selectedContact").text(contactoSeleccionado);
    });

    $("#contactSearch").keyup(function () {
        var texto = $(this).val().toLowerCase();
        var contactosFiltrados = [];

        for (var i = 0; i < contactos.length; i++) {
            if (contactos[i].nombre.toLowerCase().indexOf(texto) !== -1) {
                contactosFiltrados.push(contactos[i]);
            }
        }

        mostrarContactos(contactosFiltrados);
    });

    $("#addContactBtn").click(function () {
        var nuevoNombre = $("#newContactName").val().trim();
        var nuevoDato = $("#newContactInfo").val().trim();

        if (nuevoNombre !== "" && nuevoDato !== "") {
            contactos.push({
                nombre: nuevoNombre,
                datos: nuevoDato
            });

            guardarDatos();
            mostrarContactos();
            actualizarResumen();

            $("#newContactName").val("");
            $("#newContactInfo").val("");

            $("#sendMessage").html('<div class="alert alert-success">Contacto agregado correctamente.</div>');
            $("#modalContacto").modal("hide");
        } else {
            $("#sendMessage").html('<div class="alert alert-warning">Completa los datos del contacto.</div>');
        }
    });

    $("#sendBtn").click(function () {
        var montoEnviar = parseInt($("#transferAmount").val());

        if (contactoSeleccionado === "") {
            $("#sendMessage").html('<div class="alert alert-warning">Selecciona un contacto.</div>');
            return;
        }

        if (montoEnviar > 0 && montoEnviar <= saldo) {
            saldo = saldo - montoEnviar;

            movimientos.unshift({
                tipo: "Transferencia enviada",
                detalle: "Envío a " + contactoSeleccionado,
                monto: -montoEnviar
            });

            guardarDatos();
            actualizarSaldo();
            actualizarResumen();
            mostrarMovimientos();

            $("#sendMessage").html('<div class="alert alert-success">Transferencia realizada con éxito.</div>');
            $("#transferAmount").val("");
        } else {
            $("#sendMessage").html('<div class="alert alert-danger">Monto inválido o saldo insuficiente.</div>');
        }
    });
});
