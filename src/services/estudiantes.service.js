export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
export function validarEstudiante(body) {
    const MIN_NOMBRE = 3;
    const MAX_NOMBRE = 80;

    const { nombre, email, carrera } = body ?? {};
    if (typeof nombre !== 'string' || nombre.trim().length < MIN_NOMBRE) {
        throw new ApiError(400, 'Nombre: mínimo 3 caracteres');
    }
    if (nombre.trim().length > MAX_NOMBRE) {
        throw new ApiError(400, 'Nombre demasiado largo');
    }

    if (typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw new ApiError(400, 'Email inválido');
    }
    if (typeof carrera !== 'string' || !carrera.trim()) {
        throw new ApiError(400, 'Carrera obligatoria');
    }
    return {
        nombre: nombre.trim(), email: email.trim().toLowerCase(),
        carrera: carrera.trim()
    };
}
export function validarId(valor) {
    if (!/^\d+$/.test(String(valor)) || !Number.isSafeInteger(Number(valor)) || Number(valor)
        < 1) {
        throw new ApiError(400, 'ID inválido');
    }
    return Number(valor);
}
export function crearServicio(repo) {
    function obtener(id) {
        const estudiante = repo.buscar(id);
        if (!estudiante) throw new ApiError(404, 'Estudiante no encontrado');
        return estudiante;
    }
    function verificarEmail(email, id) {
        if (repo.listar().some(e => e.email === email && e.id !== id)) {
            throw new ApiError(409, 'Email ya registrado');
        }
    }
    return {
        listar: () => repo.listar(),
        obtener,
        crear(body) {
            const datos = validarEstudiante(body);
            verificarEmail(datos.email);
            return repo.crear(datos);
        },
        actualizar(id, body) {
            obtener(id);
            const datos = validarEstudiante(body);
            verificarEmail(datos.email, id);
            return repo.actualizar(id, datos);
        },
        eliminar(id) {
            obtener(id);
            repo.eliminar(id);
        }
    };
}
