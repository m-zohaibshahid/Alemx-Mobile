export function parseFilters(filterString: string | null) {
  if (!filterString) {
    return {
      brightness: 1,
      contrast: 1,
      saturation: 1,
      sharpness: 0,
      rotation: 0,
      colorHue: 0
    };
  }

  try {
    const validJsonString = filterString.replace(/'/g, '"');
    const filters = JSON.parse(validJsonString);

    return {
      brightness: filters.brightness ?? 1,
      contrast: filters.contrast ?? 1,
      saturation: filters.saturation ?? 1,
      sharpness: filters.sharpness ?? 0,
      rotation: filters.rotation ?? 0,
      colorHue: filters.colorHue ?? 0
    };
  } catch (error) {
    return {
      brightness: 1,
      contrast: 1,
      saturation: 1,
      sharpness: 0,
      rotation: 0,
      colorHue: 0
    };
  }
}
