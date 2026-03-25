/**
 * ports.js
 *
 * Port and harbor data for Osaka Bay area
 * Contains coordinates and information for major ports
 */

export const PORTS = [
  {
    name: 'Port of Osaka',
    nameJa: '大阪港',
    code: 'JPOSA',
    latitude: 34.6550,
    longitude: 135.4300,
    type: 'commercial'
  },
  {
    name: 'Port of Kobe',
    nameJa: '神戸港',
    code: 'JPUKB',
    latitude: 34.6800,
    longitude: 135.1950,
    type: 'commercial'
  },
  {
    name: 'Sakai-Senboku Port',
    nameJa: '堺泉北港',
    code: 'JPSKB',
    latitude: 34.5200,
    longitude: 135.3700,
    type: 'industrial'
  },
  {
    name: 'Amagasaki Port',
    nameJa: '尼崎港',
    code: 'JPAMG',
    latitude: 34.6980,
    longitude: 135.3850,
    type: 'industrial'
  },
  {
    name: 'Wakayama Port',
    nameJa: '和歌山港',
    code: 'JPWKM',
    latitude: 34.2150,
    longitude: 135.1550,
    type: 'commercial'
  }
];

/**
 * Osaka Bay map configuration
 */
export const MARINE_MAP_CONFIG = {
  defaultZoom: 11,
  minZoom: 9,
  maxZoom: 16,
  center: [34.55, 135.20] // Center of Osaka Bay
};
