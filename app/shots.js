export function getShotPreset(search) {
  const shot = new URLSearchParams(search).get('shot');
  if (shot === 'filtered') return { shot, minDiscount: '50', sort: 'discount' };
  if (shot === 'detail') return { shot, detail: 'hisense-qd5-98' };
  return { shot: 'grid' };
}
