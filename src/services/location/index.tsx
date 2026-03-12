import axios from 'axios';

export async function fetchLocationData(latitude: number, longitude: number) {
  const res = await axios.get('https://nominatim.openstreetmap.org/reverse', {
    params: {
      lat: latitude,
      lon: longitude,
      addressdetails: 1,
      extratags: 1,
      namedetails: 1,
      'accept-language': 'en',
      format: 'json'
    },
    headers: {
      'User-Agent': 'YourAppName/1.0 (your@email.com)',
      Accept: 'application/json'
    }
  });
  return res.data;
}
