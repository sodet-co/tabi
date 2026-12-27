// Levanta la landing y el producto a la vez con un solo comando (`npm run dev`).
// Cada línea sale con el nombre de la app delante; Ctrl + C detiene las dos.
// Si una no arranca (por ejemplo, porque otro programa ocupa su puerto), la otra sigue.
import { spawn, spawnSync } from 'node:child_process';

const APPS = [
  { nombre: 'web', espacio: '@tabi/web', url: 'http://localhost:3000' },
  { nombre: 'app', espacio: '@tabi/app', url: 'http://localhost:3001' }
];

// En Windows, matar el shell deja vivos a npm y a next, que quedan colgados con el puerto
// tomado. Por eso se cierra el árbol completo de procesos.
function detener(hijo) {
  if (hijo.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(hijo.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    hijo.kill('SIGTERM');
  }
}

let vivos = APPS.length;
const procesos = APPS.map(({ nombre, espacio, url }) => {
  console.log(`[${nombre}] ${url}`);
  // shell: true para que Windows encuentre npm.cmd.
  const hijo = spawn(`npm run dev -w ${espacio}`, { shell: true });
  let puertoOcupado = false;
  const prefijar = (datos) => String(datos).split(/\r?\n/).filter(Boolean).forEach((linea) => {
    if (linea.includes('EADDRINUSE')) puertoOcupado = true;
    console.log(`[${nombre}] ${linea}`);
  });
  hijo.stdout.on('data', prefijar);
  hijo.stderr.on('data', prefijar);
  hijo.on('exit', (codigo) => {
    const puerto = new URL(url).port;
    console.log(puertoOcupado
      ? `[${nombre}] no arrancó: otro programa ya usa el puerto ${puerto}. Ciérralo y vuelve a correr npm run dev.`
      : `[${nombre}] terminó (código ${codigo})`);
    if (--vivos === 0) process.exit(codigo ?? 0);
  });
  return hijo;
});

const salir = () => {
  procesos.forEach(detener);
  process.exit(0);
};
process.on('SIGINT', salir);
process.on('SIGTERM', salir);
