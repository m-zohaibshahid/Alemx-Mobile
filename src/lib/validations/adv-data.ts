import { z } from 'zod';
import { mediaFileSchema } from './media-file';
import { locationDataResponseSchema } from './location-data-response';
import { postFileDataSchema } from './post-file-data';

export const advSchema = z.object({
  name: z.string(),
  userLocation: z.string(),
  descr: z.string(),
  hastags: z.array(z.string()),
  media: z.array(mediaFileSchema),
  totalCost: z.number(),
  targetAction: z.enum(['Reach', 'Engagement', 'Go to profile']),
  repeatForUser: z.enum(['Once', 'Twice a week', 'Three times a week']),
  gender: z.enum(['All', 'Male', 'Female']),
  location: z.union([locationDataResponseSchema.nullable(), z.null()]),
  minAge: z.number(),
  maxAge: z.number(),
  interests: z.array(z.string()),
  placeToPublish: z.enum(['Feed', 'Post', 'Story']),
  uniqueUsers: z.number(),
  file: z.array(postFileDataSchema)
});
