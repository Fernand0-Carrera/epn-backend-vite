export function crearRepositorioCursos() {
  let siguienteId = 1;
  const datos = [];

  return {
    listar: () => [...datos],
    buscar: (id) => datos.find((c) => c.id === id),
    crear: (datosValidados) => {
      const curso = { id: siguienteId++, ...datosValidados };
      datos.push(curso);
      return curso;
    },
    actualizar: (id, datosValidados) => {
      const i = datos.findIndex((c) => c.id === id);
      if (i === -1) return undefined;
      datos[i] = { id, ...datosValidados };
      return datos[i];
    },
    eliminar: (id) => {
      const i = datos.findIndex((c) => c.id === id);
      if (i === -1) return false;
      datos.splice(i, 1);
      return true;
    },
  };
}
