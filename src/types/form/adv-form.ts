import { advSchema } from 'lib/validations/adv-data';
import { locationDataResponseSchema } from 'lib/validations/location-data-response';
import { mediaFileSchema } from 'lib/validations/media-file';
import { postFileDataSchema } from 'lib/validations/post-file-data';
import { z } from 'zod';

export type MediaFile = z.infer<typeof mediaFileSchema>;
export type PostFileData = z.infer<typeof postFileDataSchema>;
export type LocationDataResponse = z.infer<typeof locationDataResponseSchema>;
export type AdvData = z.infer<typeof advSchema>;
