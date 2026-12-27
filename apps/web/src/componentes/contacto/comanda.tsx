'use client';

// Formulario de contacto con forma de comanda: cada respuesta queda anotada arriba y se pasa
// a la siguiente pregunta. Al final arma el mensaje y abre WhatsApp: no se envía nada a
// ningún servidor, así que la persona escribe desde su propio número.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { enWhatsapp } from '@/lib/config';

const PREGUNTAS = [
  { id: 'negocio', corto: 'Negocio', titulo: '¿Qué tipo de negocio tienes?', varias: false, opciones: ['Restaurante', 'Café', 'Bar', 'Comida rápida', 'Panadería', 'Otro'] },
  { id: 'mesas', corto: 'Mesas', titulo: '¿Cuántas mesas atiendes?', varias: false, opciones: ['Hasta 8', '9 a 20', 'Más de 20', 'Solo domicilios'] },
  { id: 'mejorar', corto: 'Mejorar', titulo: '¿Qué te gustaría mejorar?', varias: true, opciones: ['La carta', 'Tomar pedidos', 'Dividir cuentas', 'La cocina', 'El cierre de caja', 'Domicilios'] }
];

const VACIO = { nombre: '', restaurante: '', mensaje: '' };

export function Comanda() {
  const [paso, setPaso] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string[]>>({});
  const [datos, setDatos] = useState(VACIO);
  const [error, setError] = useState('');
  const [enlace, setEnlace] = useState('');
  const titulo = useRef<HTMLHeadingElement>(null);
  const cambioPaso = useRef(false);
  const pregunta = PREGUNTAS.at(paso);
  const marcadas = pregunta ? respuestas[pregunta.id] ?? [] : [];

  // Al cambiar de pregunta, el foco va al título nuevo (no en la primera carga).
  useEffect(() => {
    if (cambioPaso.current) titulo.current?.focus({ preventScroll: true });
    cambioPaso.current = false;
  }, [paso, enlace]);

  function ir(n: number) {
    cambioPaso.current = true;
    setError('');
    setPaso(n);
  }
  function marcar(opcion: string) {
    if (!pregunta) return;
    setError('');
    const nuevas = !pregunta.varias ? [opcion]
      : marcadas.includes(opcion) ? marcadas.filter((o) => o !== opcion) : [...marcadas, opcion];
    setRespuestas({ ...respuestas, [pregunta.id]: nuevas });
  }
  const escribir = (campo: keyof typeof VACIO, valor: string) => { setError(''); setDatos({ ...datos, [campo]: valor }); };

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pregunta) {
      if (!marcadas.length) { setError('Elige una opción para seguir.'); return; }
      ir(paso + 1);
      return;
    }
    const [nombre, restaurante, mensaje] = [datos.nombre.trim(), datos.restaurante.trim(), datos.mensaje.trim()];
    if (!nombre) { setError('Escribe tu nombre para saber con quién hablamos.'); return; }
    const url = enWhatsapp([
      `Hola, soy ${nombre}${restaurante ? ` de ${restaurante}` : ''}. Quiero una demo de Tabi.`,
      '',
      ...PREGUNTAS.map((p) => `${p.corto}: ${(respuestas[p.id] ?? []).join(', ')}`),
      ...(mensaje ? ['', mensaje] : [])
    ].join('\n'));
    cambioPaso.current = true;
    setError('');
    setEnlace(url);
    window.open(url, '_blank', 'noopener');
  }

  return (
    <form className="comanda" onSubmit={enviar} noValidate>
      <div className="comanda-cabeza"><strong>Comanda</strong><span>{enlace ? 'Lista' : `${paso + 1} de 4`}</span></div>
      <div className="comanda-avance" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => <i key={n} className={n < paso || enlace ? 'hecho' : n === paso ? 'actual' : ''} />)}
      </div>

      {paso > 0 && (
        <dl className="comanda-notas">
          {PREGUNTAS.slice(0, paso).map((p, i) => (
            <div key={p.id}>
              <dt>{p.corto}</dt>
              <dd>{respuestas[p.id]?.join(', ')}</dd>
              {!enlace && <dd><button type="button" onClick={() => ir(i)} aria-label={`Cambiar ${p.corto.toLowerCase()}`}>Cambiar</button></dd>}
            </div>
          ))}
        </dl>
      )}

      {enlace ? (
        <div className="comanda-paso">
          <h2 ref={titulo} tabIndex={-1}>Tu mensaje está listo</h2>
          <p>Abrimos WhatsApp con todo escrito. Solo falta que toques enviar.</p>
          <div className="comanda-botones">
            <button type="button" className="boton boton-papel" onClick={() => { cambioPaso.current = true; setEnlace(''); }}>Corregir</button>
            <a className="boton boton-demo" href={enlace} target="_blank" rel="noopener">Abrir WhatsApp</a>
          </div>
        </div>
      ) : (
        <div className="comanda-paso" key={paso}>
          <h2 id="comanda-titulo" ref={titulo} tabIndex={-1}>{pregunta ? pregunta.titulo : '¿Con quién hablamos?'}</h2>
          {pregunta ? (
            <>
              {pregunta.varias && <p>Puedes elegir varias.</p>}
              <div className="opciones" role={pregunta.varias ? 'group' : 'radiogroup'} aria-labelledby="comanda-titulo">
                {pregunta.opciones.map((o) => (
                  <label key={o}>
                    <input type={pregunta.varias ? 'checkbox' : 'radio'} name={pregunta.id} checked={marcadas.includes(o)} onChange={() => marcar(o)} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </>
          ) : (
            <div className="comanda-campos">
              <label>Tu nombre
                <input name="nombre" autoComplete="given-name" required aria-invalid={Boolean(error)} value={datos.nombre} onChange={(e) => escribir('nombre', e.target.value)} /></label>
              <label>Nombre del negocio <small>Opcional</small>
                <input name="restaurante" autoComplete="organization" value={datos.restaurante} onChange={(e) => escribir('restaurante', e.target.value)} /></label>
              <label>¿Algo más que debamos saber? <small>Opcional</small>
                <textarea name="mensaje" rows={3} value={datos.mensaje} onChange={(e) => escribir('mensaje', e.target.value)} /></label>
            </div>
          )}
          {error && <p className="comanda-error" role="alert">{error}</p>}
          <div className="comanda-botones">
            {paso > 0 && <button type="button" className="boton boton-papel" onClick={() => ir(paso - 1)}>Atrás</button>}
            <button type="submit" className="boton boton-demo">{pregunta ? 'Seguir' : 'Enviar por WhatsApp'}</button>
          </div>
        </div>
      )}
    </form>
  );
}
