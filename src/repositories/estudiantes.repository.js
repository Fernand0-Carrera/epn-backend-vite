export function crearRepositorio() {
 let siguienteId = 1;
 const datos = [];
 return {
 listar: () => [...datos],
 buscar: id => datos.find(e => e.id === id),
 crear: datosValidados => {
 const estudiante = { id: siguienteId++, ...datosValidados };
 datos.push(estudiante);
 return estudiante;
 },
 actualizar: (id, datosValidados) => {
 const i = datos.findIndex(e => e.id === id);
 if (i === -1) return undefined;
 datos[i] = { id, ...datosValidados };
 return datos[i];
 },
 eliminar: id => {
 const i = datos.findIndex(e => e.id === id);
 if (i === -1) return false;
 datos.splice(i, 1);
 return true;
 }
 };
}
