// Datos de contacto y redes de Seleggio, en un único sitio.
// Un enlace solo se muestra si tiene `url` y `mostrar: true`.
// Para añadir TikTok o Facebook: pon su url y cambia `mostrar` a true.

export interface Enlace {
  id: string;
  nombre: string;
  url: string;
  mostrar: boolean;
  nota?: string;
}

export const REDES: Enlace[] = [
  { id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/seleggiotrio/', mostrar: true },
  { id: 'youtube', nombre: 'YouTube', url: 'https://www.youtube.com/channel/UCHfnbr1HuRSWUtZqZzZWXoQ', mostrar: true },
  { id: 'tiktok', nombre: 'TikTok', url: '', mostrar: false },
  { id: 'facebook', nombre: 'Facebook', url: 'https://www.facebook.com/seleggio', mostrar: false, nota: 'Aparece en la web antigua; sin confirmar' },
];

export const CONTACTO = {
  whatsapp: { url: 'https://wa.me/34660510639', texto: '660 510 639', mostrar: true },
  correo: { direccion: 'seleggio@hotmail.es', mostrar: true },
  bodasnet: { url: 'https://www.bodas.net/musica/trio-musical-seleggio--e55603', mostrar: true, premios: 11,
    valoracion: '5,0', recomiendan: 100,
    aspectos: ['Calidad del servicio', 'Flexibilidad', 'Relación calidad/precio', 'Profesionalidad', 'Tiempo de respuesta'] },
  ciudad: 'Segovia · España',
};

export const visibles = (lista: Enlace[]) => lista.filter(e => e.mostrar && e.url);
