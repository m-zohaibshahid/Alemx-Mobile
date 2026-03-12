import { z } from 'zod';

export const locationDataResponseSchema = z.object({
  place_id: z.number().optional(),
  licence: z.string().optional(),
  osm_type: z.enum(['node']).optional(),
  osm_id: z.number().optional(),
  lat: z
    .union([z.string().nullable(), z.number().nullable()])
    .transform(val => (val === null ? null : String(val))),
  lon: z
    .union([z.string().nullable(), z.number().nullable()])
    .transform(val => (val === null ? null : String(val))),
  class: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  place_rank: z.number().nullable().optional(),
  importance: z.number().nullable().optional(),
  addresstype: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  display_name: z.string().optional(),
  address: z.object({
    railway: z.string().nullable().optional(),
    road: z.string().nullable().optional(),
    neighbourhood: z.string().nullable().optional(),
    suburb: z.string().nullable().optional(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    ISO3166_2_lvl4: z.string().nullable().optional(),
    postcode: z.string().nullable().optional(),
    country: z.string().nullable(),
    country_code: z.string().nullable().optional()
  }),
  extratags: z.string().nullable().optional(),
  namedetails: z
    .object({
      ref: z.string().nullable().optional(),
      name: z.string().nullable().optional(),
      'name:en': z.string().nullable().optional()
    })
    .optional(),
  boundingbox: z
    .tuple([
      z.string().nullable(),
      z.string().nullable(),
      z.string().nullable(),
      z.string().nullable()
    ])
    .optional()
});
